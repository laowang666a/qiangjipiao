"use client";

import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function CompareBar() {
  const { compareIds, deals, clearCompare, toggleCompare, setCompareModalOpen } =
    useFlightStore();

  const compareDeals = compareIds
    .map((id) => deals.find((d) => d.id === id))
    .filter(Boolean);

  return (
    <AnimatePresence>
      {compareDeals.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
          className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl"
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-background/95 backdrop-blur-xl border border-border/60 shadow-2xl shadow-black/20">
            {/* Icon */}
            <div className="w-8 h-8 rounded-xl sky-gradient flex items-center justify-center shrink-0">
              <GitCompare className="w-4 h-4 text-white" />
            </div>

            {/* Selected items */}
            <div className="flex-1 flex items-center gap-2 min-w-0 overflow-x-auto no-scrollbar"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {compareDeals.map((deal) => deal && (
                <motion.div
                  key={deal.id}
                  layout
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-muted/60 border border-border/40 shrink-0"
                >
                  <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                    {deal.airline.code}
                  </span>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {deal.origin.iata}→{deal.destination.iata}
                  </span>
                  <span className="text-xs font-bold tabular-nums">
                    {formatPrice(deal.currentPrice)}
                  </span>
                  <button
                    onClick={() => toggleCompare(deal.id)}
                    className="w-3.5 h-3.5 rounded-full bg-muted-foreground/20 hover:bg-red-400/30 hover:text-red-500 flex items-center justify-center transition-colors"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </motion.div>
              ))}

              {/* Empty slots */}
              {Array.from({ length: 3 - compareDeals.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="w-20 h-8 rounded-xl border border-dashed border-border/60 flex items-center justify-center shrink-0"
                >
                  <span className="text-[10px] text-muted-foreground/40">+</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-muted-foreground"
                onClick={clearCompare}
              >
                清空
              </Button>
              <Button
                size="sm"
                className={cn(
                  "h-8 px-4 rounded-xl sky-gradient text-white border-0 gap-1.5",
                  compareDeals.length < 2 && "opacity-50 pointer-events-none"
                )}
                onClick={() => setCompareModalOpen(true)}
                disabled={compareDeals.length < 2}
              >
                开始对比
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
