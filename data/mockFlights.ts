import type { FlightDeal } from "@/types/flight";
import { enrichDeals } from "@/lib/scoring";

// 生成近 14 天的价格历史
function genPriceHistory(
  base: number,
  current: number,
  days = 14
): { date: string; price: number }[] {
  const history = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const noise = (Math.random() - 0.5) * base * 0.18;
    // 最后一天强制为 current
    const price =
      i === 0 ? current : Math.round(base + noise - (i / days) * (base - current) * 0.4);
    history.push({ date: d.toISOString().slice(0, 10), price });
  }
  return history;
}

const RAW_DEALS: Omit<FlightDeal, "valueScore" | "discountRate">[] = [
  // ────────────────────────────────────────────────────────
  // 1. 北京 → 曼谷（国航直飞）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-001",
    tripType: "round-trip",
    origin: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "BKK", city: "曼谷", country: "泰国", countryCode: "TH", timezone: "Asia/Bangkok" },
    airline: {
      code: "CA",
      name: "中国国际航空",
      nameEn: "Air China",
      logoUrl: "/airlines/ca.svg",
      alliance: "Star Alliance",
      rating: 4.1,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: true, baggageKg: 23 },
    currentPrice: 1680,
    historicalAvgPrice: 2850,
    historicalLowPrice: 1490,
    priceHistory: genPriceHistory(2850, 1680),
    totalDurationMinutes: 215,
    isDirectFlight: true,
    visaStatus: "visa-free",
    isWeekendTrip: true,
    dealExpiresAt: new Date(Date.now() + 18 * 3600_000).toISOString(),
    source: "air-china-official",
    deepLink: "#",
    tags: ["flash-sale"],
    segments: [
      {
        flightNo: "CA837",
        departure: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "BKK", city: "曼谷", country: "泰国", countryCode: "TH", timezone: "Asia/Bangkok" },
        departureTime: "2026-05-10T08:30:00+08:00",
        arrivalTime: "2026-05-10T14:05:00+07:00",
        durationMinutes: 215,
        aircraft: "Boeing 777-300ER",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 2. 上海 → 东京（东方航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-002",
    tripType: "round-trip",
    origin: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "NRT", city: "东京", country: "日本", countryCode: "JP", timezone: "Asia/Tokyo" },
    airline: {
      code: "MU",
      name: "中国东方航空",
      nameEn: "China Eastern",
      logoUrl: "/airlines/mu.svg",
      alliance: "SkyTeam",
      rating: 3.9,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: false, baggageKg: 20 },
    currentPrice: 2190,
    historicalAvgPrice: 4200,
    historicalLowPrice: 1980,
    priceHistory: genPriceHistory(4200, 2190),
    totalDurationMinutes: 175,
    isDirectFlight: true,
    visaStatus: "visa-required",
    isWeekendTrip: true,
    dealExpiresAt: new Date(Date.now() + 6 * 3600_000).toISOString(),
    source: "china-eastern",
    deepLink: "#",
    tags: ["flash-sale", "last-seats", "weekend-special"],
    segments: [
      {
        flightNo: "MU536",
        departure: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "NRT", city: "东京", country: "日本", countryCode: "JP", timezone: "Asia/Tokyo" },
        departureTime: "2026-05-15T09:00:00+08:00",
        arrivalTime: "2026-05-15T13:55:00+09:00",
        durationMinutes: 175,
        aircraft: "Airbus A350-900",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 3. 广州 → 新加坡（南方航空直飞）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-003",
    tripType: "one-way",
    origin: { iata: "CAN", city: "广州", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "SIN", city: "新加坡", country: "新加坡", countryCode: "SG", timezone: "Asia/Singapore" },
    airline: {
      code: "CZ",
      name: "中国南方航空",
      nameEn: "China Southern",
      logoUrl: "/airlines/cz.svg",
      alliance: "SkyTeam",
      rating: 4.0,
    },
    fareCondition: { cabinClass: "Economy", refundable: true, changeable: true, baggageKg: 23 },
    currentPrice: 890,
    historicalAvgPrice: 1680,
    historicalLowPrice: 760,
    priceHistory: genPriceHistory(1680, 890),
    totalDurationMinutes: 245,
    isDirectFlight: true,
    visaStatus: "visa-free",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 36 * 3600_000).toISOString(),
    source: "china-southern",
    deepLink: "#",
    tags: ["hidden-gem"],
    segments: [
      {
        flightNo: "CZ355",
        departure: { iata: "CAN", city: "广州", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "SIN", city: "新加坡", country: "新加坡", countryCode: "SG", timezone: "Asia/Singapore" },
        departureTime: "2026-05-18T14:20:00+08:00",
        arrivalTime: "2026-05-18T18:25:00+08:00",
        durationMinutes: 245,
        aircraft: "Boeing 787-9",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 4. 北京 → 伦敦（国航商务舱）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-004",
    tripType: "round-trip",
    origin: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "LHR", city: "伦敦", country: "英国", countryCode: "GB", timezone: "Europe/London" },
    airline: {
      code: "CA",
      name: "中国国际航空",
      nameEn: "Air China",
      logoUrl: "/airlines/ca.svg",
      alliance: "Star Alliance",
      rating: 4.1,
    },
    fareCondition: { cabinClass: "Business", refundable: true, changeable: true, baggageKg: 30 },
    currentPrice: 18900,
    historicalAvgPrice: 32000,
    historicalLowPrice: 16500,
    priceHistory: genPriceHistory(32000, 18900),
    totalDurationMinutes: 600,
    isDirectFlight: true,
    visaStatus: "visa-required",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 72 * 3600_000).toISOString(),
    source: "air-china-official",
    deepLink: "#",
    tags: ["business-value"],
    segments: [
      {
        flightNo: "CA855",
        departure: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "LHR", city: "伦敦", country: "英国", countryCode: "GB", timezone: "Europe/London" },
        departureTime: "2026-06-01T13:00:00+08:00",
        arrivalTime: "2026-06-01T18:00:00+01:00",
        durationMinutes: 600,
        aircraft: "Boeing 777-300ER",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 5. 成都 → 普吉岛（四川航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-005",
    tripType: "round-trip",
    origin: { iata: "CTU", city: "成都", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "HKT", city: "普吉岛", country: "泰国", countryCode: "TH", timezone: "Asia/Bangkok" },
    airline: {
      code: "3U",
      name: "四川航空",
      nameEn: "Sichuan Airlines",
      logoUrl: "/airlines/3u.svg",
      alliance: "Independent",
      rating: 3.7,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: false, baggageKg: 20 },
    currentPrice: 1290,
    historicalAvgPrice: 2400,
    historicalLowPrice: 1100,
    priceHistory: genPriceHistory(2400, 1290),
    totalDurationMinutes: 270,
    isDirectFlight: true,
    visaStatus: "visa-on-arrival",
    isWeekendTrip: true,
    dealExpiresAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
    source: "sichuan-airlines",
    deepLink: "#",
    tags: ["weekend-special", "family-friendly"],
    segments: [
      {
        flightNo: "3U8883",
        departure: { iata: "CTU", city: "成都", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "HKT", city: "普吉岛", country: "泰国", countryCode: "TH", timezone: "Asia/Bangkok" },
        departureTime: "2026-05-22T07:30:00+08:00",
        arrivalTime: "2026-05-22T11:00:00+07:00",
        durationMinutes: 270,
        aircraft: "Airbus A330-300",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 6. 上海 → 巴黎（东方航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-006",
    tripType: "round-trip",
    origin: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "CDG", city: "巴黎", country: "法国", countryCode: "FR", timezone: "Europe/Paris" },
    airline: {
      code: "MU",
      name: "中国东方航空",
      nameEn: "China Eastern",
      logoUrl: "/airlines/mu.svg",
      alliance: "SkyTeam",
      rating: 3.9,
    },
    fareCondition: { cabinClass: "PremiumEconomy", refundable: false, changeable: true, baggageKg: 25 },
    currentPrice: 6800,
    historicalAvgPrice: 11500,
    historicalLowPrice: 5990,
    priceHistory: genPriceHistory(11500, 6800),
    totalDurationMinutes: 720,
    isDirectFlight: true,
    visaStatus: "visa-required",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 48 * 3600_000).toISOString(),
    source: "china-eastern",
    deepLink: "#",
    tags: ["hidden-gem"],
    segments: [
      {
        flightNo: "MU711",
        departure: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "CDG", city: "巴黎", country: "法国", countryCode: "FR", timezone: "Europe/Paris" },
        departureTime: "2026-06-10T22:00:00+08:00",
        arrivalTime: "2026-06-11T05:00:00+02:00",
        durationMinutes: 720,
        aircraft: "Airbus A350-900",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 7. 深圳 → 吉隆坡（马来西亚航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-007",
    tripType: "one-way",
    origin: { iata: "SZX", city: "深圳", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "KUL", city: "吉隆坡", country: "马来西亚", countryCode: "MY", timezone: "Asia/Kuala_Lumpur" },
    airline: {
      code: "MH",
      name: "马来西亚航空",
      nameEn: "Malaysia Airlines",
      logoUrl: "/airlines/mh.svg",
      alliance: "Oneworld",
      rating: 4.2,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: true, baggageKg: 20 },
    currentPrice: 680,
    historicalAvgPrice: 1350,
    historicalLowPrice: 590,
    priceHistory: genPriceHistory(1350, 680),
    totalDurationMinutes: 195,
    isDirectFlight: true,
    visaStatus: "visa-free",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 12 * 3600_000).toISOString(),
    source: "malaysia-airlines",
    deepLink: "#",
    tags: ["flash-sale", "last-seats"],
    segments: [
      {
        flightNo: "MH368",
        departure: { iata: "SZX", city: "深圳", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "KUL", city: "吉隆坡", country: "马来西亚", countryCode: "MY", timezone: "Asia/Kuala_Lumpur" },
        departureTime: "2026-05-12T10:30:00+08:00",
        arrivalTime: "2026-05-12T15:05:00+08:00",
        durationMinutes: 195,
        aircraft: "Boeing 737-800",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 8. 北京 → 悉尼（国航经停）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-008",
    tripType: "round-trip",
    origin: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "SYD", city: "悉尼", country: "澳大利亚", countryCode: "AU", timezone: "Australia/Sydney" },
    airline: {
      code: "CA",
      name: "中国国际航空",
      nameEn: "Air China",
      logoUrl: "/airlines/ca.svg",
      alliance: "Star Alliance",
      rating: 4.1,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: false, baggageKg: 23 },
    currentPrice: 4100,
    historicalAvgPrice: 7200,
    historicalLowPrice: 3800,
    priceHistory: genPriceHistory(7200, 4100),
    totalDurationMinutes: 660,
    isDirectFlight: false,
    visaStatus: "e-visa",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 60 * 3600_000).toISOString(),
    source: "air-china-official",
    deepLink: "#",
    tags: ["hidden-gem", "new-route"],
    segments: [
      {
        flightNo: "CA173",
        departure: { iata: "PEK", city: "北京", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "SYD", city: "悉尼", country: "澳大利亚", countryCode: "AU", timezone: "Australia/Sydney" },
        departureTime: "2026-06-20T00:30:00+08:00",
        arrivalTime: "2026-06-20T22:30:00+10:00",
        durationMinutes: 660,
        aircraft: "Airbus A330-200",
        stopCount: 1,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 9. 重庆 → 大阪（重庆航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-009",
    tripType: "round-trip",
    origin: { iata: "CKG", city: "重庆", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "KIX", city: "大阪", country: "日本", countryCode: "JP", timezone: "Asia/Tokyo" },
    airline: {
      code: "OQ",
      name: "重庆航空",
      nameEn: "Chongqing Airlines",
      logoUrl: "/airlines/oq.svg",
      alliance: "Independent",
      rating: 3.5,
    },
    fareCondition: { cabinClass: "Economy", refundable: false, changeable: false, baggageKg: 15 },
    currentPrice: 1850,
    historicalAvgPrice: 3100,
    historicalLowPrice: 1680,
    priceHistory: genPriceHistory(3100, 1850),
    totalDurationMinutes: 165,
    isDirectFlight: true,
    visaStatus: "visa-required",
    isWeekendTrip: true,
    dealExpiresAt: new Date(Date.now() + 30 * 3600_000).toISOString(),
    source: "chongqing-airlines",
    deepLink: "#",
    tags: ["weekend-special", "new-route"],
    segments: [
      {
        flightNo: "OQ109",
        departure: { iata: "CKG", city: "重庆", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "KIX", city: "大阪", country: "日本", countryCode: "JP", timezone: "Asia/Tokyo" },
        departureTime: "2026-05-23T07:00:00+08:00",
        arrivalTime: "2026-05-23T11:45:00+09:00",
        durationMinutes: 165,
        aircraft: "Airbus A320",
        stopCount: 0,
      },
    ],
  },

  // ────────────────────────────────────────────────────────
  // 10. 上海 → 迪拜（阿联酋航空）
  // ────────────────────────────────────────────────────────
  {
    id: "deal-010",
    tripType: "round-trip",
    origin: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
    destination: { iata: "DXB", city: "迪拜", country: "阿联酋", countryCode: "AE", timezone: "Asia/Dubai" },
    airline: {
      code: "EK",
      name: "阿联酋航空",
      nameEn: "Emirates",
      logoUrl: "/airlines/ek.svg",
      alliance: "Independent",
      rating: 4.8,
    },
    fareCondition: { cabinClass: "Business", refundable: true, changeable: true, baggageKg: 40 },
    currentPrice: 15600,
    historicalAvgPrice: 26000,
    historicalLowPrice: 13800,
    priceHistory: genPriceHistory(26000, 15600),
    totalDurationMinutes: 480,
    isDirectFlight: true,
    visaStatus: "visa-on-arrival",
    isWeekendTrip: false,
    dealExpiresAt: new Date(Date.now() + 96 * 3600_000).toISOString(),
    source: "emirates-official",
    deepLink: "#",
    tags: ["business-value", "last-seats"],
    segments: [
      {
        flightNo: "EK303",
        departure: { iata: "PVG", city: "上海", country: "中国", countryCode: "CN", timezone: "Asia/Shanghai" },
        arrival: { iata: "DXB", city: "迪拜", country: "阿联酋", countryCode: "AE", timezone: "Asia/Dubai" },
        departureTime: "2026-06-05T02:30:00+08:00",
        arrivalTime: "2026-06-05T06:30:00+04:00",
        durationMinutes: 480,
        aircraft: "Airbus A380-800",
        stopCount: 0,
      },
    ],
  },
];

// 注入 valueScore + discountRate
export const MOCK_FLIGHTS: FlightDeal[] = enrichDeals(RAW_DEALS) as FlightDeal[];
