import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import Header from "../../../shared/components/Header.jsx";
import SearchBar from "../../../shared/components/SearchBar.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useInspectionStore } from "../../../store/inspectionStore.js";
import { useLeadStore } from "../../../store/leadStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import { hasPermission } from "../../../utils/permissions.js";
import usePrice from "../../../shared/hooks/usePrice.js";

export default function InventoryPage() {
  const user = useAuthStore((state) => state.user);
  const { currency, tzsRate, formatPrice } = usePrice();
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const deleteVehicle = useVehicleStore((state) => state.deleteVehicle);
  const allLeads = useLeadStore((state) => state.leads);
  const allInspections = useInspectionStore((state) => state.inspections);
  const [search, setSearch] = useState("");
  const [fuel, setFuel] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const vehicles = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.sellerId === user?.id),
    [allVehicles, user.id],
  );
  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();
    const displayedLimit = Number(maxPrice);
    const priceLimit =
      maxPrice.trim() && Number.isFinite(displayedLimit)
        ? currency === "TZS"
          ? displayedLimit / tzsRate
          : displayedLimit
        : Number.POSITIVE_INFINITY;

    return vehicles.filter((vehicle) => {
      const searchableText =
        `${vehicle.brand} ${vehicle.model} ${vehicle.location ?? ""}`.toLowerCase();
      return (
        searchableText.includes(query) &&
        (fuel === "All" || vehicle.fuel === fuel) &&
        Number(vehicle.price) <= priceLimit
      );
    });
  }, [currency, fuel, maxPrice, search, tzsRate, vehicles]);
  const totalValue = vehicles.reduce(
    (sum, vehicle) => sum + Number(vehicle.price || 0),
    0,
  );
  const leadsByVehicle = useMemo(
    () =>
      allLeads.reduce((counts, lead) => {
        if (lead.sellerId === user.id) {
          counts[lead.vehicleId] = (counts[lead.vehicleId] ?? 0) + 1;
        }
        return counts;
      }, {}),
    [allLeads, user.id],
  );
  const latestInspectionByVehicle = useMemo(() => {
    const latest = {};
    for (const inspection of allInspections) {
      if (
        inspection.sellerId === user.id &&
        (!latest[inspection.vehicleId] ||
          inspection.inspectionDate >
            latest[inspection.vehicleId].inspectionDate)
      ) {
        latest[inspection.vehicleId] = inspection;
      }
    }
    return latest;
  }, [allInspections, user.id]);

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <Header title="My Inventory" subtitle="Manage your vehicle listings" />
        <Link
          className="mb-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500"
          to="/seller"
        >
          <PlusCircle aria-hidden="true" size={20} />
          Post a vehicle
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4">
        <article className="rounded-2xl bg-slate-900 p-5">
          <h2 className="text-sm text-slate-400">Inventory</h2>
          <p className="mt-2 text-3xl font-black">{vehicles.length}</p>
        </article>
        <article className="rounded-2xl bg-slate-900 p-5">
          <h2 className="text-sm text-slate-400">Listed value</h2>
          <p className="mt-2 text-3xl font-black">
            {formatPrice(totalValue)}
          </p>
        </article>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <SearchBar
          onChange={(event) => setSearch(event.target.value)}
          value={search}
        />
        <label className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-400">
          <span>Fuel</span>
          <select
            aria-label="Filter inventory by fuel"
            className="bg-transparent text-white outline-none"
            onChange={(event) => setFuel(event.target.value)}
            value={fuel}
          >
            {["All", "Petrol", "Diesel", "Hybrid", "Electric", "Other"].map(
              (option) => (
                <option className="bg-slate-900" key={option} value={option}>
                  {option}
                </option>
              ),
            )}
          </select>
        </label>
        <label className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-400">
          <span>Max price ({currency})</span>
          <input
            aria-label={`Maximum listing price in ${currency}`}
            className="w-28 bg-transparent text-white outline-none"
            min="0"
            onChange={(event) => setMaxPrice(event.target.value)}
            type="number"
            value={maxPrice}
          />
        </label>
      </div>

      {filteredVehicles.length ? (
        <div className="overflow-x-auto rounded-2xl bg-slate-900">
          <table className="w-full min-w-[64rem] text-left">
            <thead>
              <tr className="border-b border-slate-700 text-sm text-slate-400">
                <th className="p-4 font-medium">Vehicle</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Views</th>
                <th className="p-4 font-medium">Leads</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Inspection</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((vehicle) => {
                const inspection = latestInspectionByVehicle[vehicle.id];
                return (
                  <tr
                    className="border-b border-slate-800 last:border-0"
                    key={vehicle.id}
                  >
                    <td className="p-4">
                      <Link
                        className="font-semibold text-blue-400 hover:text-blue-300"
                        to={`/vehicles/${vehicle.id}`}
                      >
                        {vehicle.brand} {vehicle.model}
                      </Link>
                      <p className="text-sm text-slate-400">
                        {[vehicle.year, vehicle.location, vehicle.fuel]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </td>
                    <td className="p-4">
                      {formatPrice(vehicle.price)}
                    </td>
                    <td className="p-4">
                      {Number(vehicle.views) || 0} views
                    </td>
                    <td className="p-4">
                      {leadsByVehicle[vehicle.id] ?? 0} leads
                    </td>
                    <td className="p-4">
                      <span
                        className={
                          vehicle.listingStatus === "SOLD"
                            ? "rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-200"
                            : "rounded-full bg-green-950 px-3 py-1 text-xs text-green-300"
                        }
                      >
                        {vehicle.listingStatus ?? "ACTIVE"}
                      </span>
                    </td>
                    <td className="p-4">
                      {inspection ? (
                        hasPermission(user, "inspection") ? (
                          <Link
                            className="text-blue-400 hover:text-blue-300"
                            to={`/inspection/${inspection.id}`}
                          >
                            {inspection.status} · {inspection.score}/100
                          </Link>
                        ) : (
                          <span>
                            {inspection.status} · {inspection.score}/100
                          </span>
                        )
                      ) : (
                        hasPermission(user, "inspection") ? (
                          <Link
                            className="text-slate-400 hover:text-blue-300"
                            to="/inspections"
                          >
                            Not inspected
                          </Link>
                        ) : (
                          <span className="text-slate-400">Not inspected</span>
                        )
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link
                          aria-label={`Edit ${vehicle.brand} ${vehicle.model}`}
                          className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                          to={`/edit-vehicle/${vehicle.id}`}
                        >
                          <Pencil aria-hidden="true" size={20} />
                        </Link>
                        <button
                          aria-label={`Delete ${vehicle.brand} ${vehicle.model}`}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-950 hover:text-red-400"
                          onClick={() => deleteVehicle(vehicle.id)}
                          type="button"
                        >
                          <Trash2 aria-hidden="true" size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-2xl bg-slate-900 p-6 text-slate-400">
          {vehicles.length
            ? "No inventory listings match these filters."
            : "No vehicles listed yet. Post a vehicle to start your inventory."}
        </p>
      )}
    </section>
  );
}
