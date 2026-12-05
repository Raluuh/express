import { Link } from "react-router-dom";

export default function DiscoverPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <p className="font-semibold uppercase tracking-[0.3em] text-blue-400">
        Drive. Trade. Repair. Trust.
      </p>
      <h1 className="mt-4 text-6xl font-black tracking-tight sm:text-8xl">
        NDINGA
      </h1>
      <p className="mt-5 max-w-xl text-lg text-slate-400">
        Find your next vehicle and trusted automotive services in East Africa.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
          to="/vehicles"
        >
          Browse Vehicles
        </Link>
        <Link
          className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold transition hover:bg-emerald-600"
          to="/mechanics"
        >
          Find Mechanics
        </Link>
      </div>
    </section>
  );
}
