import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useBusinessStore } from "../../../store/businessStore.js";
import { useInspectionStore } from "../../../store/inspectionStore.js";
import { useLeadStore } from "../../../store/leadStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";
import { FormInput, FormTextarea } from "../../../shared/forms/index.js";

function profileFromUser(user) {
  return {
    businessName: user.businessName ?? "",
    ownerName: user.ownerName ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    city: user.city ?? "",
    address: "",
    tin: "",
    website: "",
    description: "",
    logo: "",
    branches: user.city ? [user.city] : [],
  };
}

const profileFields = [
  ["businessName", "Business name", "text", true],
  ["ownerName", "Owner name", "text", true],
  ["email", "Business email", "email", true],
  ["phone", "Phone", "tel", true],
  ["city", "City", "text", true],
  ["address", "Address", "text", false],
  ["tin", "TIN", "text", false],
  ["website", "Website", "url", false],
  ["logo", "Logo URL", "url", false],
];

export default function BusinessPage() {
  const { formatPrice } = usePrice();
  const user = useAuthStore((state) => state.user);
  const storedProfile = useBusinessStore(
    (state) => state.profilesBySeller[user.id],
  );
  const saveProfile = useBusinessStore((state) => state.saveProfile);
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const allLeads = useLeadStore((state) => state.leads);
  const allInspections = useInspectionStore((state) => state.inspections);
  const vehicles = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.sellerId === user.id),
    [allVehicles, user.id],
  );
  const [form, setForm] = useState(() => storedProfile ?? profileFromUser(user));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(storedProfile ?? profileFromUser(user));
  }, [storedProfile, user]);

  const averageValue = vehicles.length
    ? Math.round(
        vehicles.reduce((sum, vehicle) => sum + Number(vehicle.price || 0), 0) /
          vehicles.length,
      )
    : 0;
  const leadCount = allLeads.filter((lead) => lead.sellerId === user.id).length;
  const inspectionCount = useMemo(
    () =>
      allInspections.filter(
        (inspection) => inspection.sellerId === user.id,
      ).length,
    [allInspections, user.id],
  );

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  function submit(event) {
    event.preventDefault();
    const profile = {
      ...form,
      businessName: form.businessName.trim(),
      ownerName: form.ownerName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      tin: form.tin.trim(),
      website: form.website.trim(),
      description: form.description.trim(),
      logo: form.logo.trim(),
    };
    saveProfile(user.id, profile);
    setSaved(true);
  }

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header
        title="Business profile"
        subtitle="Manage your dealership details and performance"
      />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {[
          ["Vehicles listed", vehicles.length],
          ["Vehicles sold", 0],
          ["Inspections completed", inspectionCount],
          ["Lead requests", leadCount],
          ["Average vehicle value", formatPrice(averageValue)],
        ].map(([label, value]) => (
          <article className="rounded-2xl bg-slate-900 p-5" key={label}>
            <h2 className="text-sm text-slate-400">{label}</h2>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </article>
        ))}
      </div>

      <form
        className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-6"
        onSubmit={submit}
      >
        <h2 className="text-2xl font-bold">Business details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {profileFields.map(([name, label, type, required]) => (
            <FormInput
              key={name}
              label={label}
              name={name}
              onChange={updateField}
              required={required}
              type={type}
              value={form[name] ?? ""}
            />
          ))}
        </div>
        <FormTextarea
          className="min-h-28"
          label="Business description"
          name="description"
          onChange={updateField}
          value={form.description ?? ""}
        />
        <FormInput
          label="Branch locations (comma-separated)"
          name="branches"
          onChange={(event) => {
            setForm((current) => ({
              ...current,
              branches: event.target.value
                .split(",")
                .map((branch) => branch.trim())
                .filter(Boolean),
            }));
            setSaved(false);
          }}
          value={(form.branches ?? []).join(", ")}
        />
        <div className="flex flex-wrap items-center gap-4">
          <button
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
            type="submit"
          >
            Save business profile
          </button>
          {saved && (
            <p className="text-sm text-green-400" role="status">
              Business profile saved on this browser.
            </p>
          )}
        </div>
      </form>

      <section
        aria-labelledby="verification-heading"
        className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="text-xl font-bold" id="verification-heading">
          Business verification
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Verification requires document review and is not performed by this
          local prototype.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {["Dealer", "Business", "TIN"].map((item) => (
            <span
              className="rounded-full border border-amber-700 px-3 py-1 text-sm text-amber-300"
              key={item}
            >
              {item}: Unverified
            </span>
          ))}
        </div>
      </section>
      <p className="mt-6 text-sm text-slate-500">
        Staff roles and permissions require server-backed account management.
      </p>
      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        <Link className="text-blue-400 hover:text-blue-300" to="/staff">
          Manage staff
        </Link>
        <Link className="text-blue-400 hover:text-blue-300" to="/crm">
          Manage leads
        </Link>
      </div>
    </section>
  );
}
