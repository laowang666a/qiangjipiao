"use client";

import { useEffect, useMemo } from "react";
import { useFlightStore } from "@/store/useFlightStore";
import { applyFilters, applySearch } from "@/lib/filters";
import { MOCK_FLIGHTS } from "@/data/mockFlights";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { DestinationGrid } from "@/components/dashboard/DestinationGrid";
import { PriceTrendsSection } from "@/components/dashboard/PriceTrendsSection";
import { PriceFilter } from "@/components/filter/PriceFilter";
import { FlightGrid } from "@/components/flight/FlightGrid";
import { FlightDetailPanel } from "@/components/flight/FlightDetailPanel";
import { CompareBar } from "@/components/flight/CompareBar";
import { CompareModal } from "@/components/flight/CompareModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { PriceTicker } from "@/components/shared/PriceTicker";
import { FadeIn } from "@/components/shared/FadeIn";
import { AlertConfigPanel } from "@/components/alert/AlertConfigPanel";
import { usePriceSimulator } from "@/lib/usePriceSimulator";

export function DashboardContainer() {
  const {
    deals, setDeals, isLoading, setIsLoading,
    filters, searchQuery,
    favoriteIds, showFavoritesOnly,
  } = useFlightStore();

  usePriceSimulator();

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setDeals(MOCK_FLIGHTS);
      setIsLoading(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [setDeals, setIsLoading]);

  const filteredDeals = useMemo(() => {
    let result = applySearch(deals, searchQuery);
    result = applyFilters(result, filters);
    if (showFavoritesOnly) result = result.filter((d) => favoriteIds.has(d.id));
    return result;
  }, [deals, filters, searchQuery, showFavoritesOnly, favoriteIds]);

  const searchedDeals = useMemo(
    () => applySearch(deals, searchQuery),
    [deals, searchQuery]
  );

  return (
    <>
      <HeroSection />
      <PriceTicker />

      <div id="deals" className="max-w-7xl mx-auto px-4 sm:px-6 pb-24 pt-8">
        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            <FadeIn><StatsBar deals={deals} /></FadeIn>
            <FadeIn delay={0.05}><DestinationGrid /></FadeIn>
            <FadeIn delay={0.05}><PriceTrendsSection /></FadeIn>

            {showFavoritesOnly && (
              <FadeIn>
                <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-sm text-amber-600 dark:text-amber-400">
                  <span>🔖</span>
                  <span>当前仅显示收藏航班（{favoriteIds.size} 条）</span>
                </div>
              </FadeIn>
            )}

            <div id="flight-cards" className="scroll-mt-20">
              <FadeIn>
                <div className="mb-6">
                  <PriceFilter deals={searchedDeals} resultCount={filteredDeals.length} />
                </div>
              </FadeIn>
              <FlightGrid deals={filteredDeals} />
            </div>
          </>
        )}
      </div>

      <FlightDetailPanel />
      <CompareBar />
      <CompareModal />
      <AlertConfigPanel />
    </>
  );
}
