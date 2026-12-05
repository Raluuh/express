import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import VehicleForm from "../components/VehicleForm.jsx";

export default function EditVehiclePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const vehicle = useVehicleStore((state) =>
    state.vehicles.find((item) => item.id === id),
  );

  if (!vehicle || !user || vehicle.sellerId !== user.id) {
    return <Navigate replace to="/inventory" />;
  }

  return (
    <section className="mx-auto min-h-screen max-w-3xl px-6 py-12">
      <Header
        title="Edit vehicle"
        subtitle={`${vehicle.brand} ${vehicle.model}`}
      />
      <VehicleForm
        key={vehicle.id}
        onCancel={() => navigate("/inventory")}
        onSaved={() => navigate("/inventory")}
        vehicle={vehicle}
      />
      <Link
        className="mt-5 inline-block text-sm text-slate-400 hover:text-white"
        to="/inventory"
      >
        Back to inventory
      </Link>
    </section>
  );
}
