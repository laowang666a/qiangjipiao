import type { FlightDeal, FilterState } from "@/types/flight";

/** 关键词搜索（目的地城市、IATA、航司名称） */
export function applySearch(deals: FlightDeal[], query: string): FlightDeal[] {
  const q = query.trim().toLowerCase();
  if (!q) return deals;
  return deals.filter(
    (d) =>
      d.destination.city.toLowerCase().includes(q) ||
      d.destination.iata.toLowerCase().includes(q) ||
      d.origin.city.toLowerCase().includes(q) ||
      d.origin.iata.toLowerCase().includes(q) ||
      d.airline.name.toLowerCase().includes(q) ||
      d.airline.nameEn.toLowerCase().includes(q)
  );
}

/** 应用全部筛选条件并排序 */
export function applyFilters(
  deals: FlightDeal[],
  filters: FilterState
): FlightDeal[] {
  let result = [...deals];

  // 行程类型
  if (filters.tripType !== "all") {
    result = result.filter((d) => d.tripType === filters.tripType);
  }

  // 免签
  if (filters.visaFilter !== "all") {
    result = result.filter((d) => d.visaStatus === filters.visaFilter);
  }

  // 周末出行
  if (filters.isWeekendOnly) {
    result = result.filter((d) => d.isWeekendTrip);
  }

  // 航司联盟
  if (filters.allianceFilter !== "all") {
    result = result.filter(
      (d) => d.airline.alliance === filters.allianceFilter
    );
  }

  // 价格上限
  result = result.filter((d) => d.currentPrice <= filters.maxPrice);

  // 直飞
  if (filters.directFlightOnly) {
    result = result.filter((d) => d.isDirectFlight);
  }

  // 舱位
  if (filters.cabinClass !== "all") {
    result = result.filter(
      (d) => d.fareCondition.cabinClass === filters.cabinClass
    );
  }

  // 排序
  result.sort((a, b) => {
    switch (filters.sortBy) {
      case "valueScore":
        return b.valueScore - a.valueScore;
      case "price":
        return a.currentPrice - b.currentPrice;
      case "discount":
        return b.discountRate - a.discountRate;
      case "duration":
        return a.totalDurationMinutes - b.totalDurationMinutes;
      default:
        return 0;
    }
  });

  return result;
}

/** 默认筛选器状态 */
export const DEFAULT_FILTERS: FilterState = {
  sortBy: "valueScore",
  tripType: "all",
  visaFilter: "all",
  isWeekendOnly: false,
  allianceFilter: "all",
  maxPrice: 20_000,
  directFlightOnly: false,
  cabinClass: "all",
};
