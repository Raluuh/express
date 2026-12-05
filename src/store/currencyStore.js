import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DEFAULT_USD_TO_TZS_RATE = 2680;
const supportedCurrencies = ["USD", "TZS"];

function normalizeRates(rates) {
  const usdRate = Number(rates?.USD);
  const tzsRate = Number(rates?.TZS);
  if (
    !rates ||
    typeof rates !== "object" ||
    Array.isArray(rates) ||
    usdRate !== 1 ||
    !Number.isFinite(tzsRate) ||
    tzsRate <= 0
  ) {
    throw new RangeError("Exchange rates must include USD: 1 and a positive TZS rate.");
  }
  return { USD: 1, TZS: tzsRate };
}

function normalizeLastUpdated(value) {
  if (value === undefined || value === null) {
    return new Date().toISOString();
  }
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    throw new RangeError("Exchange-rate update timestamp is invalid.");
  }
  return new Date(timestamp).toISOString();
}

export const useCurrencyStore = create(
  persist(
    (set) => ({
      currency: "USD",
      rates: { USD: 1, TZS: DEFAULT_USD_TO_TZS_RATE },
      lastUpdated: null,
      rateRefreshError: null,
      setCurrency: (currency) => {
        if (!supportedCurrencies.includes(currency)) {
          throw new RangeError(`Unsupported currency: ${currency}`);
        }
        set({ currency });
      },
      setRates: (rates) =>
        set({
          rates: normalizeRates(rates),
          lastUpdated: normalizeLastUpdated(rates.lastUpdated),
          rateRefreshError: null,
        }),
      setRateRefreshError: (message) => set({ rateRefreshError: message }),
      updateRate: (rate) => {
        const numericRate = Number(rate);
        if (!Number.isFinite(numericRate) || numericRate <= 0) {
          throw new RangeError("Exchange rate must be a positive number.");
        }
        set({
          rates: { USD: 1, TZS: numericRate },
          lastUpdated: new Date().toISOString(),
          rateRefreshError: null,
        });
      },
    }),
    {
      name: "ndinga-currency",
      version: 2,
      migrate: (persistedState) => {
        const previousState =
          persistedState && typeof persistedState === "object"
            ? persistedState
            : {};
        const previousRate = Number(
          previousState.rates?.TZS ?? previousState.usdToTzsRate,
        );
        const rate =
          Number.isFinite(previousRate) && previousRate > 0
            ? previousRate
            : DEFAULT_USD_TO_TZS_RATE;
        const previousTimestamp =
          previousState.lastUpdated ?? previousState.rateUpdatedAt;
        const timestamp =
          typeof previousTimestamp === "number"
            ? Number.isFinite(previousTimestamp) &&
              Number.isFinite(new Date(previousTimestamp).getTime())
              ? new Date(previousTimestamp).toISOString()
              : null
            : typeof previousTimestamp === "string" &&
                Number.isFinite(Date.parse(previousTimestamp))
              ? previousTimestamp
              : null;

        return {
          ...previousState,
          currency: supportedCurrencies.includes(previousState.currency)
            ? previousState.currency
            : "USD",
          rates: { USD: 1, TZS: rate },
          lastUpdated: timestamp ?? null,
          rateRefreshError: null,
        };
      },
      partialize: (state) => ({
        currency: state.currency,
        rates: state.rates,
        lastUpdated: state.lastUpdated,
      }),
    },
  ),
);
