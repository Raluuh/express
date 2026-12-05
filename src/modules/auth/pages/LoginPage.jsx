import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";

export default function LoginPage() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("info@mlimanimotors.com");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!login(email)) {
      setError("No local seller account uses that email. Register to continue.");
      return;
    }

    navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true });
  }

  return (
    <section className="mx-auto min-h-screen max-w-xl px-6 py-12">
      <Header title="Seller login" subtitle="Sign in to manage your business" />
      <form
        className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-6"
        onSubmit={submit}
      >
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-300">Email</span>
          <input
            autoComplete="email"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            required
            type="email"
            value={email}
          />
        </label>
        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          type="submit"
        >
          Continue
        </button>
      </form>
      <p className="mt-5 text-sm text-amber-300">
        Local demo sign-in only. This prototype does not verify passwords or
        use a server. Do not enter real credentials.
      </p>
      <p className="mt-6 text-sm text-slate-400">
        New seller?{" "}
        <Link className="text-blue-400 hover:text-blue-300" to="/register">
          Create a local seller profile
        </Link>
      </p>
    </section>
  );
}
