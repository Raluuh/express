import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TestDriveForm from "../../testdrive/components/TestDriveForm.jsx";
import Header from "../../../shared/components/Header.jsx";
import usePrice from "../../../shared/hooks/usePrice.js";
import { useLeadStore } from "../../../store/leadStore.js";
import { useTestDriveStore } from "../../../store/testDriveStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const addLead = useLeadStore((state) => state.addLead);
  const addBooking = useTestDriveStore((state) => state.addBooking);
  const incrementVehicleViews = useVehicleStore(
    (state) => state.incrementVehicleViews,
  );
  const { formatPrice } = usePrice();
  const viewedId = useRef("");
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestStatus, setRequestStatus] = useState("");
  const vehicle = useVehicleStore((state) =>
    state.vehicles.find((item) => item.id === id),
  );

  useEffect(() => {
    if (vehicle && viewedId.current !== id) {
      viewedId.current = id;
      incrementVehicleViews(id);
    }
  }, [id, incrementVehicleViews, vehicle]);

  if (!vehicle) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="text-3xl font-bold">Vehicle not found</h1>
        <Link className="mt-4 inline-block text-blue-400" to="/vehicles">
          Back to vehicles
        </Link>
      </section>
    );
  }

  function submitTestDriveRequest(request) {
    const leadId = crypto.randomUUID();
    const bookingId = crypto.randomUUID();
    addLead({
      id: leadId,
      sellerId: vehicle.sellerId,
      sellerName: vehicle.sellerName,
      vehicleId: vehicle.id,
      vehicleName: `${vehicle.brand} ${vehicle.model}`,
      vehicleBrand: vehicle.brand,
      vehicleModel: vehicle.model,
      vehiclePrice: Number(vehicle.price),
      vehicleYear: vehicle.year,
      vehicleImage: vehicle.image,
      customerName: request.customerName,
      phone: request.phone,
      message: request.message || "Buyer requested a test drive.",
      source: "Test-drive request",
      status: "TEST_DRIVE",
      testDriveRequestedAt: request.requestedAt,
      createdAt: Date.now(),
    });
    addBooking({
      id: bookingId,
      leadId,
      sellerId: vehicle.sellerId,
      vehicleId: vehicle.id,
      vehicleName: `${vehicle.brand} ${vehicle.model}`,
      customerName: request.customerName,
      phone: request.phone,
      requestedAt: request.requestedAt,
      status: "PENDING",
      createdAt: Date.now(),
    });
    setRequestOpen(false);
    setRequestStatus(
      "Test-drive request saved locally. No seller notification is sent, and the appointment is not confirmed.",
    );
  }

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      {vehicle.image ? (
        <img
          className="h-[400px] w-full rounded-3xl object-cover"
          src={vehicle.image}
          alt={`${vehicle.year ?? ""} ${vehicle.brand} ${vehicle.model}`}
        />
      ) : (
        <div
          aria-label="No vehicle image available"
          className="flex h-[400px] items-center justify-center rounded-3xl bg-slate-900 text-slate-400"
          role="img"
        >
          Image unavailable
        </div>
      )}
      <div className="mt-6">
        <Header
          title={`${vehicle.brand} ${vehicle.model}`}
          subtitle={vehicle.location}
        />
        <p className="mt-3 text-2xl font-bold text-green-400">
          {formatPrice(vehicle.price)}
        </p>
        <dl className="mt-5 space-y-2 text-slate-300">
          <div>
            <dt className="inline text-slate-500">Location: </dt>
            <dd className="inline">{vehicle.location}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Fuel: </dt>
            <dd className="inline">{vehicle.fuel}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Year: </dt>
            <dd className="inline">{vehicle.year}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Mileage: </dt>
            <dd className="inline">
              {vehicle.mileage == null
                ? "Not provided"
                : `${Number(vehicle.mileage).toLocaleString()} km`}
            </dd>
          </div>
        </dl>
        <p className="mt-6 text-sm text-slate-400">
          Listed by {vehicle.sellerName || "NDINGA seller"}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {vehicle.listingStatus === "SOLD" && (
            <span className="rounded-lg bg-slate-700 px-3 py-1 text-sm font-semibold">
              Sold
            </span>
          )}
          {vehicle.inspectionStatus === "APPROVED" && (
            <span className="rounded-lg bg-green-700 px-3 py-1 text-sm font-semibold">
              NDINGA Shield Verified
            </span>
          )}
          {Number(vehicle.inspectionScore) > 0 && (
            <span className="rounded-lg bg-blue-700 px-3 py-1 text-sm font-semibold">
              NDINGA Score {vehicle.inspectionScore}/100
            </span>
          )}
        </div>
        <button
          className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={vehicle.listingStatus === "SOLD"}
          onClick={() => {
            setRequestOpen((open) => !open);
            setRequestStatus("");
          }}
          type="button"
        >
          {vehicle.listingStatus === "SOLD"
            ? "Vehicle sold"
            : "Request Test Drive"}
        </button>
        {vehicle.listingStatus !== "SOLD" && (
          <Link
            className="ml-3 inline-block rounded-xl border border-slate-600 px-5 py-3 font-semibold hover:bg-slate-900"
            to={`/finance?vehicleId=${encodeURIComponent(vehicle.id)}`}
          >
            Estimate financing
          </Link>
        )}
        {requestOpen && (
          <TestDriveForm onSave={submitTestDriveRequest} />
        )}
        {requestStatus && (
          <p className="mt-3 text-sm text-green-400" role="status">
            {requestStatus}
          </p>
        )}
      </div>
    </section>
  );
}
