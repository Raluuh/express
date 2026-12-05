import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useFinanceStore } from "../../../store/financeStore.js";
import { useLeadStore } from "../../../store/leadStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import usePrice from "../../../shared/hooks/usePrice.js";
import {
  FormError,
  FormInput,
  FormSelect,
} from "../../../shared/forms/index.js";
import calculateLoan from "../utils/calculateLoan.js";

export default function PrequalificationPage() {
  const { formatPrice } = usePrice();
  const [searchParams] = useSearchParams();
  const allVehicles = useVehicleStore((state) => state.vehicles);
  const addApplication = useFinanceStore((state) => state.addApplication);
  const deleteApplication = useFinanceStore(
    (state) => state.deleteApplication,
  );
  const applications = useFinanceStore((state) => state.applications);
  const allLeads = useLeadStore((state) => state.leads);
  const addLead = useLeadStore((state) => state.addLead);
  const updateLeadStatus = useLeadStore((state) => state.updateLeadStatus);
  const vehicles = useMemo(
    () => allVehicles.filter((vehicle) => vehicle.listingStatus !== "SOLD"),
    [allVehicles],
  );
  const initialVehicleId = searchParams.get("vehicleId") ?? "";
  const initialVehicle = vehicles.find(
    (vehicle) => vehicle.id === initialVehicleId,
  );
  const [form, setForm] = useState(() => ({
    name: "",
    email: "",
    phone: "",
    monthlyIncome: "",
    vehicleId: initialVehicle?.id ?? "",
    vehiclePrice: initialVehicle ? String(initialVehicle.price) : "",
    downPayment: "0",
    termYears: "5",
    interestRate: "12",
  }));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const vehiclePrice = Number(form.vehiclePrice);
  const downPayment = Number(form.downPayment);
  const termYears = Number(form.termYears);
  const annualInterestRate = Number(form.interestRate);
  const monthlyIncome = Number(form.monthlyIncome);
  const loanAmount = vehiclePrice - downPayment;
  const estimateIsValid =
    Number.isFinite(vehiclePrice) &&
    vehiclePrice > 0 &&
    Number.isFinite(downPayment) &&
    downPayment >= 0 &&
    downPayment < vehiclePrice &&
    form.downPayment.trim() !== "" &&
    Number.isFinite(termYears) &&
    termYears > 0 &&
    form.interestRate.trim() !== "" &&
    Number.isFinite(annualInterestRate) &&
    annualInterestRate >= 0;
  const monthlyPayment = estimateIsValid
    ? calculateLoan(loanAmount, termYears, annualInterestRate)
    : null;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setMessage("");
    setError("");
  }

  function selectVehicle(event) {
    const vehicleId = event.target.value;
    const vehicle = vehicles.find((item) => item.id === vehicleId);
    setForm((current) => ({
      ...current,
      vehicleId,
      vehiclePrice: vehicle ? String(vehicle.price) : current.vehiclePrice,
    }));
    setMessage("");
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (!estimateIsValid || monthlyPayment === null) {
      setError("Enter a valid vehicle price, down payment, term, and rate.");
      return;
    }
    if (!Number.isFinite(monthlyIncome) || monthlyIncome <= 0) {
      setError("Enter a valid monthly income.");
      return;
    }

    const vehicle = vehicles.find((item) => item.id === form.vehicleId);
    let leadId = null;
    if (vehicle) {
      const phoneDigits = form.phone.replace(/\D/g, "");
      const existingLead = allLeads.find(
        (lead) =>
          lead.sellerId === vehicle.sellerId &&
          lead.vehicleId === vehicle.id &&
          !["WON", "LOST"].includes(lead.status) &&
          String(lead.phone ?? "").replace(/\D/g, "") === phoneDigits,
      );
      if (existingLead) {
        leadId = existingLead.id;
        updateLeadStatus(existingLead.id, "FINANCE_REVIEW");
      } else {
        leadId = crypto.randomUUID();
        addLead({
          id: leadId,
          sellerId: vehicle.sellerId,
          sellerName: vehicle.sellerName,
          vehicleId: vehicle.id,
          vehicleName: `${vehicle.brand} ${vehicle.model}`,
          vehicleBrand: vehicle.brand,
          vehicleModel: vehicle.model,
          vehiclePrice: Number(vehicle.price),
          vehicleYear: vehicle.year,
          vehicleImage: vehicle.image,
          customerName: form.name.trim(),
          phone: form.phone.trim(),
          message: "Buyer submitted a finance prequalification request.",
          source: "Finance prequalification",
          status: "FINANCE_REVIEW",
          createdAt: Date.now(),
        });
      }
    }

    addApplication({
      id: crypto.randomUUID(),
      leadId,
      buyerName: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      monthlyIncome,
      vehicleId: vehicle?.id ?? null,
      vehicleName: vehicle
        ? `${vehicle.brand} ${vehicle.model}`
        : "Custom vehicle",
      vehiclePrice,
      downPayment,
      loanAmount,
      termYears,
      annualInterestRate,
      estimatedMonthlyPayment: monthlyPayment,
      status: "REVIEW_REQUIRED",
      createdAt: Date.now(),
    });
    setMessage(
      "Request saved locally. This estimate is not a credit decision or lender approval.",
    );
    setError("");
  }

  return (
    <section className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <Header
        title="Finance prequalification"
        subtitle="Estimate a monthly payment and submit a local financing request"
      />
      <p className="mb-6 rounded-2xl border border-amber-800 bg-amber-950/40 p-4 text-sm text-amber-200">
        Demo only: no lender or credit bureau is connected. The estimate is
        informational and does not determine eligibility or approval. Requests
        are saved in this browser. Use test data only; do not enter real
        personal or financial information.
      </p>

      <form
        className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-6"
        onSubmit={submit}
      >
        <h2 className="text-xl font-bold">Buyer and vehicle details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            autoComplete="name"
            label="Full name"
            name="name"
            onChange={updateField}
            required
            value={form.name}
          />
          <FormInput
            autoComplete="email"
            label="Email"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={form.email}
          />
          <FormInput
            autoComplete="tel"
            label="Phone"
            name="phone"
            onChange={updateField}
            required
            type="tel"
            value={form.phone}
          />
          <FormInput
            label="Monthly income (USD)"
            min="0.01"
            name="monthlyIncome"
            onChange={updateField}
            required
            step="0.01"
            type="number"
            value={form.monthlyIncome}
          />
          <FormSelect
            label="Marketplace vehicle (optional)"
            onChange={selectVehicle}
            value={form.vehicleId}
          >
            <option value="">Custom vehicle</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.brand} {vehicle.model} · {formatPrice(vehicle.price)}
              </option>
            ))}
          </FormSelect>
          <FormInput
            label="Vehicle price (USD)"
            min="0.01"
            name="vehiclePrice"
            onChange={updateField}
            required
            step="0.01"
            type="number"
            value={form.vehiclePrice}
          />
          <FormInput
            label="Down payment (USD)"
            max={form.vehiclePrice || undefined}
            min="0"
            name="downPayment"
            onChange={updateField}
            required
            step="0.01"
            type="number"
            value={form.downPayment}
          />
          <FormSelect
            label="Loan term"
            name="termYears"
            onChange={updateField}
            value={form.termYears}
          >
            {[1, 3, 5, 7].map((years) => (
              <option key={years} value={years}>
                {years} {years === 1 ? "year" : "years"}
              </option>
            ))}
          </FormSelect>
          <FormInput
            label="Annual interest rate (%)"
            max="50"
            min="0"
            name="interestRate"
            onChange={updateField}
            required
            step="0.01"
            type="number"
            value={form.interestRate}
          />
        </div>

        <div className="rounded-2xl bg-slate-950 p-5">
          <p className="text-sm text-slate-400">Estimated loan principal</p>
          <p className="text-lg font-semibold">
            {estimateIsValid ? formatPrice(loanAmount) : "Enter valid prices"}
          </p>
          <p className="mt-4 text-sm text-slate-400">
            Estimated monthly payment
          </p>
          <p className="text-3xl font-black text-green-400">
            {monthlyPayment === null
              ? "—"
              : formatPrice(monthlyPayment)}
          </p>
        </div>
        <FormError message={error} />
        {message && (
          <p className="text-sm text-green-400" role="status">
            {message}
          </p>
        )}
        <button
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          type="submit"
        >
          Submit financing request
        </button>
      </form>

      {applications.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Local requests</h2>
          <div className="overflow-x-auto rounded-2xl bg-slate-900">
            <table className="w-full min-w-[40rem] text-left">
              <thead>
                <tr className="border-b border-slate-700 text-sm text-slate-400">
                  <th className="p-4 font-medium">Vehicle</th>
                  <th className="p-4 font-medium">Loan amount</th>
                  <th className="p-4 font-medium">Monthly estimate</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr
                    className="border-b border-slate-800 last:border-0"
                    key={application.id}
                  >
                    <td className="p-4">{application.vehicleName}</td>
                    <td className="p-4">
                      {formatPrice(application.loanAmount)}
                    </td>
                    <td className="p-4">
                      {formatPrice(application.estimatedMonthlyPayment)}
                    </td>
                    <td className="p-4">Review required</td>
                    <td className="p-4">
                      <button
                        aria-label={`Delete request for ${application.vehicleName}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-950 hover:text-red-400"
                        onClick={() => deleteApplication(application.id)}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}
