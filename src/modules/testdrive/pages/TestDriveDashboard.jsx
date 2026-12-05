import { useMemo } from "react";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import {
  TEST_DRIVE_STATUSES,
  useTestDriveStore,
} from "../../../store/testDriveStore.js";

const statusLabels = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default function TestDriveDashboard() {
  const user = useAuthStore((state) => state.user);
  const allBookings = useTestDriveStore((state) => state.bookings);
  const updateBookingStatus = useTestDriveStore(
    (state) => state.updateBookingStatus,
  );
  const bookings = useMemo(
    () => allBookings.filter((booking) => booking.sellerId === user.id),
    [allBookings, user.id],
  );

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header
        title="Test-drive requests"
        subtitle="Review buyer requests and update appointment status"
      />
      {bookings.length === 0 ? (
        <p className="rounded-2xl bg-slate-900 p-6 text-slate-400">
          No test-drive requests yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-slate-900">
          <table className="w-full min-w-[48rem] text-left">
            <thead>
              <tr className="border-b border-slate-700 text-sm text-slate-400">
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Phone</th>
                <th className="p-4 font-medium">Vehicle</th>
                <th className="p-4 font-medium">Requested date</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr
                  className="border-b border-slate-800 last:border-0"
                  key={booking.id}
                >
                  <td className="p-4">{booking.customerName}</td>
                  <td className="p-4">{booking.phone}</td>
                  <td className="p-4">{booking.vehicleName}</td>
                  <td className="p-4">
                    {new Date(booking.requestedAt).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <label className="sr-only" htmlFor={`status-${booking.id}`}>
                      Status for {booking.customerName}
                    </label>
                    <select
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                      id={`status-${booking.id}`}
                      onChange={(event) =>
                        updateBookingStatus(booking.id, event.target.value)
                      }
                      value={booking.status}
                    >
                      {TEST_DRIVE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-sm text-slate-500">
        Requests are stored locally in this browser; status changes are not
        shared with buyers or other devices.
      </p>
    </section>
  );
}
