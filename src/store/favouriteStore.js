import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useFavouriteStore = create(
  persist(
    (set) => ({
      favourites: [],
      toggleFavourite: (id) =>
        set((state) => ({
          favourites: state.favourites.includes(id)
            ? state.favourites.filter((favouriteId) => favouriteId !== id)
            : [...state.favourites, id],
        })),
    }),
    { name: "ndinga-favourites" },
  ),
);
