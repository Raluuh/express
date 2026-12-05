import { create } from "zustand";
import { persist } from "zustand/middleware";

export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "TEST_DRIVE",
  "NEGOTIATION",
  "FINANCE_REVIEW",
  "WON",
  "LOST",
];

export const useLeadStore = create(
  persist(
    (set) => ({
      leads: [],
      addLead: (lead) =>
        set((state) => ({ leads: [lead, ...state.leads] })),
      updateLeadStatus: (id, status) =>
        set((state) => ({
          leads: state.leads.map((lead) =>
            lead.id === id ? { ...lead, status } : lead,
          ),
        })),
      deleteLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((lead) => lead.id !== id),
        })),
    }),
    { name: "ndinga-leads" },
  ),
);
