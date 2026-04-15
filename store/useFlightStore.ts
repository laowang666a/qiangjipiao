"use client";

import { create } from "zustand";
import type { FlightDeal, FilterState, PriceAlert } from "@/types/flight";
import { DEFAULT_FILTERS } from "@/lib/filters";

interface FlightStore {
  // ── Data ──────────────────────────────────────────
  deals: FlightDeal[];
  setDeals: (deals: FlightDeal[]) => void;

  // ── Loading ───────────────────────────────────────
  isLoading: boolean;
  setIsLoading: (v: boolean) => void;

  // ── Search ────────────────────────────────────────
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // ── Filters ───────────────────────────────────────
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;

  // ── Detail Panel ──────────────────────────────────
  detailDeal: FlightDeal | null;
  setDetailDeal: (deal: FlightDeal | null) => void;

  // ── Favorites ─────────────────────────────────────
  favoriteIds: Set<string>;
  toggleFavorite: (id: string) => void;
  showFavoritesOnly: boolean;
  setShowFavoritesOnly: (v: boolean) => void;

  // ── Compare ───────────────────────────────────────
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  compareModalOpen: boolean;
  setCompareModalOpen: (v: boolean) => void;

  // ── Alerts ────────────────────────────────────────
  alerts: PriceAlert[];
  addAlert: (alert: PriceAlert) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;

  // ── Alert Panel ───────────────────────────────────
  alertPanelOpen: boolean;
  setAlertPanelOpen: (v: boolean) => void;
}

export const useFlightStore = create<FlightStore>((set) => ({
  deals: [],
  setDeals: (deals) => set({ deals }),

  isLoading: true,
  setIsLoading: (isLoading) => set({ isLoading }),

  searchQuery: "",
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  filters: DEFAULT_FILTERS,
  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),

  detailDeal: null,
  setDetailDeal: (detailDeal) => set({ detailDeal }),

  favoriteIds: new Set(),
  toggleFavorite: (id) =>
    set((state) => {
      const next = new Set(state.favoriteIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { favoriteIds: next };
    }),
  showFavoritesOnly: false,
  setShowFavoritesOnly: (showFavoritesOnly) => set({ showFavoritesOnly }),

  compareIds: [],
  toggleCompare: (id) =>
    set((state) => {
      const already = state.compareIds.includes(id);
      if (already) return { compareIds: state.compareIds.filter((i) => i !== id) };
      if (state.compareIds.length >= 3) return state; // 最多3条
      return { compareIds: [...state.compareIds, id] };
    }),
  clearCompare: () => set({ compareIds: [], compareModalOpen: false }),
  compareModalOpen: false,
  setCompareModalOpen: (compareModalOpen) => set({ compareModalOpen }),

  alerts: [],
  addAlert: (alert) =>
    set((state) => ({ alerts: [...state.alerts, alert] })),
  removeAlert: (id) =>
    set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) })),
  toggleAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, isActive: !a.isActive } : a
      ),
    })),

  alertPanelOpen: false,
  setAlertPanelOpen: (alertPanelOpen) => set({ alertPanelOpen }),
}));
