"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Plane, ArrowRight, Bell, Bookmark, BookmarkCheck,
  ExternalLink, Clock, Luggage, RotateCcw, Pencil,
  MapPin, Shield, Share2, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreBreakdown } from "@/components/shared/ScoreBreakdown";
import { PriceTrendChart } from "@/components/flight/PriceTrendChart";
import { PriceCalendar } from "@/components/flight/PriceCalendar";
import { useFlightStore } from "@/store/useFlightStore";
import { useIsMobile, copyToClipboard } from "@/lib/hooks";
import {
  cn, formatPrice, formatDuration, formatDiscountPercent,
  formatTimeLeft, tagLabel, visaLabel, visaBadgeVariant, cabinLabel,
} from "@/lib/utils";

// ── 分享逻辑 ──────────────────────────────────────────
import type { FlightDeal } from "@/types/flight";

function buildShareText(deal: FlightDeal | null) {
  if (!deal) return "";
  return [
    `✈️ 【特价机票】${deal.origin.city} → ${deal.destination.city}`,
    `🏷️ ${formatPrice(deal.currentPrice)}（${formatDiscountPercent(deal.discountRate)}，均价 ${formatPrice(deal.historicalAvgPrice)}）`,
    `🛫 ${deal.airline.name} · ${cabinLabel(deal.fareCondition.cabinClass)} · ${deal.isDirectFlight ? "直飞" : "1经停"}`,
    `⏱️ 飞行 ${formatDuration(deal.totalDurationMinutes)} · Value Score ${deal.valueScore}分`,
    `⏰ ${formatTimeLeft(deal.dealExpiresAt)}`,
    `🔗 via SkyCheap — 全网特价机票发现平台`,
  ].join("\n");
}

function ShareButton({ deal }: { deal: FlightDeal }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const text = buildShareText(deal);
    const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

    if (canNativeShare) {
      try {
        await navigator.share({ title: `特价 ${deal.origin.city}→${deal.destination.city}`, text });
        return;
      } catch {
        // fallthrough to clipboard
      }
    }

    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "h-9 w-9 rounded-xl transition-colors",
        copied && "text-emerald-500 bg-emerald-500/10"
      )}
      onClick={handleShare}
      title="分享这条特价"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span key="check"
            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            className="absolute"
          >
            <Check className="w-4 h-4" />
          </motion.span>
        ) : (
          <motion.span key="share"
            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            className="absolute"
          >
            <Share2 className="w-4 h-4" />
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}

