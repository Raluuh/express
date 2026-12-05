import { useMemo, useState } from "react";
import { inspectionCategories } from "../constants/inspectionCriteria.js";
import calculateInspectionScore from "../utils/calculateInspectionScore.js";
import { INSPECTION_STATUSES } from "../../../store/inspectionStore.js";

const initialScores = Object.fromEntries(
  inspectionCategories.map(({ id }) => [id, 0]),
);

export default function InspectionForm({ vehicle, onSave }) {
  const [scores, setScores] = useState(initialScores);
  const [status, setStatus] = useState("IN_PROGRESS");
  const [valuation, setValuation] = useState("");
  const [notes, setNotes] = useState("");
  const [ownershipVerified, setOwnershipVerified] = useState(false);
  const [mileageVerified, setMileageVerified] = useState(false);
  const assessedScores = useMemo(
    () => ({
      ...scores,
      ownership: ownershipVerified ? 100 : 0,
      mileage: mileageVerified ? 100 : 0,
    }),
    [mileageVerified, ownershipVerified, scores],
  );
  const score = useMemo(
    () => calculateInspectionScore(assessedScores),
    [assessedScores],
  );

  function updateScore(id, value) {
    setScores((current) => ({ ...current, [id]: Number(value) }));
  }

  function submit(event) {
    event.preventDefault();
    onSave({
      score,
      scores: assessedScores,
      status,
      valuation: Number(valuation),
      ownershipVerified,
      mileageVerified,
      report: notes.trim(),
    });
    setScores({ ...initialScores });
    setStatus("IN_PROGRESS");
    setValuation("");
    setNotes("");
    setOwnershipVerified(false);
    setMileageVerified(false);
  }

  return (
    <form
      className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6"
      onSubmit={submit}
    >
      <div>
        <h2 className="text-xl font-bold">Inspect {vehicle.brand} {vehicle.model}</h2>
        <p className="mt-1 text-sm text-slate-400">
          Rate each category from 0 to 100. Category weights determine the
          combined NDINGA score.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {inspectionCategories.map((category) => {
          if (category.id === "ownership" || category.id === "mileage") {
            const verified =
              category.id === "ownership"
                ? ownershipVerified
                : mileageVerified;
            const setVerified =
              category.id === "ownership"
                ? setOwnershipVerified
                : setMileageVerified;
            return (
              <label
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 p-4"
                key={category.id}
              >
                <span>
                  <span className="block font-medium">{category.name}</span>
                  <span className="text-sm text-slate-400">
                    Weight {category.weight}%
                  </span>
                </span>
                <span className="flex items-center gap-2 text-sm">
                  <input
                    aria-label={`${category.name} verified`}
                    checked={verified}
                    onChange={(event) => setVerified(event.target.checked)}
                    type="checkbox"
                  />
                  {verified ? "Verified" : "Not verified"}
                </span>
              </label>
            );
          }

          return (
            <label
              className="space-y-3 rounded-xl border border-slate-800 p-4"
              key={category.id}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-medium">{category.name}</span>
                <span className="text-sm text-slate-400">
                  Weight {category.weight}%
                </span>
              </span>
              <input
                aria-label={`${category.name} score`}
                className="w-full accent-blue-500"
                max="100"
                min="0"
                onChange={(event) =>
                  updateScore(category.id, event.target.value)
                }
                type="range"
                value={scores[category.id]}
              />
              <span className="block text-right text-sm text-slate-300">
                {scores[category.id]}/100
              </span>
            </label>
          );
        })}
      </div>

      <p aria-live="polite" className="text-2xl font-black text-blue-300">
        NDINGA Score: {score}/100
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="block text-sm text-slate-300">Valuation (USD)</span>
          <input
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            min="0"
            onChange={(event) => setValuation(event.target.value)}
            required
            step="0.01"
            type="number"
            value={valuation}
          />
        </label>
        <label className="space-y-2">
          <span className="block text-sm text-slate-300">Inspection status</span>
          <select
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            onChange={(event) => setStatus(event.target.value)}
            value={status}
          >
            {INSPECTION_STATUSES.filter((item) => item !== "PENDING").map(
              (item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      <label className="block space-y-2">
        <span className="text-sm text-slate-300">Inspector notes</span>
        <textarea
          className="min-h-28 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
          onChange={(event) => setNotes(event.target.value)}
          value={notes}
        />
      </label>
      <button
        className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
        type="submit"
      >
        Save inspection
      </button>
    </form>
  );
}
