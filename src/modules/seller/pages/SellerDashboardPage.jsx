import { useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useBusinessStore } from "../../../store/businessStore.js";
import { useInspectionStore } from "../../../store/inspectionStore.js";
import { useLeadStore } from "../../../store/leadStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import { hasPermission } from "../../../utils/permissions.js";
import { useTestDriveStore } from "../../../store/testDriveStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";

export default function SellerDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const allLeads = useLeadStore((state) => state.leads);
  const leads = useMemo(
    () => allLeads.filter((lead) => lead.sellerId === user.id),
    [allLeads, user.id],
  );
  const businessName = useBusinessStore(
    (state) => state.profilesBySeller[user.id]?.businessName,
  );
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const allInspections = useInspectionStore((state) => state.inspections);
  const allBookings = useTestDriveStore((state) => state.bookings);
  const { formatPrice } = usePrice();
  const inventory = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.sellerId === user.id),
    [allVehicles, user.id],
  );
  const totalValue = inventory.reduce(
    (sum, vehicle) => sum + Number(vehicle.price || 0),
    0,
  );
  const totalViews = inventory.reduce(
    (sum, vehicle) => sum + (Number(vehicle.views) || 0),
    0,
  );
  const inspectionCount = useMemo(
    () => allInspections.filter((inspection) => inspection.sellerId === user.id).length,
    [allInspections, user.id],
  );
  const testDriveCount = useMemo(
    () => allBookings.filter((booking) => booking.sellerId === user.id).length,
    [allBookings, user.id],
  );
  const metrics = [
    { label: "Vehicles", value: inventory.length },
    { label: "Leads", value: leads.length },
    { label: "Views", value: totalViews },
    { label: "Inspections", value: inspectionCount },
    { label: "Listed value", value: formatPrice(totalValue) },
    { label: "Test drives", value: testDriveCount },
  ];

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header
        title={`Welcome, ${businessName || user.businessName}`}
        subtitle="Listings, views, buyer inquiries, and inspections at a glance"
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {metrics.map(({ label, value }) => (
          <article className="rounded-2xl bg-slate-900 p-5" key={label}>
            <h2 className="text-sm text-slate-400">{label}</h2>
            <p className="mt-2 text-3xl font-black">{value}</p>
          </article>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          to="/inventory"
        >
          Manage inventory
        </Link>
        <Link
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
          to="/seller"
        >
          Post a vehicle
        </Link>
        <Link
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
          to="/business"
        >
          Business profile
        </Link>
        <Link
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
          to="/crm"
        >
          Open lead CRM
        </Link>
        <Link
          className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
          to="/staff"
        >
          Manage staff
        </Link>
        {hasPermission(user, "inspection") && (
          <Link
            className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
            to="/inspections"
          >
            NDINGA Shield
          </Link>
        )}
        {hasPermission(user, "testdrive") && (
          <Link
            className="rounded-xl border border-slate-700 px-5 py-3 font-semibold hover:bg-slate-900"
            to="/test-drives"
          >
            Manage test drives
          </Link>
        )}
      </div>
    </section>
  );
}
