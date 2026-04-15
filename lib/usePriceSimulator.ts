"use client";

import { useEffect, useRef } from "react";
import { useFlightStore } from "@/store/useFlightStore";
import { enrichDeals } from "@/lib/scoring";
import type { FlightDeal } from "@/types/flight";

/** 每次更新的最大价格变化幅度（相对当前价） */
const MAX_CHANGE = 0.04;   // ±4%
/** 两次更新之间的随机间隔范围（ms） */
const MIN_INTERVAL = 5_000;
const MAX_INTERVAL = 10_000;
/** 每次同时更新的航班数 */
const DEALS_PER_TICK = 2;

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function nudgePrice(current: number, avg: number, low: number): number {
  const delta = current * randomBetween(-MAX_CHANGE, MAX_CHANGE);
  const next = Math.round(current + delta);
  // 不低于历史最低，不高于均价的 110%
  return Math.max(low, Math.min(next, Math.round(avg * 1.1)));
}

/** 注入到 store 的 deals 上追踪「刚刚更新」的 id 集合 */
export const recentlyUpdatedIds = new Set<string>();

export function usePriceSimulator() {
  const { deals, setDeals, isLoading } = useFlightStore();
  const dealsRef = useRef<FlightDeal[]>(deals);

  // 保持 ref 同步（避免 closure stale）
  useEffect(() => { dealsRef.current = deals; }, [deals]);

  useEffect(() => {
    if (isLoading) return;

    let timeoutId: ReturnType<typeof setTimeout>;

    function tick() {
      const current = dealsRef.current;
      if (!current.length) return schedule();

      // 随机挑 DEALS_PER_TICK 条不重复的
      const indices = new Set<number>();
      while (indices.size < Math.min(DEALS_PER_TICK, current.length)) {
        indices.add(Math.floor(Math.random() * current.length));
      }

      const updated = current.map((d, i) => {
        if (!indices.has(i)) return d;
        const newPrice = nudgePrice(d.currentPrice, d.historicalAvgPrice, d.historicalLowPrice);
        recentlyUpdatedIds.add(d.id);
        setTimeout(() => recentlyUpdatedIds.delete(d.id), 2000);
        return { ...d, currentPrice: newPrice };
      });

      // 重新计算 valueScore + discountRate
      const enriched = enrichDeals(updated as Parameters<typeof enrichDeals>[0]);
      setDeals(enriched as FlightDeal[]);

      schedule();
    }

    function schedule() {
      const delay = randomBetween(MIN_INTERVAL, MAX_INTERVAL);
      timeoutId = setTimeout(tick, delay);
    }

    schedule();
    return () => clearTimeout(timeoutId);
  }, [isLoading, setDeals]);
}
