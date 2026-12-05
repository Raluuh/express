import Header from "../../../shared/components/Header.jsx";
import usePrice from "../../../shared/hooks/usePrice.js";
import { mechanics } from "../data/mechanics.js";

export default function MechanicsPage() {
  const { formatPrice } = usePrice();

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header title="NDINGA Care" subtitle="Trusted mechanics near you" />
      <div className="space-y-4">
        {mechanics.map((mechanic) => (
          <article
            className="rounded-2xl bg-slate-900 p-5"
            key={mechanic.id}
          >
            <h2 className="text-xl font-bold">{mechanic.name}</h2>
            <p className="mt-1 text-slate-300">{mechanic.speciality}</p>
            <p className="mt-3 text-sm text-slate-400">
              {formatPrice(mechanic.rate)}/hr · {mechanic.location}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
