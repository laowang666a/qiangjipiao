// ── 航司联盟 ──────────────────────────────────────────
export type Alliance = 'Star Alliance' | 'SkyTeam' | 'Oneworld' | 'Independent';

// ── 机场/城市 ─────────────────────────────────────────
export interface Airport {
  iata: string;
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
}

// ── 航段 ──────────────────────────────────────────────
export interface FlightSegment {
  flightNo: string;
  departure: Airport;
  arrival: Airport;
  departureTime: string;   // ISO 8601
  arrivalTime: string;     // ISO 8601
  durationMinutes: number;
  aircraft: string;
  stopCount: number;
}

// ── 价格历史节点 ─────────────────────────────────────
export interface PricePoint {
  date: string;   // "YYYY-MM-DD"
  price: number;  // CNY
}

// ── 航空公司 ──────────────────────────────────────────
export interface Airline {
  code: string;
  name: string;
  nameEn: string;
  logoUrl: string;
  alliance: Alliance;
  rating: number; // 0–5
}

// ── 舱位 / 票价条件 ───────────────────────────────────
export type CabinClass = 'Economy' | 'PremiumEconomy' | 'Business' | 'First';

export interface FareCondition {
  cabinClass: CabinClass;
  refundable: boolean;
  changeable: boolean;
  baggageKg: number;
}

// ── 免签标识 ──────────────────────────────────────────
export type VisaStatus =
  | 'visa-free'
  | 'visa-on-arrival'
  | 'e-visa'
  | 'visa-required';

// ── 标签系统 ──────────────────────────────────────────
export type DealTag =
  | 'flash-sale'
  | 'last-seats'
  | 'weekend-special'
  | 'hidden-gem'
  | 'business-value'
  | 'family-friendly'
  | 'new-route';

// ── 核心：单条特价机票 ────────────────────────────────
export interface FlightDeal {
  id: string;
  segments: FlightSegment[];
  airline: Airline;
  fareCondition: FareCondition;

  currentPrice: number;
  historicalAvgPrice: number;
  historicalLowPrice: number;
  priceHistory: PricePoint[];

  tripType: 'one-way' | 'round-trip';
  totalDurationMinutes: number;
  isDirectFlight: boolean;

  destination: Airport;
  origin: Airport;
  visaStatus: VisaStatus;
  isWeekendTrip: boolean;

  discountRate: number;   // 0–1
  valueScore: number;     // 0–100

  dealExpiresAt: string;
  source: string;
  deepLink: string;
  tags: DealTag[];
}

// ── 筛选器状态 ────────────────────────────────────────
export interface FilterState {
  sortBy: 'valueScore' | 'price' | 'discount' | 'duration';
  tripType: 'all' | 'one-way' | 'round-trip';
  visaFilter: 'all' | 'visa-free' | 'visa-on-arrival';
  isWeekendOnly: boolean;
  allianceFilter: Alliance | 'all';
  maxPrice: number;
  directFlightOnly: boolean;
  cabinClass: CabinClass | 'all';
}

// ── 预警配置 ──────────────────────────────────────────
export interface PriceAlert {
  id: string;
  dealId: string;
  destinationCity: string;
  airlineName: string;
  targetPrice: number;
  notifyChannels: ('email' | 'push' | 'wechat')[];
  isActive: boolean;
  createdAt: string;
}

// ── 性价比算法 I/O ────────────────────────────────────
export interface ScoringInput {
  currentPrice: number;
  historicalAvgPrice: number;
  historicalLowPrice: number;
  totalDurationMinutes: number;
  airlineRating: number;
  isDirectFlight: boolean;
  cabinClass: CabinClass;
}

export interface ScoringOutput {
  valueScore: number;
  priceComponent: number;
  durationComponent: number;
  airlineComponent: number;
  comfortComponent: number;
  breakdown: string;
}
