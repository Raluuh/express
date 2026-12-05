import { useCurrencyStore } from "../../store/currencyStore.js";

export default function ExchangeRateInfo() {
  const rate = useCurrencyStore((state) => state.rates.TZS);
  const lastUpdated = useCurrencyStore((state) => state.lastUpdated);
  const refreshError = useCurrencyStore((state) => state.rateRefreshError);
  const rateLabel = `1 USD = ${rate.toLocaleString()} TZS`;

  if (refreshError) {
    const source = lastUpdated ? "last saved" : "demo";
    return (
      <p className="max-w-72 text-right text-[10px] text-amber-400" role="status">
        Rate refresh unavailable: {refreshError} · Using the {source} rate.
      </p>
    );
  }

  if (!lastUpdated) {
    return (
      <p className="text-[10px] text-slate-500">
        Demo rate: {rateLabel} (not live · informational only)
      </p>
    );
  }

  return (
    <p className="text-[10px] text-slate-500">
      {rateLabel} · Updated {new Date(lastUpdated).toLocaleString()} ·
      informational only
    </p>
  );
}
