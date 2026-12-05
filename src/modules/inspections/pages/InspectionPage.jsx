import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import InspectionForm from "../components/InspectionForm.jsx";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import {
  INSPECTION_STATUSES,
  useInspectionStore,
} from "../../../store/inspectionStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";

function statusLabel(status) {
  return status.replaceAll("_", " ");
}

export default function InspectionPage() {
  const user = useAuthStore((state) => state.user);
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const updateVehicle = useVehicleStore((state) => state.updateVehicle);
  const allInspections = useInspectionStore((state) => state.inspections);
  const addInspection = useInspectionStore((state) => state.addInspection);
  const updateInspection = useInspectionStore(
    (state) => state.updateInspection,
  );
  const deleteInspection = useInspectionStore(
    (state) => state.deleteInspection,
  );
  const vehicles = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.sellerId === user.id),
    [allVehicles, user.id],
  );
  const inspections = useMemo(
    () =>
      allInspections.filter((inspection) => inspection.sellerId === user.id),
    [allInspections, user.id],
  );
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedVehicle = vehicles.find((item) => item.id === vehicleId);

  function saveInspection(data) {
    const vehicle = selectedVehicle;
    if (!vehicle) {
      setError("Select a vehicle from your inventory.");
      return;
    }
    const inspection = {
      id: crypto.randomUUID(),
      sellerId: user.id,
      vehicleId: vehicle.id,
      vehicleName: `${vehicle.brand} ${vehicle.model}`,
      inspectorId: user.id,
      inspectorName: user.ownerName || user.businessName || user.email,
      inspectionDate: Date.now(),
      ...data,
      criteria: data.scores,
    };

    addInspection(inspection);
    updateVehicle({
      ...vehicle,
      inspectionStatus: inspection.status,
      inspectionScore: inspection.score,
    });
    setMessage("Inspection report saved and linked to the vehicle.");
    setError("");
  }

  function changeStatus(inspection, nextStatus) {
    updateInspection(inspection.id, { status: nextStatus });
    setError("");
    const isLatestForVehicle =
      inspections.find((item) => item.vehicleId === inspection.vehicleId)?.id ===
      inspection.id;
    if (isLatestForVehicle) {
      const vehicle = allVehicles.find(
        (item) => item.id === inspection.vehicleId,
      );
      if (vehicle) {
        updateVehicle({
          ...vehicle,
          inspectionStatus: nextStatus,
          inspectionScore: inspection.score,
        });
      }
    }
  }

  function removeInspection(inspection) {
    deleteInspection(inspection.id);
    const previousInspection = inspections.find(
      (item) =>
        item.vehicleId === inspection.vehicleId &&
        item.id !== inspection.id,
    );
    const vehicle = allVehicles.find(
      (item) => item.id === inspection.vehicleId,
    );
    if (vehicle) {
      updateVehicle({
        ...vehicle,
        inspectionStatus: previousInspection?.status ?? "PENDING",
        inspectionScore: previousInspection?.score ?? 0,
      });
    }
  }

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header
        title="NDINGA Shield inspections"
        subtitle="Record vehicle condition, verification checks, and valuation"
      />
      <p className="mb-6 text-sm text-amber-300">
        Local demo reports reflect inspector-entered information and are not
        independent verification.
      </p>

      <div className="space-y-6">
        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Select vehicle</span>
          <select
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            onChange={(event) => setVehicleId(event.target.value)}
            required
            value={vehicleId}
          >
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.brand} {vehicle.model} · {vehicle.year}
              </option>
            ))}
          </select>
        </label>
        {selectedVehicle && (
          <InspectionForm
            key={selectedVehicle.id}
            onSave={saveInspection}
            vehicle={selectedVehicle}
          />
        )}
        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="text-sm text-green-400" role="status">
            {message}
          </p>
        )}
        {vehicles.length === 0 && (
          <p className="text-sm text-slate-400">
            Add a vehicle to inventory before creating an inspection.
          </p>
        )}
      </div>

      <div className="mt-10 overflow-x-auto rounded-2xl bg-slate-900">
        <table className="w-full min-w-[52rem] text-left">
          <thead>
            <tr className="border-b border-slate-700 text-sm text-slate-400">
              <th className="p-4 font-medium">Vehicle</th>
              <th className="p-4 font-medium">Inspector</th>
              <th className="p-4 font-medium">Score</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium">Report</th>
              <th className="p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {inspections.map((inspection) => (
              <tr
                className="border-b border-slate-800 last:border-0"
                key={inspection.id}
              >
                <td className="p-4">{inspection.vehicleName}</td>
                <td className="p-4 text-slate-300">
                  {inspection.inspectorName}
                </td>
                <td className="p-4">{inspection.score}/100</td>
                <td className="p-4">
                  <select
                    aria-label={`Inspection status for ${inspection.vehicleName}`}
                    className="rounded-lg bg-slate-950 px-3 py-2"
                    onChange={(event) =>
                      changeStatus(inspection, event.target.value)
                    }
                    value={inspection.status}
                  >
                    {INSPECTION_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {statusLabel(item)}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4 text-slate-300">
                  {new Date(inspection.inspectionDate).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <Link
                    className="text-blue-400 hover:text-blue-300"
                    to={`/inspection/${inspection.id}`}
                  >
                    Open report
                  </Link>
                </td>
                <td className="p-4">
                  <button
                    aria-label={`Delete inspection for ${inspection.vehicleName}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-950 hover:text-red-400"
                    onClick={() => removeInspection(inspection)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {inspections.length === 0 && (
              <tr>
                <td className="p-5 text-slate-400" colSpan={7}>
                  No inspections recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
