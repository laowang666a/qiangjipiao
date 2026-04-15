"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { Plane, Search, Sparkles, X } from "lucide-react";
import { useFlightStore } from "@/store/useFlightStore";

export function HeroSection() {
  const { searchQuery, setSearchQuery } = useFlightStore();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative overflow-hidden py-16 sm:py-20 text-center">
      {/* Background glow blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #0ea5e9 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-10 left-1/4 w-72 h-72 rounded-full opacity-5"
          style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-10 right-1/4 w-72 h-72 rounded-full opacity-5"
          style={{ background: "radial-gradient(circle, #10b981 0%, transparent 70%)" }}
        />
      </div>

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-medium mb-6"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>AI 驱动 · 实时价格监控 · 智能性价比评分</span>
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
      >
        找到
        <span className="relative mx-2">
          <span className="relative z-10 bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
            全网最低价
          </span>
          <motion.span
            className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          />
        </span>
        机票
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto"
      >
        Value Score 综合评分，30 秒锁定最具性价比的特价航班
      </motion.p>

      {/* ── Search Bar ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        className="mt-8 flex justify-center"
      >
        <div
          className="relative w-full max-w-lg group"
          onClick={() => inputRef.current?.focus()}
        >
          {/* Glow behind input */}
          <div className="absolute inset-0 rounded-2xl bg-sky-500/20 blur-xl opacity-0 group-focus-within:opacity-60 transition-opacity duration-500 -z-10" />

          <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-border bg-background/80 backdrop-blur-sm shadow-lg group-focus-within:border-sky-400/60 transition-all duration-300">
            <Search className="w-5 h-5 text-muted-foreground shrink-0 group-focus-within:text-sky-500 transition-colors" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索目的地城市、IATA 代码或航司…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
            />
            {/* Kbd hint */}
            {!searchQuery && (
              <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] text-muted-foreground/50 font-mono border border-border/60 rounded px-1.5 py-0.5 shrink-0 pointer-events-none">
                ⌘K
              </kbd>
            )}

            {searchQuery && (
              <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery("");
                }}
                className="w-5 h-5 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors shrink-0"
              >
                <X className="w-3 h-3 text-muted-foreground" />
              </motion.button>
            )}
          </div>

          {/* Hot keywords */}
          {!searchQuery && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-center justify-center flex-wrap gap-2 mt-3"
            >
              <span className="text-xs text-muted-foreground">热门：</span>
              {["曼谷", "东京", "新加坡", "迪拜", "巴黎"].map((city) => (
                <button
                  key={city}
                  onClick={() => setSearchQuery(city)}
                  className="text-xs px-2.5 py-1 rounded-full bg-muted hover:bg-sky-500/10 hover:text-sky-600 dark:hover:text-sky-400 border border-border hover:border-sky-300 transition-colors"
                >
                  {city}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Floating plane */}
      <motion.div
        className="flex justify-center mt-8"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-14 h-14 rounded-2xl sky-gradient shadow-xl shadow-sky-500/30 flex items-center justify-center">
          <Plane className="w-7 h-7 text-white rotate-45" />
        </div>
      </motion.div>
    </div>
  );
}
