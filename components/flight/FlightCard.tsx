"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plane, Clock, Luggage, Bell, Zap, Bookmark, BookmarkCheck, GitCompare,
  TrendingDown, TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ValueScoreBadge } from "@/components/shared/ValueScoreBadge";
import type { FlightDeal } from "@/types/flight";
import {
  cn,
  formatPrice,
  formatDuration,
  formatDiscountPercent,
  formatTimeLeft,
  tagLabel,
  visaLabel,
  visaBadgeVariant,
  cabinLabel,
} from "@/lib/utils";
import { useFlightStore } from "@/store/useFlightStore";
import { recentlyUpdatedIds } from "@/lib/usePriceSimulator";

interface FlightCardProps {
  deal: FlightDeal;
  index?: number;
}

export function FlightCard({ deal, index = 0 }: FlightCardProps) {
  const { addAlert, alerts, favoriteIds, toggleFavorite, setDetailDeal, compareIds, toggleCompare } =
    useFlightStore();

  const hasAlert = alerts.some((a) => a.dealId === deal.id);
  const isFav = favoriteIds.has(deal.id);
  const isComparing = compareIds.includes(deal.id);
  const compareDisabled = compareIds.length >= 3 && !isComparing;
  const discountPct = Math.round(deal.discountRate * 100);
  const saving = deal.historicalAvgPrice - deal.currentPrice;

  // 价格闪烁动效
  const prevPriceRef = useRef(deal.currentPrice);
  const [priceDir, setPriceDir] = useState<"up" | "down" | null>(null);
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (!recentlyUpdatedIds.has(deal.id)) return;
    const prev = prevPriceRef.current;
    const dir = deal.currentPrice < prev ? "down" : "up";
    setPriceDir(dir);
    setFlashing(true);
    prevPriceRef.current = deal.currentPrice;
    const t = setTimeout(() => { setFlashing(false); setPriceDir(null); }, 1800);
    return () => clearTimeout(t);
  }, [deal.currentPrice, deal.id]);

  function handleAlert(e: React.MouseEvent) {
    e.stopPropagation();
    if (hasAlert) return;
    addAlert({
      id: `alert-${deal.id}-${Date.now()}`,
      dealId: deal.id,
      destinationCity: deal.destination.city,
      airlineName: deal.airline.name,
      targetPrice: Math.round(deal.currentPrice * 0.9),
      notifyChannels: ["email"],
      isActive: true,
      createdAt: new Date().toISOString(),
    });
  }

  function handleFav(e: React.MouseEvent) {
    e.stopPropagation();
    toggleFavorite(deal.id);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ y: -3 }}
      layout
    >
      <Card
        className={cn(
          "group relative overflow-hidden border-border/60 hover:border-sky-400/50",
          "hover:shadow-lg hover:shadow-sky-500/8 transition-all duration-300 cursor-pointer",
          "bg-card",
          isFav && !isComparing && "ring-1 ring-amber-400/40",
          isComparing && "ring-2 ring-sky-400/50 border-sky-400/50"
        )}
        onClick={() => setDetailDeal(deal)}
      >
        {/* Top discount strip */}
        <div
          className={cn(
            "h-1 w-full transition-all duration-300",
            discountPct >= 40
              ? "bg-gradient-to-r from-emerald-400 to-sky-400"
              : discountPct >= 25
              ? "bg-gradient-to-r from-amber-400 to-orange-400"
              : "bg-gradient-to-r from-slate-300 to-slate-400"
          )}
        />

        <div className="p-5">
          {/* ── Row 1: Airline + Score + Fav ── */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-border/60 flex items-center justify-center text-sm font-bold text-sky-600 dark:text-sky-400 shrink-0">
                {deal.airline.code}
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{deal.airline.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {deal.segments[0].flightNo} · {cabinLabel(deal.fareCondition.cabinClass)}
                  {deal.fareCondition.baggageKg > 0 && (
                    <span className="inline-flex items-center gap-0.5 ml-1.5">
                      <Luggage className="w-2.5 h-2.5" />
                      {deal.fareCondition.baggageKg}kg
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Favorite */}
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleFav}
                className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center transition-colors",
                  isFav
                    ? "text-amber-500 bg-amber-500/10"
                    : "text-muted-foreground/40 hover:text-amber-500 hover:bg-amber-500/10"
                )}
              >
                {isFav
                  ? <BookmarkCheck className="w-3.5 h-3.5" fill="currentColor" />
                  : <Bookmark className="w-3.5 h-3.5" />
                }
              </motion.button>
              <ValueScoreBadge score={deal.valueScore} size="md" />
            </div>
          </div>

          {/* ── Row 2: Route ── */}
          <div className="flex items-center gap-2 mb-4">
            <div className="text-center min-w-[56px]">
              <p className="text-xl font-bold tabular-nums leading-none">
                {new Date(deal.segments[0].departureTime).toLocaleTimeString("zh-CN", {
                  hour: "2-digit", minute: "2-digit", hour12: false,
                })}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{deal.origin.iata}</p>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{formatDuration(deal.totalDurationMinutes)}</span>
                {deal.isDirectFlight
                  ? <span className="text-emerald-500">直飞</span>
                  : <span className="text-amber-500">经停</span>
                }
              </div>
              <div className="w-full flex items-center gap-1">
                <div className="flex-1 h-px bg-border" />
                <Plane className="w-3.5 h-3.5 text-sky-500 rotate-90" />
                <div className="flex-1 h-px bg-border" />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {deal.tripType === "round-trip" ? "往返" : "单程"}
              </p>
            </div>

            <div className="text-center min-w-[56px]">
              <p className="text-xl font-bold tabular-nums leading-none">
                {new Date(deal.segments[0].arrivalTime).toLocaleTimeString("zh-CN", {
                  hour: "2-digit", minute: "2-digit", hour12: false,
                })}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{deal.destination.iata}</p>
            </div>
          </div>

          {/* ── Row 3: Tags ── */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <Badge variant={visaBadgeVariant(deal.visaStatus)} className="text-[10px] h-5 px-1.5">
              {visaLabel(deal.visaStatus)}
            </Badge>
            {deal.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] h-5 px-1.5">
                {tagLabel(tag)}
              </Badge>
            ))}
            {deal.isWeekendTrip && (
              <Badge variant="outline" className="text-[10px] h-5 px-1.5 text-violet-500 border-violet-300">
                周末出行
              </Badge>
            )}
          </div>

          {/* ── Row 4: Price + Actions ── */}
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <motion.span
                  key={deal.currentPrice}
                  initial={flashing ? { scale: 1.08 } : false}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "text-2xl font-bold tabular-nums transition-colors duration-500",
                    flashing && priceDir === "down" && "text-emerald-500",
                    flashing && priceDir === "up"   && "text-red-500",
                    !flashing && "text-foreground"
                  )}
                >
                  {formatPrice(deal.currentPrice)}
                </motion.span>

                {/* 涨跌箭头 */}
                <AnimatePresence>
                  {flashing && priceDir && (
                    <motion.span
                      key={`dir-${deal.currentPrice}`}
                      initial={{ opacity: 0, y: priceDir === "down" ? 4 : -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={cn(
                        "text-xs font-semibold flex items-center gap-0.5",
                        priceDir === "down" ? "text-emerald-500" : "text-red-500"
                      )}
                    >
                      {priceDir === "down"
                        ? <TrendingDown className="w-3.5 h-3.5" />
                        : <TrendingUp className="w-3.5 h-3.5" />
                      }
                    </motion.span>
                  )}
                </AnimatePresence>

                <span className="text-sm font-semibold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                  {formatDiscountPercent(deal.discountRate)}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-muted-foreground line-through">
                  均价 {formatPrice(deal.historicalAvgPrice)}
                </span>
                <span className="text-xs text-emerald-500">省 {formatPrice(saving)}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {formatTimeLeft(deal.dealExpiresAt)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-9 w-9 rounded-xl transition-colors",
                  hasAlert
                    ? "text-amber-500 bg-amber-500/10"
                    : "text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10"
                )}
                onClick={handleAlert}
                title={hasAlert ? "已设置降价提醒" : "设置降价提醒"}
              >
                <Bell className="w-4 h-4" fill={hasAlert ? "currentColor" : "none"} />
              </Button>

              <Button
                size="sm"
                className="h-9 px-4 rounded-xl sky-gradient text-white border-0 shadow-md hover:shadow-sky-500/30 hover:opacity-90 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(deal.deepLink, "_blank");
                }}
              >
                <Zap className="w-3.5 h-3.5 mr-1" />
                抢票
              </Button>
            </div>
          </div>

          {/* Compare + hint */}
          <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!compareDisabled) toggleCompare(deal.id);
              }}
              className={cn(
                "flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg transition-colors",
                isComparing
                  ? "bg-sky-500/15 text-sky-500 font-medium"
                  : compareDisabled
                  ? "text-muted-foreground/30 cursor-not-allowed"
                  : "text-muted-foreground/50 hover:bg-muted hover:text-muted-foreground"
              )}
              title={compareDisabled ? "最多对比 3 条" : isComparing ? "取消对比" : "加入对比"}
            >
              <GitCompare className="w-3 h-3" />
              {isComparing ? "对比中" : "对比"}
            </motion.button>
            <span className="text-[11px] text-muted-foreground/50 group-hover:text-sky-400 transition-colors">
              点击查看详情 →
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
