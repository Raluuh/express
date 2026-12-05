import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavouriteStore } from "../../../store/favouriteStore.js";
import { useLeadStore } from "../../../store/leadStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";

export default function VehicleCard({ vehicle }) {
  const { formatPrice } = usePrice();
  const isFavourite = useFavouriteStore((state) =>
    vehicle ? state.favourites.includes(vehicle.id) : false,
  );
  const toggleFavourite = useFavouriteStore(
    (state) => state.toggleFavourite,
  );
  const allLeads = useLeadStore((state) => state.leads);

  if (!vehicle) {
    return null;
  }

  const leadCount = allLeads.filter(
    (lead) => lead.vehicleId === vehicle.id,
  ).length;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <Link to={`/vehicles/${vehicle.id}`}>
        {vehicle.image ? (
          <img
            src={vehicle.image}
            alt={`${vehicle.year ?? ""} ${vehicle.brand} ${vehicle.model}`}
            className="h-64 w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            aria-label="No vehicle image available"
            className="flex h-64 items-center justify-center bg-slate-800 text-slate-400"
            role="img"
          >
            Image unavailable
          </div>
        )}
      </Link>
      <div className="flex items-start justify-between gap-4 p-5">
        <div>
          <h2 className="text-xl font-bold">
            {vehicle.brand} {vehicle.model}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {[vehicle.year, vehicle.location, vehicle.fuel]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="mt-4 text-lg font-semibold">
            {formatPrice(vehicle.price)}
          </p>
        </div>
        <button
          aria-label={isFavourite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={isFavourite}
          className="rounded-full p-2 text-slate-300 transition hover:bg-slate-800 hover:text-pink-400"
          onClick={() => toggleFavourite(vehicle.id)}
          type="button"
        >
          <Heart className={isFavourite ? "fill-pink-500 text-pink-500" : ""} />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
        {vehicle.listingStatus === "SOLD" && (
          <span className="rounded-lg bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-200">
            Sold
          </span>
        )}
        {vehicle.inspectionStatus === "APPROVED" && (
          <span className="rounded-lg bg-green-700 px-3 py-1 text-xs font-semibold text-white">
            Shield Verified
          </span>
        )}
        {Number(vehicle.inspectionScore) > 0 && (
          <span className="rounded-lg bg-blue-700 px-3 py-1 text-xs font-semibold text-white">
            NDINGA Score {vehicle.inspectionScore}/100
          </span>
        )}
        <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300">
          {leadCount} {leadCount === 1 ? "lead" : "leads"}
        </span>
      </div>
      <div className="px-5 pb-5">
        <Link
          className="inline-block rounded-xl bg-blue-600 px-4 py-2 font-semibold transition hover:bg-blue-500"
          to={`/vehicles/${vehicle.id}`}
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
