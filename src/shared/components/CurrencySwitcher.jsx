import { useCurrencyStore } from "../../store/currencyStore.js";
import ExchangeRateInfo from "./ExchangeRateInfo.jsx";

export default function CurrencySwitcher() {
  const currency = useCurrencyStore((state) => state.currency);
  const setCurrency = useCurrencyStore((state) => state.setCurrency);

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <label className="text-sm text-slate-400" htmlFor="display-currency">
          Currency
        </label>
        <select
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          id="display-currency"
          onChange={(event) => setCurrency(event.target.value)}
          value={currency}
        >
          <option value="USD">USD</option>
          <option value="TZS">TZS</option>
        </select>
      </div>
      <ExchangeRateInfo />
    </div>
  );
}
