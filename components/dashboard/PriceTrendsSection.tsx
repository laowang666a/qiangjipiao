"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { TrendingDown, Trophy, Lightbulb, ChevronRight } from "lucide-react";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice, formatDiscountPercent, scoreColor, scoreLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { FlightDeal } from "@/types/flight";

// ── Tab 定义 ─────────────────────────────────────────
const TABS = [
  { key: "chart",    label: "价格走势", icon: <TrendingDown className="w-3.5 h-3.5" /> },
  { key: "rank",     label: "折扣排行", icon: <Trophy className="w-3.5 h-3.5" /> },
  { key: "insight",  label: "购票建议", icon: <Lightbulb className="w-3.5 h-3.5" /> },
] as const;
type TabKey = typeof TABS[number]["key"];

// ── 颜色池 ────────────────────────────────────────────
const LINE_COLORS = ["#0ea5e9", "#6366f1", "#10b981", "#f59e0b", "#ef4444"];

// ── 自定义 Tooltip ─────────────────────────────────────
function ChartTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-background/95 backdrop-blur border border-border/60 rounded-xl p-3 shadow-lg text-xs space-y-1.5">
      <p className="font-medium text-muted-foreground mb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="text-muted-foreground truncate max-w-[80px]">{p.name}</span>
          </div>
          <span className="font-semibold tabular-nums">{formatPrice(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Tab: 多目的地走势折线图 ───────────────────────────
function ChartTab({ deals }: { deals: FlightDeal[] }) {
  const [activeLines, setActiveLines] = useState<Set<string>>(
    new Set(deals.slice(0, 4).map((d) => d.destination.city))
  );

  // 取每个目的地价格最低的那条航班代表
  const repDeals = useMemo(() => {
    const map = new Map<string, FlightDeal>();
    deals.forEach((d) => {
      const city = d.destination.city;
      if (!map.has(city) || d.currentPrice < map.get(city)!.currentPrice) {
        map.set(city, d);
      }
    });
    return Array.from(map.values()).slice(0, 5);
  }, [deals]);

  // 合并历史数据到同一时间轴
  const chartData = useMemo(() => {
    if (!repDeals.length) return [];
    const dates = repDeals[0].priceHistory.map((p) => p.date);
    return dates.map((date, i) => {
      const row: Record<string, string | number> = { date: date.slice(5) }; // MM-DD
      repDeals.forEach((d) => {
        row[d.destination.city] = d.priceHistory[i]?.price ?? 0;
      });
      return row;
    });
  }, [repDeals]);

  const toggleLine = (city: string) => {
    setActiveLines((prev) => {
      const next = new Set(prev);
      if (next.has(city)) { if (next.size > 1) next.delete(city); }
      else next.add(city);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Legend / toggles */}
      <div className="flex flex-wrap gap-2">
        {repDeals.map((d, i) => (
          <button
            key={d.destination.city}
            onClick={() => toggleLine(d.destination.city)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all",
              activeLines.has(d.destination.city)
                ? "border-transparent text-white shadow-sm"
                : "border-border bg-muted/40 text-muted-foreground"
            )}
            style={activeLines.has(d.destination.city)
              ? { background: LINE_COLORS[i % LINE_COLORS.length] }
              : undefined
            }
          >
            <span className="w-2 h-2 rounded-full"
              style={{ background: LINE_COLORS[i % LINE_COLORS.length] }}
            />
            {d.destination.city}
            <span className="opacity-70">{formatPrice(d.currentPrice)}</span>
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              interval={2}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `¥${(v / 1000).toFixed(0)}k`}
              width={36}
            />
            <Tooltip content={<ChartTooltip />} />
            {repDeals.map((d, i) =>
              activeLines.has(d.destination.city) ? (
                <Line
                  key={d.destination.city}
                  type="monotone"
                  dataKey={d.destination.city}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              ) : null
            )}
            {/* Today line */}
            <ReferenceLine
              x={chartData[chartData.length - 1]?.date as string}
              stroke="#0ea5e9"
              strokeDasharray="4 3"
              opacity={0.5}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        近 14 日各目的地最低价走势 · 点击图例切换显示
      </p>
    </div>
  );
}

// ── Tab: 折扣排行 ─────────────────────────────────────
function RankTab({ deals }: { deals: FlightDeal[] }) {
  const ranked = [...deals].sort((a, b) => b.discountRate - a.discountRate);
  const maxDiscount = ranked[0]?.discountRate ?? 1;

  return (
    <div className="space-y-3">
      {ranked.map((deal, i) => (
        <motion.div
          key={deal.id}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3"
        >
          {/* Rank */}
          <div className={cn(
            "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0",
            i === 0 ? "bg-amber-400 text-white" :
            i === 1 ? "bg-slate-300 text-slate-700 dark:bg-slate-600 dark:text-slate-200" :
            i === 2 ? "bg-orange-400/80 text-white" :
            "bg-muted text-muted-foreground"
          )}>
            {i + 1}
          </div>

          {/* Bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1 text-xs">
              <span className="font-medium truncate">
                {deal.origin.city} → {deal.destination.city}
                <span className="text-muted-foreground ml-1">{deal.airline.code}</span>
              </span>
              <span className="text-emerald-500 font-bold ml-2 shrink-0">
                {formatDiscountPercent(deal.discountRate)}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400"
                initial={{ width: 0 }}
                animate={{ width: `${(deal.discountRate / maxDiscount) * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          </div>

          {/* Price */}
          <div className="text-right shrink-0">
            <p className="text-sm font-bold tabular-nums text-sky-500">
              {formatPrice(deal.currentPrice)}
            </p>
            <p className="text-[10px] text-muted-foreground line-through">
              {formatPrice(deal.historicalAvgPrice)}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Tab: 购票建议 ─────────────────────────────────────
function InsightTab({ deals }: { deals: FlightDeal[] }) {
  const insights = useMemo(() => {
    if (!deals.length) return [];
    const bestScore = [...deals].sort((a, b) => b.valueScore - a.valueScore)[0];
    const bestDiscount = [...deals].sort((a, b) => b.discountRate - a.discountRate)[0];
    const cheapest = [...deals].sort((a, b) => a.currentPrice - b.currentPrice)[0];
    const fastest = [...deals].sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes)[0];
    const soonExpiry = [...deals].sort(
      (a, b) => new Date(a.dealExpiresAt).getTime() - new Date(b.dealExpiresAt).getTime()
    )[0];

    return [
      {
        emoji: "🏆",
        title: "综合最优选",
        desc: `${bestScore.origin.city} → ${bestScore.destination.city}`,
        detail: `Value Score ${bestScore.valueScore} 分（${scoreLabel(bestScore.valueScore)}），性价比全场最高`,
        color: "from-amber-500/10 to-yellow-500/10 border-amber-400/30",
        badge: `${bestScore.valueScore}分`,
        badgeColor: scoreColor(bestScore.valueScore),
      },
      {
        emoji: "💥",
        title: "折扣力度最大",
        desc: `${bestDiscount.origin.city} → ${bestDiscount.destination.city}`,
        detail: `当前价 ${formatPrice(bestDiscount.currentPrice)}，较均价低 ${Math.round(bestDiscount.discountRate * 100)}%`,
        color: "from-emerald-500/10 to-teal-500/10 border-emerald-400/30",
        badge: formatDiscountPercent(bestDiscount.discountRate),
        badgeColor: "text-emerald-500",
      },
      {
        emoji: "💰",
        title: "绝对低价",
        desc: `${cheapest.origin.city} → ${cheapest.destination.city}`,
        detail: `${cheapest.airline.name} · ${cheapest.fareCondition.cabinClass === "Economy" ? "经济舱" : "商务舱"}`,
        color: "from-sky-500/10 to-blue-500/10 border-sky-400/30",
        badge: formatPrice(cheapest.currentPrice),
        badgeColor: "text-sky-500",
      },
      {
        emoji: "⚡",
        title: "飞行最快",
        desc: `${fastest.origin.city} → ${fastest.destination.city}`,
        detail: `仅需 ${Math.floor(fastest.totalDurationMinutes / 60)}小时${fastest.totalDurationMinutes % 60}分，${fastest.isDirectFlight ? "全程直飞" : "1次经停"}`,
        color: "from-violet-500/10 to-purple-500/10 border-violet-400/30",
        badge: `${Math.floor(fastest.totalDurationMinutes / 60)}h`,
        badgeColor: "text-violet-500",
      },
      {
        emoji: "⏰",
        title: "即将截止",
        desc: `${soonExpiry.origin.city} → ${soonExpiry.destination.city}`,
        detail: `${soonExpiry.airline.name} 特价即将到期，抓紧时间`,
        color: "from-red-500/10 to-orange-500/10 border-red-400/30",
        badge: "限时",
        badgeColor: "text-red-500",
      },
    ];
  }, [deals]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {insights.map((item, i) => (
        <motion.div
          key={item.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          className={cn(
            "p-4 rounded-2xl border bg-gradient-to-br",
            item.color
          )}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{item.emoji}</span>
              <div>
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
            <span className={cn("text-sm font-bold tabular-nums shrink-0", item.badgeColor)}>
              {item.badge}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{item.detail}</p>
          <div className="flex items-center justify-end mt-2">
            <span className="text-[10px] text-muted-foreground/50 flex items-center gap-0.5">
              查看详情 <ChevronRight className="w-2.5 h-2.5" />
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── 主组件 ────────────────────────────────────────────
export function PriceTrendsSection() {
  const { deals } = useFlightStore();
  const [tab, setTab] = useState<TabKey>("chart");

  if (!deals.length) return null;

  return (
    <section id="trends" className="mb-12 scroll-mt-20">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <TrendingDown className="w-4 h-4 text-sky-500" />
        <h2 className="text-base font-semibold">价格趋势分析</h2>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-border/60 px-1 pt-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "relative flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition-colors rounded-t-lg",
                tab === t.key
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.icon}
              {t.label}
              {tab === t.key && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-sky-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tab === "chart"   && <ChartTab deals={deals} />}
              {tab === "rank"    && <RankTab deals={deals} />}
              {tab === "insight" && <InsightTab deals={deals} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
