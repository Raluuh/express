import { create } from "zustand";
import { persist } from "zustand/middleware";

export const TEST_DRIVE_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export const useTestDriveStore = create(
  persist(
    (set) => ({
      bookings: [],
      addBooking: (booking) =>
        set((state) => ({ bookings: [booking, ...state.bookings] })),
      updateBookingStatus: (id, status) => {
        if (!TEST_DRIVE_STATUSES.includes(status)) {
          throw new RangeError(`Unsupported test-drive status: ${status}`);
        }
        set((state) => {
          if (!state.bookings.some((booking) => booking.id === id)) {
            throw new Error(`Test-drive booking not found: ${id}`);
          }
          return {
            bookings: state.bookings.map((booking) =>
              booking.id === id ? { ...booking, status } : booking,
            ),
          };
        });
      },
    }),
    { name: "ndinga-testdrives" },
  ),
);
