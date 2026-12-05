import { create } from "zustand";
import { persist } from "zustand/middleware";

export const STAFF_ROLES = [
  "ADMIN",
  "MANAGER",
  "SALES",
  "INSPECTOR",
  "MECHANIC",
];

export const useStaffStore = create(
  persist(
    (set) => ({
      staffBySeller: {},
      addStaff: (sellerId, member) =>
        set((state) => ({
          staffBySeller: {
            ...state.staffBySeller,
            [sellerId]: [...(state.staffBySeller[sellerId] ?? []), member],
          },
        })),
      updateStaffRole: (sellerId, id, role) =>
        set((state) => ({
          staffBySeller: {
            ...state.staffBySeller,
            [sellerId]: (state.staffBySeller[sellerId] ?? []).map((member) =>
              member.id === id ? { ...member, role } : member,
            ),
          },
        })),
      removeStaff: (sellerId, id) =>
        set((state) => ({
          staffBySeller: {
            ...state.staffBySeller,
            [sellerId]: (state.staffBySeller[sellerId] ?? []).filter(
              (member) => member.id !== id,
            ),
          },
        })),
    }),
    { name: "ndinga-staff" },
  ),
);
