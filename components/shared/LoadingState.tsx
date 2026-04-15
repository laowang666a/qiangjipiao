"use client";

import { motion } from "framer-motion";
import { Plane } from "lucide-react";

// ── Skeleton card ─────────────────────────────────────
function SkeletonCard({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="rounded-2xl border border-border/60 bg-card overflow-hidden"
    >
      {/* Top strip */}
      <div className="h-1.5 w-full shimmer" />

      <div className="p-5 space-y-4">
        {/* Airline row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl shimmer" />
            <div className="space-y-1.5">
              <div className="h-3 w-24 rounded-full shimmer" />
              <div className="h-2.5 w-16 rounded-full shimmer" />
            </div>
          </div>
          {/* Score badge */}
          <div className="w-12 h-12 rounded-full shimmer" />
        </div>

        {/* Route row */}
        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <div className="h-5 w-10 rounded shimmer" />
            <div className="h-2.5 w-14 rounded-full shimmer" />
          </div>
          <div className="flex-1 flex flex-col items-center gap-1">
            <div className="h-2 w-20 rounded-full shimmer" />
            <div className="w-full h-px shimmer" />
            <div className="h-2 w-14 rounded-full shimmer" />
          </div>
          <div className="space-y-1 text-right">
            <div className="h-5 w-10 rounded shimmer" />
            <div className="h-2.5 w-14 rounded-full shimmer" />
          </div>
        </div>

        {/* Price row */}
        <div className="flex items-end justify-between pt-1">
          <div className="space-y-1.5">
            <div className="h-3 w-16 rounded-full shimmer" />
            <div className="h-7 w-28 rounded shimmer" />
          </div>
          <div className="h-9 w-20 rounded-xl shimmer" />
        </div>
      </div>
    </motion.div>
  );
}

// ── Radar pulse animation ────────────────────────────
function RadarPulse() {
  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border-2 border-sky-400/40"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.65,
            ease: "easeOut",
          }}
        />
      ))}
      <div className="w-14 h-14 rounded-full sky-gradient shadow-lg flex items-center justify-center z-10">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          <Plane className="w-6 h-6 text-white" />
        </motion.div>
      </div>
    </div>
  );
}

// ── Scanning line (Matrix style) ─────────────────────
function ScanLine() {
  return (
    <div className="relative h-0.5 w-full max-w-md overflow-hidden rounded-full bg-border/40">
      <motion.div
        className="absolute left-0 top-0 h-full w-1/3 rounded-full"
        style={{
          background: "linear-gradient(90deg, transparent, #0ea5e9, transparent)",
        }}
        animate={{ x: ["−100%", "400%"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// ── Ticker text ───────────────────────────────────────
const TICKER_ITEMS = [
  "正在抓取实时票价…",
  "PEK→BKK ¥1,680 ↓41%",
  "PVG→NRT 特价 ↓48%",
  "正在计算性价比评分…",
  "SZX→KUL ¥680 ↓50%",
  "正在分析价格趋势…",
  "CTU→HKT 周末特惠…",
  "低价锁定中…",
];

function DataTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="w-full max-w-sm overflow-hidden">
      <div className="flex gap-6 whitespace-nowrap" style={{ animation: "ticker 10s linear infinite" }}>
        {doubled.map((item, i) => (
          <span key={i} className="text-xs text-sky-500/70 font-mono flex-shrink-0">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Main Loading State ────────────────────────────────
export function LoadingState() {
  return (
    <div className="w-full">
      {/* Hero loader */}
      <div className="flex flex-col items-center justify-center py-16 gap-6">
        <RadarPulse />
        <div className="flex flex-col items-center gap-3">
          <motion.p
            className="text-sm font-medium text-foreground"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            正在扫描全网特价机票
          </motion.p>
          <ScanLine />
          <DataTicker />
        </div>
      </div>

      {/* Skeleton grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} delay={i * 0.08} />
        ))}
      </div>
    </div>
  );
}
