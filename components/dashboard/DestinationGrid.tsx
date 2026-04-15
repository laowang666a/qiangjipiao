"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingDown, Globe, Plane } from "lucide-react";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice, visaLabel, visaBadgeVariant } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { FlightDeal, VisaStatus } from "@/types/flight";

// 目的地渐变配色（按大洲/国家感）
const DEST_GRADIENTS: Record<string, string> = {
  TH: "from-orange-400 via-amber-300 to-yellow-300",   // 泰国
  JP: "from-pink-400 via-rose-300 to-red-200",          // 日本
  SG: "from-red-500 via-red-400 to-orange-300",         // 新加坡
  GB: "from-blue-600 via-indigo-400 to-blue-300",       // 英国
  FR: "from-blue-500 via-sky-400 to-indigo-300",        // 法国
  MY: "from-sky-500 via-teal-400 to-emerald-300",       // 马来西亚
  AU: "from-amber-500 via-yellow-400 to-lime-300",      // 澳大利亚
  AE: "from-emerald-500 via-teal-400 to-sky-300",       // 迪拜
  DEFAULT: "from-slate-500 via-slate-400 to-slate-300",
};

// 国旗 emoji
const FLAGS: Record<string, string> = {
  TH: "🇹🇭", JP: "🇯🇵", SG: "🇸🇬", GB: "🇬🇧",
  FR: "🇫🇷", MY: "🇲🇾", AU: "🇦🇺", AE: "🇦🇪", CN: "🇨🇳",
};

interface DestinationSummary {
  iata: string;
  city: string;
  country: string;
  countryCode: string;
  minPrice: number;
  dealCount: number;
  minScore: number;
  maxScore: number;
  visaStatus: VisaStatus;
}

function DestinationCard({
  dest,
  isActive,
  onClick,
  index,
}: {
  dest: DestinationSummary;
  isActive: boolean;
  onClick: () => void;
  index: number;
}) {
  const gradient =
    DEST_GRADIENTS[dest.countryCode] ?? DEST_GRADIENTS.DEFAULT;
  const flag = FLAGS[dest.countryCode] ?? "🌍";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-2xl cursor-pointer select-none",
        "border transition-all duration-300",
        isActive
          ? "border-sky-400/60 ring-2 ring-sky-400/30 shadow-lg shadow-sky-500/15"
          : "border-border/60 hover:border-border hover:shadow-md"
      )}
    >
      {/* Gradient background */}
      <div className={cn("h-24 bg-gradient-to-br", gradient, "relative")}>
        {/* Overlay pattern */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
        {/* Flag */}
        <span className="absolute top-3 left-3 text-2xl drop-shadow">{flag}</span>
        {/* Deal count */}
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/25 backdrop-blur-sm text-white text-[10px] font-medium">
          <Plane className="w-2.5 h-2.5" />
          <span>{dest.dealCount} 班</span>
        </div>
        {/* Active indicator */}
        {isActive && (
          <div className="absolute inset-0 bg-sky-500/15 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-sky-500 flex items-center justify-center shadow-lg">
              <span className="text-white text-xs">✓</span>
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 bg-card">
        <div className="flex items-start justify-between gap-1 mb-1.5">
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight truncate">{dest.city}</p>
            <p className="text-[11px] text-muted-foreground">{dest.country}</p>
          </div>
          <Badge
            variant={visaBadgeVariant(dest.visaStatus)}
            className="text-[9px] h-4 px-1 shrink-0"
          >
            {visaLabel(dest.visaStatus)}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground">起价</p>
            <p className="text-sm font-bold text-sky-500 tabular-nums">
              {formatPrice(dest.minPrice)}
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-emerald-500">
            <TrendingDown className="w-3 h-3" />
            <span>最高 {dest.maxScore} 分</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function DestinationGrid() {
  const { deals, searchQuery, setSearchQuery } = useFlightStore();

  const destinations = useMemo((): DestinationSummary[] => {
    const map = new Map<string, FlightDeal[]>();
    deals.forEach((d) => {
      const key = d.destination.iata;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(d);
    });

    return Array.from(map.entries()).map(([, flights]) => {
      const first = flights[0];
      return {
        iata: first.destination.iata,
        city: first.destination.city,
        country: first.destination.country,
        countryCode: first.destination.countryCode,
        minPrice: Math.min(...flights.map((f) => f.currentPrice)),
        dealCount: flights.length,
        minScore: Math.min(...flights.map((f) => f.valueScore)),
        maxScore: Math.max(...flights.map((f) => f.valueScore)),
        visaStatus: first.visaStatus,
      };
    }).sort((a, b) => b.maxScore - a.maxScore);
  }, [deals]);

  if (!destinations.length) return null;

  return (
    <section id="destinations" className="mb-12 scroll-mt-20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-sky-500" />
          <h2 className="text-base font-semibold">目的地发现</h2>
          <span className="text-xs text-muted-foreground">
            {destinations.length} 个目的地
          </span>
        </div>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="text-xs text-sky-500 hover:underline"
          >
            清除筛选
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {destinations.map((dest, i) => (
          <DestinationCard
            key={dest.iata}
            dest={dest}
            index={i}
            isActive={searchQuery === dest.city}
            onClick={() =>
              setSearchQuery(searchQuery === dest.city ? "" : dest.city)
            }
          />
        ))}
      </div>
    </section>
  );
}
