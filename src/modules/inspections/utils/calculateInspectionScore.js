import { inspectionCategories } from "../constants/inspectionCriteria.js";

export default function calculateInspectionScore(scores) {
  return Math.round(
    inspectionCategories.reduce((total, category) => {
      const score = Number(scores?.[category.id]);
      if (!Number.isFinite(score) || score < 0 || score > 100) {
        throw new RangeError(
          `Score for ${category.id} must be a number from 0 to 100.`,
        );
      }

      return total + (score * category.weight) / 100;
    }, 0),
  );
}
