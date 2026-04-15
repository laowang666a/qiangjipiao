"use client";

import { motion, AnimatePresence } from "framer-motion";
import { SearchX, RotateCcw, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlightCard } from "@/components/flight/FlightCard";
import { useFlightStore } from "@/store/useFlightStore";
import type { FlightDeal } from "@/types/flight";

interface FlightGridProps {
  deals: FlightDeal[];
}

function EmptyState() {
  const { showFavoritesOnly, setShowFavoritesOnly, resetFilters, setSearchQuery } =
    useFlightStore();

  if (showFavoritesOnly) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4"
        >
          <Bookmark className="w-8 h-8 text-amber-500" />
        </motion.div>
        <p className="text-lg font-semibold">还没有收藏</p>
        <p className="text-sm text-muted-foreground mt-1 mb-5">
          点击卡片右上角书签图标即可收藏心仪航班
        </p>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setShowFavoritesOnly(false)}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          查看全部航班
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center"
    >
      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4"
      >
        <SearchX className="w-8 h-8 text-muted-foreground" />
      </motion.div>
      <p className="text-lg font-semibold text-foreground">未找到符合条件的机票</p>
      <p className="text-sm text-muted-foreground mt-1 mb-5">
        尝试放宽筛选条件，或清空搜索关键词
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => setSearchQuery("")}
        >
          清空搜索
        </Button>
        <Button
          size="sm"
          className="gap-1.5 sky-gradient text-white border-0"
          onClick={() => { resetFilters(); setSearchQuery(""); }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置全部
        </Button>
      </div>
    </motion.div>
  );
}

export function FlightGrid({ deals }: FlightGridProps) {
  if (deals.length === 0) return <EmptyState />;

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {deals.map((deal, i) => (
          <FlightCard key={deal.id} deal={deal} index={i} />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
