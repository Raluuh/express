import { useState } from "react";
import { FormInput, FormTextarea } from "../../../shared/forms/index.js";

function toLocalDateTimeValue(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export default function TestDriveForm({ onSave }) {
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    requestedAt: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const minimumDateTime = toLocalDateTimeValue(new Date());

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.customerName.trim()) {
      nextErrors.customerName = "Name is required.";
    }
    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }
    const requestedDate = new Date(form.requestedAt);
    if (
      !form.requestedAt ||
      Number.isNaN(requestedDate.getTime()) ||
      requestedDate.getTime() <= Date.now()
    ) {
      nextErrors.requestedAt = "Choose a future date and time.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSave({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      requestedAt: requestedDate.toISOString(),
      message: form.message.trim(),
    });
  }

  return (
    <form
      className="mt-5 max-w-lg space-y-4 rounded-2xl bg-slate-900 p-5"
      noValidate
      onSubmit={submit}
    >
      <p className="text-sm text-amber-300">
        Demo only: this request is saved in this browser. No seller
        notification is sent; use test contact details.
      </p>
      <FormInput
        autoComplete="name"
        error={errors.customerName}
        label="Your name"
        name="customerName"
        onChange={updateField}
        required
        value={form.customerName}
      />
      <FormInput
        autoComplete="tel"
        error={errors.phone}
        label="Phone number"
        name="phone"
        onChange={updateField}
        required
        type="tel"
        value={form.phone}
      />
      <FormInput
        error={errors.requestedAt}
        label="Requested date and time"
        min={minimumDateTime}
        name="requestedAt"
        onChange={updateField}
        required
        type="datetime-local"
        value={form.requestedAt}
      />
      <FormTextarea
        className="min-h-24"
        label="Message (optional)"
        name="message"
        onChange={updateField}
        value={form.message}
      />
      <button
        className="rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
        type="submit"
      >
        Request test drive
      </button>
    </form>
  );
}