// ── 面板内容（桌面/移动复用） ─────────────────────────
function PanelContent({ onClose }: { onClose: () => void }) {
  const {
    detailDeal: deal,
    favoriteIds, toggleFavorite,
    alerts, addAlert,
  } = useFlightStore();

  if (!deal) return null;

  const isFav = favoriteIds.has(deal.id);
  const hasAlert = alerts.some((a) => a.dealId === deal.id);

  function handleAlert() {
    if (hasAlert) return;
    addAlert({
      id: `alert-${deal!.id}-${Date.now()}`,
      dealId: deal!.id,
      destinationCity: deal!.destination.city,
      airlineName: deal!.airline.name,
      targetPrice: Math.round(deal!.currentPrice * 0.9),
      notifyChannels: ["email"],
      isActive: true,
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <>
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/60 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-border/60 flex items-center justify-center text-sm font-bold text-sky-600 dark:text-sky-400 shrink-0">
            {deal.airline.code}
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">{deal.airline.name}</p>
            <p className="text-xs text-muted-foreground">{deal.segments[0].flightNo}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ShareButton deal={deal} />
          <Button
            variant="ghost" size="icon"
            onClick={() => toggleFavorite(deal.id)}
            className={cn(
              "h-9 w-9 rounded-xl",
              isFav ? "text-amber-500" : "text-muted-foreground hover:text-amber-500"
            )}
          >
            {isFav
              ? <BookmarkCheck className="w-4 h-4" fill="currentColor" />
              : <Bookmark className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="p-5 space-y-6">

          {/* Route hero */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/8 to-indigo-500/8 border border-sky-500/15">
            <div className="flex items-center gap-3">
              <div className="text-center flex-1">
                <p className="text-3xl font-bold tabular-nums">
                  {new Date(deal.segments[0].departureTime).toLocaleTimeString("zh-CN", {
                    hour: "2-digit", minute: "2-digit", hour12: false,
                  })}
                </p>
                <p className="text-sm font-semibold mt-0.5">{deal.origin.iata}</p>
                <p className="text-xs text-muted-foreground">{deal.origin.city}</p>
              </div>
              <div className="flex flex-col items-center gap-1 flex-1">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDuration(deal.totalDurationMinutes)}</span>
                </div>
                <div className="w-full flex items-center gap-1">
                  <div className="flex-1 h-px bg-border" />
                  <Plane className="w-4 h-4 text-sky-500 rotate-90" />
                  <div className="flex-1 h-px bg-border" />
                </div>
                <span className={cn(
                  "text-xs font-medium px-2 py-0.5 rounded-full",
                  deal.isDirectFlight
                    ? "text-emerald-500 bg-emerald-500/10"
                    : "text-amber-500 bg-amber-500/10"
                )}>
                  {deal.isDirectFlight ? "直飞" : "1 经停"}
                </span>
              </div>
              <div className="text-center flex-1">
                <p className="text-3xl font-bold tabular-nums">
                  {new Date(deal.segments[0].arrivalTime).toLocaleTimeString("zh-CN", {
                    hour: "2-digit", minute: "2-digit", hour12: false,
                  })}
                </p>
                <p className="text-sm font-semibold mt-0.5">{deal.destination.iata}</p>
                <p className="text-xs text-muted-foreground">{deal.destination.city}</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
              <span>{new Date(deal.segments[0].departureTime).toLocaleDateString("zh-CN", {
                month: "long", day: "numeric", weekday: "short",
              })}</span>
              <span>{deal.segments[0].aircraft}</span>
              <span>{deal.tripType === "round-trip" ? "往返" : "单程"}</span>
            </div>
          </div>

          {/* Price block */}
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">含税总价</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold tabular-nums">
                  {formatPrice(deal.currentPrice)}
                </span>
                <span className="text-base font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                  {formatDiscountPercent(deal.discountRate)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                均价 <span className="line-through">{formatPrice(deal.historicalAvgPrice)}</span>
                {" · "}历史最低 <span className="text-emerald-500">{formatPrice(deal.historicalLowPrice)}</span>
              </p>
              <p className="text-xs text-amber-500 mt-0.5">⏰ {formatTimeLeft(deal.dealExpiresAt)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground mb-1">节省金额</p>
              <p className="text-2xl font-bold text-emerald-500 tabular-nums">
                {formatPrice(deal.historicalAvgPrice - deal.currentPrice)}
              </p>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={visaBadgeVariant(deal.visaStatus)}>
              <Shield className="w-3 h-3 mr-1" />{visaLabel(deal.visaStatus)}
            </Badge>
            <Badge variant="outline">
              <MapPin className="w-3 h-3 mr-1" />{deal.destination.country}
            </Badge>
            {deal.tags.map((tag) => (
              <Badge key={tag} variant="secondary">{tagLabel(tag)}</Badge>
            ))}
          </div>

          {/* Fare conditions */}
          <div>
            <p className="text-sm font-semibold mb-3">票价条件</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: <RotateCcw className="w-3.5 h-3.5" />, label: "退票", ok: deal.fareCondition.refundable, value: deal.fareCondition.refundable ? "可退票" : "不可退" },
                { icon: <Pencil className="w-3.5 h-3.5" />, label: "改签", ok: deal.fareCondition.changeable, value: deal.fareCondition.changeable ? "可改签" : "不可改" },
                { icon: <Luggage className="w-3.5 h-3.5" />, label: "托运行李", ok: deal.fareCondition.baggageKg > 0, value: deal.fareCondition.baggageKg > 0 ? `${deal.fareCondition.baggageKg} kg` : "无托运" },
                { icon: <Plane className="w-3.5 h-3.5" />, label: "舱位", ok: true, value: cabinLabel(deal.fareCondition.cabinClass) },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/40 border border-border/40">
                  <span className={cn("shrink-0", item.ok ? "text-emerald-500" : "text-red-400")}>
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-[11px] text-muted-foreground">{item.label}</p>
                    <p className={cn("text-xs font-semibold", item.ok ? "text-foreground" : "text-red-400")}>
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Score breakdown */}
          <div>
            <p className="text-sm font-semibold mb-3">性价比评分拆解</p>
            <ScoreBreakdown deal={deal} />
          </div>

          {/* Price trend */}
          <div>
            <p className="text-sm font-semibold mb-3">近 14 日价格趋势</p>
            <PriceTrendChart
              data={deal.priceHistory}
              currentPrice={deal.currentPrice}
              avgPrice={deal.historicalAvgPrice}
              height={140}
            />
          </div>

          {/* Price calendar */}
          <div>
            <p className="text-sm font-semibold mb-3">未来 35 天最低价日历</p>
            <PriceCalendar
              basePrice={deal.currentPrice}
              avgPrice={deal.historicalAvgPrice}
            />
          </div>

          {/* Airline info */}
          <div className="p-4 rounded-2xl bg-muted/30 border border-border/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-border/60 flex items-center justify-center text-sm font-bold text-sky-600 dark:text-sky-400">
                  {deal.airline.code}
                </div>
                <div>
                  <p className="text-sm font-semibold">{deal.airline.name}</p>
                  <p className="text-xs text-muted-foreground">{deal.airline.nameEn} · {deal.airline.alliance}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-0.5 justify-end">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={cn("text-sm", i < Math.floor(deal.airline.rating) ? "text-amber-400" : "text-muted/40")}>★</span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{deal.airline.rating}/5.0</p>
              </div>
            </div>
          </div>

          {/* Bottom padding for footer */}
          <div className="h-2" />
        </div>
      </div>

      {/* ── Footer actions ── */}
      <div className="px-5 py-4 border-t border-border/60 bg-background/95 backdrop-blur-sm shrink-0">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className={cn(
              "h-11 flex-1 rounded-xl gap-2",
              hasAlert && "text-amber-500 border-amber-400/40 bg-amber-500/5"
            )}
            onClick={handleAlert}
          >
            <Bell className="w-4 h-4" fill={hasAlert ? "currentColor" : "none"} />
            {hasAlert ? "已设置提醒" : "降价提醒"}
          </Button>
          <Button
            className="h-11 flex-[2] rounded-xl sky-gradient text-white border-0 shadow-lg hover:opacity-90 gap-2"
            onClick={() => window.open(deal.deepLink, "_blank")}
          >
            <ExternalLink className="w-4 h-4" />
            立即抢票
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-2">
          价格实时波动，点击后以目标平台最终显示为准
        </p>
      </div>
    </>
  );
}

// ── 主组件：桌面侧滑 / 移动 Bottom Sheet ─────────────
export function FlightDetailPanel() {
  const { detailDeal: deal, setDetailDeal } = useFlightStore();
  const isMobile = useIsMobile();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailDeal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setDetailDeal]);

  useEffect(() => {
    document.body.style.overflow = deal ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [deal]);

  const close = () => setDetailDeal(null);

  return (
    <AnimatePresence>
      {deal && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={close}
          />

          {isMobile ? (
            /* ── Mobile: Bottom Sheet ── */
            <motion.div
              key="bottom-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 350, damping: 35 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0, bottom: 0.4 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120 || info.velocity.y > 500) close();
              }}
              className="fixed inset-x-0 bottom-0 z-50 flex flex-col bg-background rounded-t-3xl border-t border-border/60 shadow-2xl"
              style={{ maxHeight: "92dvh" }}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1 shrink-0 cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>
              <PanelContent onClose={close} />
            </motion.div>
          ) : (
            /* ── Desktop: Side Panel ── */
            <motion.aside
              key="side-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[480px] bg-background border-l border-border/60 shadow-2xl flex flex-col overflow-hidden"
            >
              <PanelContent onClose={close} />
            </motion.aside>
          )}
        </>
      )}
    </AnimatePresence>
  );
}
