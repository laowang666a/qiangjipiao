"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingDown, Globe, Calendar, Plane, SlidersHorizontal,
  RotateCcw, ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { FilterChip } from "@/components/filter/FilterChip";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice } from "@/lib/utils";
import type { FlightDeal } from "@/types/flight";

interface PriceFilterProps {
  deals: FlightDeal[];        // 用于计算每个选项的命中数
  resultCount: number;
}

export function PriceFilter({ deals, resultCount }: PriceFilterProps) {
  const { filters, setFilter, resetFilters } = useFlightStore();
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const isFiltered =
    filters.sortBy !== "valueScore" ||
    filters.tripType !== "all" ||
    filters.visaFilter !== "all" ||
    filters.isWeekendOnly ||
    filters.allianceFilter !== "all" ||
    filters.maxPrice < 20_000 ||
    filters.directFlightOnly ||
    filters.cabinClass !== "all";

  // 命中计数辅助
  const count = {
    directFlight: deals.filter((d) => d.isDirectFlight).length,
    visaFree: deals.filter((d) => d.visaStatus === "visa-free").length,
    weekend: deals.filter((d) => d.isWeekendTrip).length,
    roundTrip: deals.filter((d) => d.tripType === "round-trip").length,
    oneWay: deals.filter((d) => d.tripType === "one-way").length,
    starAlliance: deals.filter((d) => d.airline.alliance === "Star Alliance").length,
    skyteam: deals.filter((d) => d.airline.alliance === "SkyTeam").length,
    oneworld: deals.filter((d) => d.airline.alliance === "Oneworld").length,
  };

  return (
    <div className="w-full space-y-4">
      {/* ── Quick filter chips ── */}
      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0 no-scrollbar"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {/* Sort */}
        <FilterChip
          label="性价比优先"
          icon={<TrendingDown />}
          active={filters.sortBy === "valueScore"}
          onClick={() => setFilter("sortBy", "valueScore")}
        />
        <FilterChip
          label="价格最低"
          icon={<TrendingDown />}
          active={filters.sortBy === "price"}
          onClick={() => setFilter("sortBy", "price")}
        />
        <FilterChip
          label="折扣最大"
          active={filters.sortBy === "discount"}
          onClick={() => setFilter("sortBy", "discount")}
        />

        <div className="w-px h-8 shrink-0 self-center bg-border/60 mx-1" />

        {/* Visa */}
        <FilterChip
          label="免签目的地"
          icon={<Globe />}
          active={filters.visaFilter === "visa-free"}
          count={count.visaFree}
          onClick={() =>
            setFilter("visaFilter", filters.visaFilter === "visa-free" ? "all" : "visa-free")
          }
        />

        {/* Weekend */}
        <FilterChip
          label="周末往返"
          icon={<Calendar />}
          active={filters.isWeekendOnly}
          count={count.weekend}
          onClick={() => setFilter("isWeekendOnly", !filters.isWeekendOnly)}
        />

        {/* Direct */}
        <FilterChip
          label="直飞"
          icon={<Plane />}
          active={filters.directFlightOnly}
          count={count.directFlight}
          onClick={() => setFilter("directFlightOnly", !filters.directFlightOnly)}
        />

        <div className="ml-auto flex items-center gap-2">
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-xs text-muted-foreground hover:text-foreground gap-1"
              onClick={resetFilters}
            >
              <RotateCcw className="w-3 h-3" />
              重置
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 text-xs"
            onClick={() => setAdvancedOpen((v) => !v)}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            高级筛选
            <motion.span animate={{ rotate: advancedOpen ? 180 : 0 }}>
              <ChevronDown className="w-3.5 h-3.5" />
            </motion.span>
          </Button>
        </div>
      </div>

      {/* ── Advanced panel ── */}
      <AnimatePresence>
        {advancedOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-5 rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm">
              {/* Price range */}
              <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">最高价格</p>
                  <span className="text-sm font-semibold text-sky-500">
                    {formatPrice(filters.maxPrice)}
                  </span>
                </div>
                <Slider
                  value={[filters.maxPrice]}
                  min={500}
                  max={20_000}
                  step={500}
                  onValueChange={(val) => setFilter("maxPrice", Array.isArray(val) ? val[0] : val)}
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>¥500</span>
                  <span>¥20,000</span>
                </div>
              </div>

              {/* Trip type */}
              <div className="space-y-2">
                <p className="text-sm font-medium">行程类型</p>
                <div className="flex gap-2 flex-wrap">
                  {(["all", "one-way", "round-trip"] as const).map((t) => (
                    <FilterChip
                      key={t}
                      label={t === "all" ? "全部" : t === "one-way" ? "单程" : "往返"}
                      active={filters.tripType === t}
                      count={
                        t === "one-way" ? count.oneWay : t === "round-trip" ? count.roundTrip : undefined
                      }
                      onClick={() => setFilter("tripType", t)}
                    />
                  ))}
                </div>
              </div>

              {/* Alliance */}
              <div className="space-y-2">
                <p className="text-sm font-medium">航司联盟</p>
                <div className="flex gap-2 flex-wrap">
                  {(["all", "Star Alliance", "SkyTeam", "Oneworld"] as const).map((a) => (
                    <FilterChip
                      key={a}
                      label={
                        a === "all"
                          ? "全部"
                          : a === "Star Alliance"
                          ? "星空联盟"
                          : a === "SkyTeam"
                          ? "天合联盟"
                          : "寰宇一家"
                      }
                      active={filters.allianceFilter === a}
                      count={
                        a === "Star Alliance"
                          ? count.starAlliance
                          : a === "SkyTeam"
                          ? count.skyteam
                          : a === "Oneworld"
                          ? count.oneworld
                          : undefined
                      }
                      onClick={() => setFilter("allianceFilter", a)}
                    />
                  ))}
                </div>
              </div>

              {/* Cabin class */}
              <div className="space-y-2">
                <p className="text-sm font-medium">舱位</p>
                <div className="flex gap-2 flex-wrap">
                  {(["all", "Economy", "PremiumEconomy", "Business"] as const).map((c) => (
                    <FilterChip
                      key={c}
                      label={
                        c === "all"
                          ? "全部"
                          : c === "Economy"
                          ? "经济舱"
                          : c === "PremiumEconomy"
                          ? "超经舱"
                          : "商务舱"
                      }
                      active={filters.cabinClass === c}
                      onClick={() => setFilter("cabinClass", c)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Result count ── */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{resultCount}</span>
        <span>条特价航班</span>
        {isFiltered && (
          <span className="text-xs text-sky-500 bg-sky-500/10 px-2 py-0.5 rounded-full">
            已筛选
          </span>
        )}
      </div>
    </div>
  );
}
