import { useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { LEAD_STATUSES, useLeadStore } from "../../../store/leadStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";

const statusLabels = {
  NEW: "New",
  CONTACTED: "Contacted",
  TEST_DRIVE: "Test drive",
  NEGOTIATION: "Negotiation",
  FINANCE_REVIEW: "Finance",
  WON: "Won",
  LOST: "Lost",
};

export default function LeadDashboard() {
  const { formatPrice } = usePrice();
  const user = useAuthStore((state) => state.user);
  const allLeads = useLeadStore((state) => state.leads);
  const updateLeadStatus = useLeadStore((state) => state.updateLeadStatus);
  const deleteLead = useLeadStore((state) => state.deleteLead);
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const updateVehicle = useVehicleStore((state) => state.updateVehicle);
  const leads = useMemo(
    () => allLeads.filter((lead) => lead.sellerId === user.id),
    [allLeads, user.id],
  );
  const metrics = [
    ["Total leads", leads.length],
    ["New", leads.filter((lead) => lead.status === "NEW").length],
    ["Won", leads.filter((lead) => lead.status === "WON").length],
    ["Lost", leads.filter((lead) => lead.status === "LOST").length],
  ];

  function changeStage(lead, status) {
    updateLeadStatus(lead.id, status);
    const vehicle = allVehicles.find(
      (item) => item.id === lead.vehicleId && item.sellerId === user.id,
    );
    if (vehicle && status === "WON") {
      updateVehicle({ ...vehicle, listingStatus: "SOLD" });
    } else if (
      vehicle &&
      lead.status === "WON" &&
      vehicle.listingStatus === "SOLD" &&
      !leads.some(
        (item) =>
          item.id !== lead.id &&
          item.vehicleId === lead.vehicleId &&
          item.status === "WON",
      )
    ) {
      updateVehicle({ ...vehicle, listingStatus: "ACTIVE" });
    }
  }

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-6 py-12">
      <Header
        title="Lead pipeline"
        subtitle="Manage buyer inquiries from first contact through sale completion"
      />
      <Link
        className="mb-6 inline-block rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-900"
        to="/test-drives"
      >
        Manage test-drive requests
      </Link>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map(([label, value]) => (
          <article className="rounded-2xl bg-slate-900 p-5" key={label}>
            <h2 className="text-sm text-slate-400">{label}</h2>
            <p className="mt-2 text-3xl font-black">{value}</p>
          </article>
        ))}
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="grid min-w-[84rem] grid-cols-7 gap-3">
          {LEAD_STATUSES.map((status) => {
            const stageLeads = leads.filter((lead) => lead.status === status);
            return (
              <section
                aria-label={`${statusLabels[status]} leads`}
                className="min-h-72 rounded-2xl bg-slate-900 p-3"
                key={status}
              >
                <header className="mb-3 flex items-center justify-between gap-2 border-b border-slate-700 pb-3">
                  <h2 className="text-sm font-semibold">
                    {statusLabels[status]}
                  </h2>
                  <span className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300">
                    {stageLeads.length}
                  </span>
                </header>
                <div className="space-y-3">
                  {stageLeads.map((lead) => {
                    const phoneDigits = String(lead.phone ?? "").replace(
                      /\D/g,
                      "",
                    );
                    const vehicleName =
                      lead.vehicleName ||
                      `${lead.vehicleBrand ?? ""} ${lead.vehicleModel ?? ""}`.trim();
                    const whatsappMessage = encodeURIComponent(
                      `Hello ${lead.customerName}, following up on your inquiry about ${vehicleName}.`,
                    );
                    return (
                      <article
                        className="space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-3"
                        key={lead.id}
                      >
                        <div>
                          <h3 className="font-semibold">{lead.customerName}</h3>
                          <Link
                            className="text-sm text-blue-400 hover:text-blue-300"
                            to={`/vehicles/${lead.vehicleId}`}
                          >
                            {vehicleName}
                          </Link>
                          {lead.vehiclePrice != null && (
                            <p className="text-xs text-slate-400">
                              {formatPrice(lead.vehiclePrice)}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1 text-xs text-slate-400">
                          <p>{lead.phone}</p>
                          <p>
                            {new Date(lead.createdAt).toLocaleDateString()}
                          </p>
                          {lead.message && (
                            <p className="line-clamp-3 text-slate-300">
                              {lead.message}
                            </p>
                          )}
                          {lead.testDriveRequestedAt && (
                            <p>
                              Requested:{" "}
                              {new Date(
                                lead.testDriveRequestedAt,
                              ).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {phoneDigits && (
                            <>
                              <a
                                className="rounded-lg bg-green-900 px-2 py-1 text-xs text-green-200 hover:bg-green-800"
                                href={`tel:${phoneDigits}`}
                              >
                                Call
                              </a>
                              <a
                                className="rounded-lg bg-green-900 px-2 py-1 text-xs text-green-200 hover:bg-green-800"
                                href={`https://wa.me/${phoneDigits}?text=${whatsappMessage}`}
                                rel="noreferrer"
                                target="_blank"
                              >
                                WhatsApp
                              </a>
                            </>
                          )}
                          {status !== "TEST_DRIVE" &&
                            status !== "WON" &&
                            status !== "LOST" && (
                              <button
                                className="rounded-lg bg-blue-900 px-2 py-1 text-xs text-blue-200 hover:bg-blue-800"
                                onClick={() =>
                                  changeStage(lead, "TEST_DRIVE")
                                }
                                type="button"
                              >
                                Move to test-drive stage
                              </button>
                            )}
                        </div>
                        <label className="block space-y-1">
                          <span className="text-xs text-slate-400">
                            Update stage
                          </span>
                          <select
                            aria-label={`Stage for ${lead.customerName}`}
                            className="w-full rounded-lg bg-slate-800 px-2 py-2 text-xs"
                            onChange={(event) =>
                              changeStage(lead, event.target.value)
                            }
                            value={lead.status}
                          >
                            {LEAD_STATUSES.map((item) => (
                              <option key={item} value={item}>
                                {statusLabels[item]}
                              </option>
                            ))}
                          </select>
                        </label>
                        {status !== "WON" && status !== "LOST" && (
                          <button
                            className="w-full rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-700"
                            onClick={() => changeStage(lead, "WON")}
                            type="button"
                          >
                            Close deal
                          </button>
                        )}
                        <button
                          className="w-full text-left text-xs text-slate-500 hover:text-red-400"
                          onClick={() => deleteLead(lead.id)}
                          type="button"
                        >
                          Remove lead
                        </button>
                      </article>
                    );
                  })}
                  {stageLeads.length === 0 && (
                    <p className="py-3 text-center text-xs text-slate-500">
                      No leads
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
