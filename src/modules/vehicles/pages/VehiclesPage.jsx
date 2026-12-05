import { useMemo, useState } from "react";
import VehicleCard from "../components/VehicleCard.jsx";
import Header from "../../../shared/components/Header.jsx";
import SearchBar from "../../../shared/components/SearchBar.jsx";
import { useVehicleStore } from "../../../store/vehicleStore.js";

export default function VehiclesPage() {
  const vehicles = useVehicleStore((state) => state.vehicles);
  const [query, setQuery] = useState("");
  const filteredVehicles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return vehicles;
    }

    return vehicles.filter((vehicle) =>
      `${vehicle.brand} ${vehicle.model} ${vehicle.location} ${vehicle.fuel}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query, vehicles]);

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header title="NDINGA Vehicles" subtitle="Find your next vehicle" />
      <div className="mb-8">
        <SearchBar
          onChange={(event) => setQuery(event.target.value)}
          value={query}
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredVehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
      {filteredVehicles.length === 0 && (
        <p className="mt-8 text-slate-400">No vehicles match your search.</p>
      )}
    </section>
  );
}
