"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Minus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFlightStore } from "@/store/useFlightStore";
import {
  cn, formatPrice, formatDuration, formatDiscountPercent,
  cabinLabel, visaLabel, visaBadgeVariant, scoreColor, scoreLabel,
} from "@/lib/utils";
import type { FlightDeal } from "@/types/flight";

// ── 单列数据 ──────────────────────────────────────────
interface ColProps {
  deal: FlightDeal;
  isBest: boolean;
}

function DealCol({ deal, isBest }: ColProps) {
  return (
    <div className={cn(
      "flex-1 min-w-0 rounded-2xl border overflow-hidden transition-all",
      isBest ? "border-sky-400/50 shadow-md shadow-sky-500/10" : "border-border/60"
    )}>
      {/* Header */}
      <div className={cn(
        "p-4 border-b border-border/40",
        isBest ? "bg-sky-500/5" : "bg-muted/30"
      )}>
        {isBest && (
          <div className="text-[10px] font-semibold text-sky-500 bg-sky-500/10 px-2 py-0.5 rounded-full w-fit mb-2">
            ✨ 综合最优
          </div>
        )}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-border/60 flex items-center justify-center text-xs font-bold text-sky-600 dark:text-sky-400 shrink-0">
            {deal.airline.code}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{deal.airline.name}</p>
            <p className="text-[10px] text-muted-foreground">{deal.segments[0].flightNo}</p>
          </div>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold tabular-nums">{formatPrice(deal.currentPrice)}</p>
          <p className="text-xs text-emerald-500 font-medium">{formatDiscountPercent(deal.discountRate)}</p>
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border/40">
        {ROWS.map(({ key, render }) => (
          <div key={key} className="px-4 py-2.5 text-xs text-center">
            {render(deal)}
          </div>
        ))}
      </div>

      {/* Book CTA */}
      <div className="p-3">
        <Button
          size="sm"
          className={cn(
            "w-full rounded-xl gap-1.5 text-xs",
            isBest
              ? "sky-gradient text-white border-0 shadow"
              : "variant-outline"
          )}
          variant={isBest ? "default" : "outline"}
          onClick={() => window.open(deal.deepLink, "_blank")}
        >
          <ExternalLink className="w-3 h-3" />
          前往购票
        </Button>
      </div>
    </div>
  );
}

// ── 对比行定义 ────────────────────────────────────────
const ROWS: { key: string; label: string; render: (d: FlightDeal) => React.ReactNode }[] = [
  {
    key: "route",
    label: "航线",
    render: (d) => (
      <span className="font-medium">{d.origin.iata} → {d.destination.iata}</span>
    ),
  },
  {
    key: "score",
    label: "性价比",
    render: (d) => (
      <span className={cn("font-bold text-base", scoreColor(d.valueScore))}>
        {d.valueScore} <span className="text-[10px] font-normal">{scoreLabel(d.valueScore)}</span>
      </span>
    ),
  },
  {
    key: "duration",
    label: "飞行时长",
    render: (d) => <span>{formatDuration(d.totalDurationMinutes)}</span>,
  },
  {
    key: "direct",
    label: "直飞",
    render: (d) =>
      d.isDirectFlight
        ? <Check className="w-4 h-4 text-emerald-500 mx-auto" />
        : <Minus className="w-4 h-4 text-muted-foreground mx-auto" />,
  },
  {
    key: "cabin",
    label: "舱位",
    render: (d) => <span>{cabinLabel(d.fareCondition.cabinClass)}</span>,
  },
  {
    key: "baggage",
    label: "行李额",
    render: (d) => (
      <span className={d.fareCondition.baggageKg > 0 ? "text-emerald-500" : "text-muted-foreground"}>
        {d.fareCondition.baggageKg > 0 ? `${d.fareCondition.baggageKg} kg` : "无托运"}
      </span>
    ),
  },
  {
    key: "refund",
    label: "退票",
    render: (d) =>
      d.fareCondition.refundable
        ? <Check className="w-4 h-4 text-emerald-500 mx-auto" />
        : <X className="w-4 h-4 text-red-400 mx-auto" />,
  },
  {
    key: "change",
    label: "改签",
    render: (d) =>
      d.fareCondition.changeable
        ? <Check className="w-4 h-4 text-emerald-500 mx-auto" />
        : <X className="w-4 h-4 text-red-400 mx-auto" />,
  },
  {
    key: "visa",
    label: "签证",
    render: (d) => (
      <Badge variant={visaBadgeVariant(d.visaStatus)} className="text-[10px] h-4 px-1">
        {visaLabel(d.visaStatus)}
      </Badge>
    ),
  },
  {
    key: "avg",
    label: "历史均价",
    render: (d) => (
      <span className="text-muted-foreground line-through text-[11px]">
        {formatPrice(d.historicalAvgPrice)}
      </span>
    ),
  },
  {
    key: "saving",
    label: "节省",
    render: (d) => (
      <span className="text-emerald-500 font-semibold">
        {formatPrice(d.historicalAvgPrice - d.currentPrice)}
      </span>
    ),
  },
  {
    key: "airline",
    label: "航司评分",
    render: (d) => (
      <div className="flex items-center justify-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={cn("text-xs", i < Math.floor(d.airline.rating) ? "text-amber-400" : "text-muted/30")}>★</span>
        ))}
        <span className="text-[10px] text-muted-foreground ml-1">{d.airline.rating}</span>
      </div>
    ),
  },
];

