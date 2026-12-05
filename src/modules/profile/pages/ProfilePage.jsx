import { Link } from "react-router-dom";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { useBusinessStore } from "../../../store/businessStore.js";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const businessProfile = useBusinessStore(
    (state) => (user ? state.profilesBySeller[user.id] : undefined),
  );

  return (
    <section className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <Header title="Profile" subtitle="Manage your NDINGA account" />
      <div className="mt-6 rounded-2xl bg-slate-900 p-5">
        {user ? (
          <>
            <h2 className="text-xl font-bold">
              {businessProfile?.businessName || user.businessName || user.ownerName}
            </h2>
            <p className="mt-2 text-slate-400">
              {businessProfile?.email || user.email}
            </p>
            <p className="mt-1 text-slate-400">
              {businessProfile?.city || user.city}
            </p>
            <button
              className="mt-5 rounded-xl border border-slate-700 px-4 py-2 font-semibold hover:bg-slate-800"
              onClick={logout}
              type="button"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold">Guest User</h2>
            <p className="mt-2 text-slate-400">Sign in to manage your seller account.</p>
            <Link
              className="mt-5 inline-block rounded-xl bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500"
              to="/login"
            >
              Seller login
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
