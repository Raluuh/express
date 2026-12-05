import { create } from "zustand";
import { persist } from "zustand/middleware";

export const demoSeller = {
  id: "seller-1",
  type: "seller",
  role: "ADMIN",
  businessName: "Mlimani Motors",
  ownerName: "Mathew Lucumay",
  email: "info@mlimanimotors.com",
  phone: "+255700000000",
  city: "Dar es Salaam",
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accounts: [demoSeller],
      login: (email) => {
        const account = get().accounts.find(
          (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (!account) {
          return false;
        }

        set({ user: account });
        return true;
      },
      register: (newUser) => {
        const exists = get().accounts.some(
          (item) => item.email.toLowerCase() === newUser.email.toLowerCase(),
        );
        if (exists) {
          return false;
        }

        set((state) => ({
          accounts: [...state.accounts, newUser],
          user: newUser,
        }));
        return true;
      },
      logout: () => set({ user: null }),
    }),
    {
      name: "ndinga-auth",
      version: 1,
      migrate: (persistedState, version) => {
        if (version < 1) {
          const accounts = (persistedState.accounts ?? [demoSeller]).map(
            (account) => ({
              ...account,
              role: account.role ?? "ADMIN",
            }),
          );
          const user = persistedState.user
            ? { ...persistedState.user, role: persistedState.user.role ?? "ADMIN" }
            : null;

          return { ...persistedState, accounts, user };
        }

        return persistedState;
      },
      partialize: ({ user, accounts }) => ({ user, accounts }),
    },
  ),
);
