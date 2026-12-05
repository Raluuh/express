import Header from "../../../shared/components/Header.jsx";
import usePrice from "../../../shared/hooks/usePrice.js";

const budgetRanges = [
  { label: (formatPrice) => `Under ${formatPrice(5000)}`, key: "under-5000" },
  {
    label: (formatPrice) => `${formatPrice(5000)} - ${formatPrice(20000)}`,
    key: "5000-20000",
  },
  { label: (formatPrice) => `Above ${formatPrice(20000)}`, key: "above-20000" },
];

export default function BudgetPage() {
  const { formatPrice } = usePrice();

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header title="Shop By Budget" subtitle="Choose a range to get started" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {budgetRanges.map((range) => (
          <div className="rounded-2xl bg-slate-900 p-5" key={range.key}>
            {range.label(formatPrice)}
          </div>
        ))}
      </div>
    </section>
  );
}
