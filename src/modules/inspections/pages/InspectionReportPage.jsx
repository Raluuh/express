import { Link, useParams } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { inspectionCategories } from "../constants/inspectionCriteria.js";
import { useAuthStore } from "../../../store/authStore.js";
import { useInspectionStore } from "../../../store/inspectionStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";

const areaLabels = {
  exterior: "Body and exterior",
  engine: "Engine and transmission",
  brakes: "Brakes",
  tyres: "Tyres and suspension",
  electrical: "Electrical systems",
  interior: "Interior and safety",
  roadTest: "Road test",
  documents: "Service history and documents",
};

export default function InspectionReportPage() {
  const { formatPrice } = usePrice();
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);
  const inspection = useInspectionStore((state) =>
    state.inspections.find(
      (item) => item.id === id && item.sellerId === user?.id,
    ),
  );

  if (!inspection) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-bold">Inspection report not found</h1>
        <Link className="mt-4 inline-block text-blue-400" to="/inspections">
          Back to inspections
        </Link>
      </section>
    );
  }

  const scores = inspection.scores ?? inspection.criteria ?? {};
  const hasWeightedScores = Boolean(inspection.scores);

  return (
    <section className="mx-auto min-h-screen max-w-4xl px-6 py-12">
      <Header
        title="NDINGA Shield report"
        subtitle={`${inspection.vehicleName} · ${inspection.status.replaceAll("_", " ")}`}
      />
      <article className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-slate-400">NDINGA Score</p>
            <p className="text-2xl font-bold">{inspection.score}/100</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Assessment</p>
            <p className="text-2xl font-bold">
              {inspection.scoreOutOfEighty != null
                ? `${inspection.scoreOutOfEighty}/80`
                : "Weighted categories"}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Estimated valuation</p>
            <p className="text-2xl font-bold">
              {formatPrice(inspection.valuation)}
            </p>
          </div>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries(scores).map(([key, value]) => {
            const category = inspectionCategories.find(
              (item) => item.id === key,
            );
            return (
              <div
                className="flex justify-between gap-4 border-b border-slate-800 py-2"
                key={key}
              >
                <dt className="text-slate-300">
                  {category?.name ?? areaLabels[key] ?? key}
                </dt>
                <dd>
                  {value}/{hasWeightedScores ? 100 : 10}
                  {category && ` · weight ${category.weight}%`}
                </dd>
              </div>
            );
          })}
        </dl>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-slate-800 px-3 py-1">
            Ownership {inspection.ownershipVerified ? "verified" : "not verified"}
          </span>
          <span className="rounded-full bg-slate-800 px-3 py-1">
            Mileage {inspection.mileageVerified ? "verified" : "not verified"}
          </span>
        </div>
        <div>
          <h2 className="font-semibold">Inspector notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-slate-300">
            {inspection.report || "No notes provided."}
          </p>
        </div>
        <p className="text-sm text-slate-400">
          Inspected by {inspection.inspectorName} on{" "}
          {new Date(inspection.inspectionDate).toLocaleString()}
        </p>
        <Link
          className="inline-block text-blue-400 hover:text-blue-300"
          to={`/vehicles/${inspection.vehicleId}`}
        >
          View vehicle listing
        </Link>
      </article>
    </section>
  );
}
