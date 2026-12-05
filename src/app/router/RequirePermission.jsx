import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { hasPermission } from "../../utils/permissions.js";

export default function RequirePermission({ permission }) {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  if (!hasPermission(user, permission)) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="mt-3 text-slate-400">
          Your account does not have permission to access this area.
        </p>
        <Link className="mt-5 inline-block text-blue-400" to="/dashboard">
          Return to dashboard
        </Link>
      </section>
    );
  }

  return <Outlet />;
}
