"use client";

import { motion } from "framer-motion";
import { TrendingDown, Globe, Zap, Star } from "lucide-react";
import type { FlightDeal } from "@/types/flight";
import { AnimatedNumber } from "@/components/shared/AnimatedNumber";

interface StatsBarProps {
  deals: FlightDeal[];
}

export function StatsBar({ deals }: StatsBarProps) {
  if (!deals.length) return null;

  const avgDiscount = Math.round(
    (deals.reduce((sum, d) => sum + d.discountRate, 0) / deals.length) * 100
  );
  const visaFreeCount = deals.filter((d) => d.visaStatus === "visa-free").length;
  const topScore = Math.max(...deals.map((d) => d.valueScore));
  const minPrice = Math.min(...deals.map((d) => d.currentPrice));

  const stats = [
    {
      icon: <TrendingDown className="w-4 h-4" />,
      label: "平均折扣",
      node: <AnimatedNumber value={avgDiscount} prefix="-" suffix="%" />,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      icon: <Globe className="w-4 h-4" />,
      label: "免签航线",
      node: <AnimatedNumber value={visaFreeCount} suffix=" 条" />,
      color: "text-sky-500",
      bg: "bg-sky-500/10",
    },
    {
      icon: <Zap className="w-4 h-4" />,
      label: "最低票价",
      node: <AnimatedNumber value={minPrice} prefix="¥" />,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      icon: <Star className="w-4 h-4" />,
      label: "最高评分",
      node: <AnimatedNumber value={topScore} suffix=" 分" />,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="flex items-center gap-3 p-4 rounded-2xl border border-border/60 bg-card"
        >
          <div className={`w-9 h-9 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
            {stat.icon}
          </div>
          <div>
            <p className={`text-lg font-bold tabular-nums leading-tight ${stat.color}`}>
              {stat.node}
            </p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
