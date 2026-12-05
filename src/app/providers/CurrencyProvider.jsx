import { useEffect } from "react";
import {
  CurrencyRateError,
  getRates,
} from "../../shared/services/currencyService.js";
import { useCurrencyStore } from "../../store/currencyStore.js";

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

export default function CurrencyProvider({ children }) {
  const setRates = useCurrencyStore((state) => state.setRates);
  const setRateRefreshError = useCurrencyStore(
    (state) => state.setRateRefreshError,
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let refreshInProgress = false;

    async function refreshRates() {
      if (refreshInProgress || !active) {
        return;
      }

      refreshInProgress = true;
      try {
        const rates = await getRates({ signal: controller.signal });
        if (active) {
          setRates(rates);
        }
      } catch (error) {
        if (!active || error?.name === "AbortError") {
          return;
        }
        if (error instanceof CurrencyRateError) {
          setRateRefreshError(error.message);
          return;
        }
        throw error;
      } finally {
        refreshInProgress = false;
      }
    }

    void refreshRates();
    const intervalId = window.setInterval(
      refreshRates,
      REFRESH_INTERVAL_MS,
    );

    return () => {
      active = false;
      window.clearInterval(intervalId);
      controller.abort();
    };
  }, [setRateRefreshError, setRates]);

  return children;
}
