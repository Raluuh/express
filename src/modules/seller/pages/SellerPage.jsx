import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import VehicleForm from "../components/VehicleForm.jsx";
import usePrice from "../../../shared/hooks/usePrice.js";

export default function SellerPage() {
  const { formatPrice } = usePrice();
  const user = useAuthStore((state) => state.user);
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const vehicles = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.sellerId === user?.id),
    [allVehicles, user?.id],
  );
  const deleteVehicle = useVehicleStore((state) => state.deleteVehicle);

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header
        title="Seller Portal"
        subtitle="Post and manage vehicles"
      />
      <Link
        className="mb-6 inline-flex rounded-xl border border-slate-700 px-4 py-3 font-semibold transition hover:bg-slate-900"
        to="/inventory"
      >
        Open inventory dashboard
      </Link>
      <VehicleForm />
      <section aria-labelledby="seller-inventory" className="mt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold" id="seller-inventory">
            Vehicle inventory
          </h2>
          <p className="text-sm text-slate-400">
            {vehicles.length} {vehicles.length === 1 ? "vehicle" : "vehicles"}
          </p>
        </div>
        {vehicles.length ? (
          <ul className="space-y-3">
            {vehicles.map((vehicle) => (
              <li
                className="flex items-center justify-between gap-4 rounded-2xl bg-slate-900 p-4"
                key={vehicle.id}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {vehicle.brand} {vehicle.model}
                  </p>
                  <p className="text-sm text-slate-400">
                    {formatPrice(vehicle.price)}
                    {vehicle.location ? ` · ${vehicle.location}` : ""}
                  </p>
                </div>
                <button
                  aria-label={`Delete ${vehicle.brand} ${vehicle.model}`}
                  className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-950 hover:text-red-400"
                  onClick={() => deleteVehicle(vehicle.id)}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={20} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-400">No vehicles are listed yet.</p>
        )}
      </section>
    </section>
  );
}
