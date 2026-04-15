import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { VisaStatus, DealTag, CabinClass } from "@/types/flight";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 格式化价格（人民币） */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(price);
}

/** 格式化飞行时长 */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/** 折扣率 → 展示文本（中国习惯：几折） */
export function formatDiscount(rate: number): string {
  return `${(10 - rate * 10).toFixed(1).replace(/\.0$/, "")}折`;
}

/** 折扣百分比 */
export function formatDiscountPercent(rate: number): string {
  return `-${Math.round(rate * 100)}%`;
}

/** 剩余时间（倒计时） */
export function formatTimeLeft(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return "已过期";
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 24) return `${hours}小时后截止`;
  const days = Math.floor(hours / 24);
  return `${days}天后截止`;
}

/** Value Score → 颜色类名 */
export function scoreColor(score: number): string {
  if (score >= 75) return "text-emerald-500";
  if (score >= 50) return "text-amber-500";
  return "text-red-500";
}

/** Value Score → glow 类名 */
export function scoreGlow(score: number): string {
  if (score >= 75) return "score-glow-high";
  if (score >= 50) return "score-glow-mid";
  return "score-glow-low";
}

/** Value Score → 等级标签 */
export function scoreLabel(score: number): string {
  if (score >= 85) return "神价";
  if (score >= 70) return "超值";
  if (score >= 55) return "划算";
  if (score >= 40) return "一般";
  return "偏贵";
}

/** 免签状态 → 展示文本 */
export function visaLabel(status: VisaStatus): string {
  const map: Record<VisaStatus, string> = {
    "visa-free": "免签",
    "visa-on-arrival": "落地签",
    "e-visa": "电子签",
    "visa-required": "需签证",
  };
  return map[status];
}

/** 免签状态 → badge variant */
export function visaBadgeVariant(
  status: VisaStatus
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "visa-free") return "default";
  if (status === "visa-on-arrival" || status === "e-visa") return "secondary";
  return "outline";
}

/** DealTag → 中文标签 */
export function tagLabel(tag: DealTag): string {
  const map: Record<DealTag, string> = {
    "flash-sale": "⚡ 闪购",
    "last-seats": "🔥 余票紧张",
    "weekend-special": "🌅 周末特惠",
    "hidden-gem": "💎 小众",
    "business-value": "💼 商务优选",
    "family-friendly": "👨‍👩‍👧 亲子",
    "new-route": "✈️ 新航线",
  };
  return map[tag];
}

/** 舱位 → 中文 */
export function cabinLabel(cabin: CabinClass): string {
  const map: Record<CabinClass, string> = {
    Economy: "经济舱",
    PremiumEconomy: "超经舱",
    Business: "商务舱",
    First: "头等舱",
  };
  return map[cabin];
}
