import VehicleCard from "../../vehicles/components/VehicleCard.jsx";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import { useFavouriteStore } from "../../../store/favouriteStore.js";

export default function FavouritesPage() {
  const vehicles = useVehicleStore((state) => state.vehicles);
  const favourites = useFavouriteStore((state) => state.favourites);
  const savedVehicles = vehicles.filter((vehicle) =>
    favourites.includes(vehicle.id),
  );

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <h1 className="mb-8 text-4xl font-bold">Favorites</h1>
      {savedVehicles.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      ) : (
        <p className="text-slate-400">Vehicles you save will appear here.</p>
      )}
    </section>
  );
}
