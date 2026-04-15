"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, Zap } from "lucide-react";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice, formatDiscountPercent } from "@/lib/utils";

export function PriceTicker() {
  const { deals, isLoading } = useFlightStore();
  const [currentIdx, setCurrentIdx] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const items = deals
    .filter((d) => d.discountRate >= 0.3)
    .sort((a, b) => b.discountRate - a.discountRate);

  useEffect(() => {
    if (!items.length) return;
    intervalRef.current = setInterval(() => {
      setCurrentIdx((i) => (i + 1) % items.length);
    }, 3000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [items.length]);

  if (isLoading || !items.length) return null;

  const deal = items[currentIdx];

  return (
    <div className="w-full border-b border-border/40 bg-gradient-to-r from-sky-500/5 via-indigo-500/5 to-sky-500/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center gap-3 overflow-hidden">
        {/* Live badge */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            LIVE
          </span>
        </div>

        <div className="w-px h-4 bg-border/60 shrink-0" />

        {/* Ticker content */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={deal.id}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex items-center gap-2 text-xs whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="font-medium text-foreground">
                {deal.origin.city} → {deal.destination.city}
              </span>
              <span className="text-muted-foreground">{deal.airline.name}</span>
              <span className="font-bold text-sky-500 tabular-nums">
                {formatPrice(deal.currentPrice)}
              </span>
              <span className="inline-flex items-center gap-0.5 text-emerald-500 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                <TrendingDown className="w-3 h-3" />
                {formatDiscountPercent(deal.discountRate)}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress dots */}
        <div className="hidden sm:flex items-center gap-1 shrink-0">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIdx(i)}
              className={`transition-all duration-300 rounded-full ${
                i === currentIdx
                  ? "w-4 h-1.5 bg-sky-500"
                  : "w-1.5 h-1.5 bg-border hover:bg-sky-400"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