// ── 主组件 ────────────────────────────────────────────
export function CompareModal() {
  const { compareModalOpen, setCompareModalOpen, compareIds, deals, clearCompare } =
    useFlightStore();

  const compareDeals = compareIds
    .map((id) => deals.find((d) => d.id === id))
    .filter(Boolean) as FlightDeal[];

  // 找综合最优（valueScore 最高）
  const bestId = compareDeals.length
    ? compareDeals.reduce((a, b) => (a.valueScore >= b.valueScore ? a : b)).id
    : null;

  return (
    <AnimatePresence>
      {compareModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setCompareModalOpen(false)}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed inset-4 sm:inset-8 z-50 flex flex-col bg-background rounded-3xl border border-border/60 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/60 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl sky-gradient flex items-center justify-center">
                  <X className="w-4 h-4 text-white rotate-45" />
                </div>
                <div>
                  <p className="font-semibold text-sm">航班对比</p>
                  <p className="text-xs text-muted-foreground">
                    已选 {compareDeals.length} 条航班
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-muted-foreground h-8"
                  onClick={() => { clearCompare(); }}
                >
                  清空重选
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCompareModalOpen(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Body: row labels + deal columns */}
            <div className="flex-1 overflow-auto">
              <div className="flex gap-4 p-5 min-w-0">
                {/* Label column */}
                <div className="w-20 shrink-0 flex flex-col">
                  {/* Header spacer */}
                  <div className="h-[148px]" />
                  {/* Row labels */}
                  <div className="divide-y divide-border/40">
                    {ROWS.map(({ key, label }) => (
                      <div key={key} className="px-0 py-2.5 text-xs text-muted-foreground text-right pr-2">
                        {label}
                      </div>
                    ))}
                  </div>
                  {/* CTA spacer */}
                  <div className="h-[52px]" />
                </div>

                {/* Deal columns */}
                {compareDeals.map((deal) => (
                  <DealCol key={deal.id} deal={deal} isBest={deal.id === bestId} />
                ))}

                {/* Placeholder if < 3 */}
                {compareDeals.length < 3 && (
                  <div className="flex-1 min-w-[140px] rounded-2xl border-2 border-dashed border-border/40 flex flex-col items-center justify-center gap-2 text-muted-foreground/40 text-xs py-8">
                    <span className="text-2xl">+</span>
                    <span>再加一条</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
