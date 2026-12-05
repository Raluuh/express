import { create } from "zustand";
import { persist } from "zustand/middleware";
import { vehicles } from "../modules/vehicles/data/vehicles.js";

export const useVehicleStore = create(
  persist(
    (set) => ({
      vehicles,
      selectedVehicle: null,
      setVehicles: (nextVehicles) => set({ vehicles: nextVehicles }),
      setSelectedVehicle: (vehicle) => set({ selectedVehicle: vehicle }),
      addVehicle: (newVehicle) =>
        set((state) => ({ vehicles: [newVehicle, ...state.vehicles] })),
      updateVehicle: (updatedVehicle) =>
        set((state) => ({
          vehicles: state.vehicles.map((vehicle) =>
            vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle,
          ),
        })),
      incrementVehicleViews: (id) =>
        set((state) => ({
          vehicles: state.vehicles.map((vehicle) =>
            vehicle.id === id
              ? { ...vehicle, views: (Number(vehicle.views) || 0) + 1 }
              : vehicle,
          ),
        })),
      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id),
        })),
    }),
    {
      name: "ndinga-vehicles",
      version: 3,
      migrate: (persistedState, version) => {
        let migratedState = { ...persistedState };
        let savedVehicles = Array.isArray(migratedState.vehicles)
          ? migratedState.vehicles
          : vehicles;

        if (version < 1) {
          savedVehicles = savedVehicles.map((vehicle) => ({
            mileage: null,
            ...vehicle,
          }));
        }

        if (version < 2) {
          savedVehicles = savedVehicles.map((vehicle) => ({
            sellerId: "seller-1",
            sellerName: "Mlimani Motors",
            ...vehicle,
          }));
        }

        if (version < 3) {
          savedVehicles = savedVehicles.map((vehicle) => ({
            views: 0,
            listingStatus: "ACTIVE",
            inspectionStatus: "PENDING",
            inspectionScore: 0,
            ...vehicle,
          }));
        }

        migratedState = { ...migratedState, vehicles: savedVehicles };
        return migratedState;
      },
      partialize: (state) => ({ vehicles: state.vehicles }),
    },
  ),
);
