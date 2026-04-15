"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CalendarDays, TrendingDown } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DayPrice {
  date: Date;
  price: number;
  isToday: boolean;
  isPast: boolean;
}

interface PriceCalendarProps {
  basePrice: number;       // 当前票价作为基准
  avgPrice: number;
}

/** 模拟未来 N 天的价格（基于星期几规律 + 随机噪声） */
function generateCalendarPrices(base: number, days: number): DayPrice[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dow = date.getDay(); // 0=Sun

    // 周末溢价 + 节假日模拟
    const weekendFactor = (dow === 0 || dow === 6) ? 1.08 : 1;
    // 中期（10-20天后）往往较便宜
    const distFactor = i < 3 ? 1.05 : i < 7 ? 1.0 : i < 14 ? 0.94 : i < 21 ? 0.97 : 1.02;
    // 随机噪声
    const noise = 1 + (Math.random() - 0.5) * 0.06;

    const price = Math.round(base * weekendFactor * distFactor * noise);

    return {
      date,
      price,
      isToday: i === 0,
      isPast: false,
    };
  });
}

/** 价格 → 热力颜色（低=绿，高=红） */
function priceToColor(price: number, min: number, max: number): string {
  if (max === min) return "bg-muted text-muted-foreground";
  const ratio = (price - min) / (max - min); // 0=最便宜, 1=最贵
  if (ratio <= 0.25) return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-400/30";
  if (ratio <= 0.5)  return "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-400/20";
  if (ratio <= 0.75) return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-400/20";
  return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-400/20";
}

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
const MONTHS_CN = ["1月", "2月", "3月", "4月", "5月", "6月",
                   "7月", "8月", "9月", "10月", "11月", "12月"];

export function PriceCalendar({ basePrice, avgPrice }: PriceCalendarProps) {
  const days = useMemo(() => generateCalendarPrices(basePrice, 35), [basePrice]);

  const prices = days.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const bestDays = days.filter((d) => d.price === minPrice);
  const bestDay = bestDays[0];

  // 按周分组，第一天补充前置空格
  const firstDow = days[0].date.getDay();
  const paddedDays = [
    ...Array.from({ length: firstDow }, () => null),
    ...days,
  ];

  // 月份变化提示
  const monthLabel = useMemo(() => {
    const months = new Set(days.map((d) => d.date.getMonth()));
    return Array.from(months).map((m) => MONTHS_CN[m]).join(" / ");
  }, [days]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-sky-500" />
          <span className="text-xs font-medium text-muted-foreground">{monthLabel}</span>
        </div>
        {bestDay && (
          <div className="flex items-center gap-1 text-xs text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
            <TrendingDown className="w-3 h-3" />
            <span>
              最低 {bestDay.date.getMonth() + 1}/{bestDay.date.getDate()} 日{" "}
              {formatPrice(minPrice)}
            </span>
          </div>
        )}
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-[10px] text-muted-foreground py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {paddedDays.map((day, i) => {
          if (!day) return <div key={`pad-${i}`} />;

          const colorClass = priceToColor(day.price, minPrice, maxPrice);
          const isMin = day.price === minPrice;
          const dateNum = day.date.getDate();

          return (
            <motion.div
              key={day.date.toISOString()}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.008, duration: 0.2 }}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-lg border p-1 cursor-default",
                "transition-transform hover:scale-105",
                colorClass,
                day.isToday && "ring-2 ring-sky-500 ring-offset-1 ring-offset-background",
                isMin && "font-bold"
              )}
            >
              <span className="text-[11px] leading-none font-medium">{dateNum}</span>
              <span className="text-[9px] leading-none mt-0.5 tabular-nums opacity-80">
                {(day.price / 1000).toFixed(1)}k
              </span>
              {isMin && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full border border-background" />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500/25 border border-emerald-400/30 inline-block" />
            便宜
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-amber-500/25 border border-amber-400/30 inline-block" />
            一般
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-red-500/15 border border-red-400/20 inline-block" />
            较贵
          </span>
        </div>
        <span>vs 均价 {formatPrice(avgPrice)}</span>
      </div>
    </div>
  );
}
