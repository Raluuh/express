import { useState } from "react";
import { useAuthStore } from "../../../store/authStore.js";
import { useBusinessStore } from "../../../store/businessStore.js";
import { useVehicleStore } from "../../../store/vehicleStore.js";
import { FormInput, FormSelect } from "../../../shared/forms/index.js";
import { validateVehicle } from "../utils/vehicleValidation.js";

const initialForm = {
  brand: "",
  model: "",
  price: "",
  year: String(new Date().getFullYear()),
  mileage: "",
  location: "",
  fuel: "Petrol",
  image: "",
};

const fields = [
  { name: "brand", label: "Brand", required: true },
  { name: "model", label: "Model", required: true },
  { name: "price", label: "Price (USD)", required: true, type: "number" },
  { name: "year", label: "Year", required: true, type: "number" },
  { name: "mileage", label: "Mileage (km)", required: true, type: "number" },
  { name: "location", label: "Location", required: true },
  { name: "image", label: "Image URL", type: "url" },
];

function toFormValues(vehicle) {
  if (!vehicle) {
    return { ...initialForm };
  }

  return {
    ...initialForm,
    ...vehicle,
    price: String(vehicle.price ?? ""),
    year: String(vehicle.year ?? ""),
    mileage: String(vehicle.mileage ?? ""),
  };
}

export default function VehicleForm({ vehicle = null, onCancel, onSaved }) {
  const user = useAuthStore((state) => state.user);
  const businessName = useBusinessStore(
    (state) => state.profilesBySeller[user.id]?.businessName,
  );
  const addVehicle = useVehicleStore((state) => state.addVehicle);
  const updateVehicle = useVehicleStore((state) => state.updateVehicle);
  const [form, setForm] = useState(() => toFormValues(vehicle));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setStatus("");
  }

  function submit(event) {
    event.preventDefault();
    const validationErrors = validateVehicle(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus("");
      return;
    }

    const listing = {
      ...form,
      id: vehicle?.id ?? crypto.randomUUID(),
      sellerId: vehicle?.sellerId ?? user.id,
      sellerName: businessName || user.businessName,
      brand: form.brand.trim(),
      model: form.model.trim(),
      price: Number(form.price),
      year: Number(form.year),
      mileage: Number(form.mileage),
      listingStatus: vehicle?.listingStatus ?? "ACTIVE",
      views: vehicle?.views ?? 0,
      inspectionStatus: vehicle?.inspectionStatus ?? "PENDING",
      inspectionScore: vehicle?.inspectionScore ?? 0,
      location: form.location.trim(),
      fuel: form.fuel.trim(),
      image: form.image.trim(),
    };

    if (vehicle) {
      updateVehicle(listing);
      setStatus("Vehicle updated successfully.");
    } else {
      addVehicle(listing);
      setStatus("Vehicle posted successfully.");
    }

    setForm(toFormValues(null));
    setErrors({});
    onSaved?.();
  }

  return (
    <form
      className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-6"
      noValidate
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, required, type = "text" }) => (
          <FormInput
            id={name}
            key={name}
            label={required ? `${label} *` : label}
            max={
              name === "year"
                ? new Date().getFullYear() + 1
                : name === "mileage"
                  ? 1000000
                  : undefined
            }
            min={name === "year" ? 1980 : type === "number" ? "0" : undefined}
            name={name}
            onChange={updateField}
            placeholder={label}
            required={required}
            step={
              name === "price" ? "0.01" : type === "number" ? "1" : undefined
            }
            type={type}
            value={form[name]}
            error={errors[name]}
          />
        ))}
        <FormSelect
          id="fuel"
          label="Fuel *"
          name="fuel"
          onChange={updateField}
          required
          value={form.fuel}
          error={errors.fuel}
        >
          {["Petrol", "Diesel", "Hybrid", "Electric", "Other"].map((fuel) => (
            <option key={fuel} value={fuel}>
              {fuel}
            </option>
          ))}
        </FormSelect>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          className="rounded-xl bg-green-600 px-5 py-3 font-semibold transition hover:bg-green-500"
          type="submit"
        >
          {vehicle ? "Save Changes" : "Publish Vehicle"}
        </button>
        {vehicle && (
          <button
            className="rounded-xl border border-slate-600 px-5 py-3 font-semibold transition hover:bg-slate-800"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
        <p aria-live="polite" className="text-sm text-green-400" role="status">
          {status}
        </p>
      </div>
    </form>
  );
}
