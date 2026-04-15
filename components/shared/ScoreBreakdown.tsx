"use client";

import { motion } from "framer-motion";
import { DollarSign, Clock, Star, Sofa } from "lucide-react";
import { cn } from "@/lib/utils";
import { calculateValueScore } from "@/lib/scoring";
import type { FlightDeal } from "@/types/flight";

interface ScoreBreakdownProps {
  deal: FlightDeal;
}

interface BarItemProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  maxValue: number;
  color: string;
  delay: number;
  detail: string;
}

function BarItem({ icon, label, value, maxValue, color, delay, detail }: BarItemProps) {
  const pct = (value / maxValue) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className={cn("w-3.5 h-3.5", color)}>{icon}</span>
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground/60 text-[11px]">{detail}</span>
          <span className={cn("font-bold tabular-nums", color)}>
            {value}<span className="font-normal text-muted-foreground">/{maxValue}</span>
          </span>
        </div>
      </div>
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", color.replace("text-", "bg-"))}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay, ease: [0.23, 1, 0.32, 1] }}
        />
      </div>
    </div>
  );
}

export function ScoreBreakdown({ deal }: ScoreBreakdownProps) {
  const output = calculateValueScore({
    currentPrice: deal.currentPrice,
    historicalAvgPrice: deal.historicalAvgPrice,
    historicalLowPrice: deal.historicalLowPrice,
    totalDurationMinutes: deal.totalDurationMinutes,
    airlineRating: deal.airline.rating,
    isDirectFlight: deal.isDirectFlight,
    cabinClass: deal.fareCondition.cabinClass,
  });

  const totalColor =
    output.valueScore >= 75
      ? "text-emerald-500"
      : output.valueScore >= 50
      ? "text-amber-500"
      : "text-red-500";

  const bars: BarItemProps[] = [
    {
      icon: <DollarSign className="w-3.5 h-3.5" />,
      label: "价格优惠",
      value: output.priceComponent,
      maxValue: 40,
      color: "text-sky-500",
      delay: 0.1,
      detail: `节省 ${Math.round(deal.discountRate * 100)}%`,
    },
    {
      icon: <Clock className="w-3.5 h-3.5" />,
      label: "飞行时长",
      value: output.durationComponent,
      maxValue: 30,
      color: "text-indigo-500",
      delay: 0.2,
      detail: `${Math.floor(deal.totalDurationMinutes / 60)}h ${deal.totalDurationMinutes % 60}m`,
    },
    {
      icon: <Star className="w-3.5 h-3.5" />,
      label: "航司口碑",
      value: output.airlineComponent,
      maxValue: 20,
      color: "text-amber-500",
      delay: 0.3,
      detail: `${deal.airline.rating}/5.0`,
    },
    {
      icon: <Sofa className="w-3.5 h-3.5" />,
      label: "乘坐舒适",
      value: output.comfortComponent,
      maxValue: 10,
      color: "text-emerald-500",
      delay: 0.4,
      detail: deal.isDirectFlight ? "直飞" : "有经停",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Total score ring + label */}
      <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/40">
        {/* Large ring */}
        <div className="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" className="-rotate-90 w-full h-full">
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor"
              className="text-muted" strokeWidth="5" />
            <motion.circle
              cx="32" cy="32" r="26"
              fill="none"
              stroke="currentColor"
              className={totalColor}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 26}
              initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
              animate={{
                strokeDashoffset:
                  2 * Math.PI * 26 * (1 - output.valueScore / 100),
              }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <span className={cn("absolute inset-0 flex items-center justify-center text-lg font-bold", totalColor)}>
            {output.valueScore}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Value Score 综合评分</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            {output.breakdown}
          </p>
        </div>
      </div>

      {/* Component bars */}
      <div className="space-y-3">
        {bars.map((bar) => (
          <BarItem key={bar.label} {...bar} />
        ))}
      </div>

      {/* Score formula hint */}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40">
        <span>价格 40% + 时长 30% + 航司 20% + 舒适 10%</span>
        <span className={cn("font-semibold", totalColor)}>= {output.valueScore} 分</span>
      </div>
    </div>
  );
}
