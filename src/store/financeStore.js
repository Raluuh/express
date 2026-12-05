import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useFinanceStore = create(
  persist(
    (set) => ({
      applications: [],
      addApplication: (application) =>
        set((state) => ({
          applications: [application, ...state.applications],
        })),
      deleteApplication: (id) =>
        set((state) => ({
          applications: state.applications.filter(
            (application) => application.id !== id,
          ),
        })),
    }),
    { name: "ndinga-finance" },
  ),
);
