import type { ScoringInput, ScoringOutput, CabinClass } from "@/types/flight";

// ── 常量 ──────────────────────────────────────────────
/** 同类航线中位数飞行时长（分钟），用于时长归一化 */
const MEDIAN_FLIGHT_MINUTES = 480; // 8h

/** 舒适度基础分（按舱位） */
const CABIN_COMFORT: Record<CabinClass, number> = {
  Economy: 4,
  PremiumEconomy: 6,
  Business: 8,
  First: 10,
};

/** 直飞加成 */
const DIRECT_BONUS = 2;

// ── 工具函数 ─────────────────────────────────────────
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// ── 价格子分 (0–40) ───────────────────────────────────
/**
 * 逻辑：
 * 1. 跌幅贡献：(均价 - 当前) / 均价，最大 60% 映射到 0–30 分
 * 2. 贴近历史低价加成：越接近历史最低，加成越高 (0–10 分)
 */
function calcPriceComponent(
  current: number,
  avg: number,
  low: number
): number {
  const dropRate = clamp((avg - current) / avg, 0, 1);
  const dropScore = dropRate * 30;

  // 当前 ≤ 历史最低时满分 10；当前 ≥ 均价时 0 分
  const lowProximity = clamp(1 - (current - low) / (avg - low || 1), 0, 1);
  const lowScore = lowProximity * 10;

  return clamp(dropScore + lowScore, 0, 40);
}

// ── 时长子分 (0–30) ───────────────────────────────────
/**
 * 飞行时长越短，分数越高。
 * 以 MEDIAN_FLIGHT_MINUTES 为基准做线性归一化，最低保底 5 分。
 */
function calcDurationComponent(durationMin: number): number {
  const ratio = durationMin / MEDIAN_FLIGHT_MINUTES;
  const raw = (1 - Math.min(ratio, 2) / 2) * 30; // 超过 2 倍中位数得 0
  return clamp(raw, 5, 30);
}

// ── 航司子分 (0–20) ───────────────────────────────────
function calcAirlineComponent(rating: number): number {
  return clamp((rating / 5) * 20, 0, 20);
}

// ── 舒适度子分 (0–10) ─────────────────────────────────
function calcComfortComponent(
  cabin: CabinClass,
  isDirect: boolean
): number {
  const base = CABIN_COMFORT[cabin];
  return clamp(base + (isDirect ? DIRECT_BONUS : 0), 0, 10);
}

// ── 评分说明文本 ─────────────────────────────────────
function buildBreakdown(
  priceC: number,
  durationC: number,
  airlineC: number,
  comfortC: number
): string {
  const parts: string[] = [];
  if (priceC >= 30) parts.push("💰 价格极具吸引力");
  else if (priceC >= 20) parts.push("💰 价格较为实惠");
  else parts.push("💰 价格优惠有限");

  if (durationC >= 25) parts.push("⏱ 飞行时长短");
  else if (durationC >= 15) parts.push("⏱ 飞行时长适中");
  else parts.push("⏱ 飞行时长较长");

  if (airlineC >= 16) parts.push("✈️ 高品质航司");
  else if (airlineC >= 10) parts.push("✈️ 航司口碑良好");

  if (comfortC >= 9) parts.push("🛏 舒适度极佳");
  else if (comfortC >= 6) parts.push("🛏 直飞无中转");

  return parts.join(" · ");
}

// ── 主函数 ────────────────────────────────────────────
/**
 * calculateValueScore
 *
 * 权重分布：
 *   价格分   40分 (40%)
 *   时长分   30分 (30%)
 *   航司分   20分 (20%)
 *   舒适度   10分 (10%)
 *   总计    100分
 */
export function calculateValueScore(input: ScoringInput): ScoringOutput {
  const {
    currentPrice,
    historicalAvgPrice,
    historicalLowPrice,
    totalDurationMinutes,
    airlineRating,
    isDirectFlight,
    cabinClass,
  } = input;

  const priceComponent = calcPriceComponent(
    currentPrice,
    historicalAvgPrice,
    historicalLowPrice
  );
  const durationComponent = calcDurationComponent(totalDurationMinutes);
  const airlineComponent = calcAirlineComponent(airlineRating);
  const comfortComponent = calcComfortComponent(cabinClass, isDirectFlight);

  const raw =
    priceComponent + durationComponent + airlineComponent + comfortComponent;
  const valueScore = Math.round(clamp(raw, 0, 100));

  return {
    valueScore,
    priceComponent: Math.round(priceComponent),
    durationComponent: Math.round(durationComponent),
    airlineComponent: Math.round(airlineComponent),
    comfortComponent: Math.round(comfortComponent),
    breakdown: buildBreakdown(
      priceComponent,
      durationComponent,
      airlineComponent,
      comfortComponent
    ),
  };
}

/** 批量计算并注入 valueScore & discountRate */
export function enrichDeals<
  T extends {
    currentPrice: number;
    historicalAvgPrice: number;
    historicalLowPrice: number;
    totalDurationMinutes: number;
    airline: { rating: number };
    isDirectFlight: boolean;
    fareCondition: { cabinClass: CabinClass };
  }
>(deals: T[]): (T & { valueScore: number; discountRate: number })[] {
  return deals.map((d) => {
    const { valueScore } = calculateValueScore({
      currentPrice: d.currentPrice,
      historicalAvgPrice: d.historicalAvgPrice,
      historicalLowPrice: d.historicalLowPrice,
      totalDurationMinutes: d.totalDurationMinutes,
      airlineRating: d.airline.rating,
      isDirectFlight: d.isDirectFlight,
      cabinClass: d.fareCondition.cabinClass,
    });
    const discountRate = clamp(
      (d.historicalAvgPrice - d.currentPrice) / d.historicalAvgPrice,
      0,
      1
    );
    return { ...d, valueScore, discountRate };
  });
}
