import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useBusinessStore } from "../../../store/businessStore.js";

const initialForm = {
  ownerName: "",
  businessName: "",
  email: "",
  phone: "",
  city: "",
};

export default function RegisterPage() {
  const register = useAuthStore((state) => state.register);
  const saveProfile = useBusinessStore((state) => state.saveProfile);
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    const user = {
      ...form,
      id: crypto.randomUUID(),
      type: "seller",
      role: "ADMIN",
      email: form.email.trim().toLowerCase(),
      businessName: form.businessName.trim(),
      ownerName: form.ownerName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
    };

    if (!register(user)) {
      setError("An account with this email already exists. Please sign in.");
      return;
    }

    saveProfile(user.id, {
      businessName: user.businessName,
      ownerName: user.ownerName,
      email: user.email,
      phone: user.phone,
      city: user.city,
      address: "",
      tin: "",
      website: "",
      description: "",
      logo: "",
      branches: [user.city],
    });
    navigate("/dashboard", { replace: true });
  }

  return (
    <section className="mx-auto min-h-screen max-w-xl px-6 py-12">
      <Header
        title="Create seller profile"
        subtitle="Set up your local NDINGA demo account"
      />
      <form
        className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6"
        onSubmit={submit}
      >
        {[
          ["ownerName", "Owner name", "text"],
          ["businessName", "Business name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
          ["city", "City", "text"],
        ].map(([name, label, type]) => (
          <label className="block space-y-2" key={name}>
            <span className="text-sm font-medium text-slate-300">{label}</span>
            <input
              autoComplete={name === "email" ? "email" : "off"}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              name={name}
              onChange={updateField}
              required
              type={type}
              value={form[name]}
            />
          </label>
        ))}
        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          type="submit"
        >
          Create profile
        </button>
      </form>
      <p className="mt-5 text-sm text-amber-300">
        Demo only: account profiles are stored in this browser without password
        or server-side verification. Do not use real credentials.
      </p>
      <p className="mt-5 text-sm text-slate-400">
        Already registered?{" "}
        <Link className="text-blue-400 hover:text-blue-300" to="/login">
          Sign in
        </Link>
      </p>
    </section>
  );
}
