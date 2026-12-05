import { useCallback } from "react";
import { useCurrencyStore } from "../../store/currencyStore.js";

export default function usePrice() {
  const currency = useCurrencyStore((state) => state.currency);
  const tzsRate = useCurrencyStore((state) => state.rates.TZS);

  const formatPrice = useCallback(
    (usdAmount) => {
      const amount = Number(usdAmount);
      if (!Number.isFinite(amount)) {
        return "—";
      }

      if (currency === "TZS") {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "TZS",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(amount * tzsRate);
      }

      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(amount);
    },
    [currency, tzsRate],
  );

  return { currency, tzsRate, formatPrice };
}
