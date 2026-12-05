import { create } from "zustand";
import { persist } from "zustand/middleware";

export const INSPECTION_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "APPROVED",
  "REJECTED",
];

export const useInspectionStore = create(
  persist(
    (set) => ({
      inspections: [],
      addInspection: (inspection) =>
        set((state) => ({
          inspections: [inspection, ...state.inspections],
        })),
      updateInspection: (id, data) =>
        set((state) => ({
          inspections: state.inspections.map((inspection) =>
            inspection.id === id ? { ...inspection, ...data } : inspection,
          ),
        })),
      deleteInspection: (id) =>
        set((state) => ({
          inspections: state.inspections.filter(
            (inspection) => inspection.id !== id,
          ),
        })),
    }),
    { name: "ndinga-inspections" },
  ),
);
