import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useBusinessStore = create(
  persist(
    (set) => ({
      profilesBySeller: {},
      saveProfile: (sellerId, profile) =>
        set((state) => ({
          profilesBySeller: {
            ...state.profilesBySeller,
            [sellerId]: profile,
          },
        })),
    }),
    { name: "ndinga-business-profiles" },
  ),
);
