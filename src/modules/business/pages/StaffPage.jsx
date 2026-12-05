import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import Header from "../../../shared/components/Header.jsx";
import { useAuthStore } from "../../../store/authStore.js";
import { STAFF_ROLES, useStaffStore } from "../../../store/staffStore.js";

const initialForm = { name: "", email: "", role: "SALES" };

export default function StaffPage() {
  const user = useAuthStore((state) => state.user);
  const staffBySeller = useStaffStore((state) => state.staffBySeller);
  const addStaff = useStaffStore((state) => state.addStaff);
  const updateStaffRole = useStaffStore((state) => state.updateStaffRole);
  const removeStaff = useStaffStore((state) => state.removeStaff);
  const staff = useMemo(
    () => staffBySeller[user.id] ?? [],
    [staffBySeller, user.id],
  );
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function submit(event) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (staff.some((member) => member.email.toLowerCase() === email)) {
      setError("A staff member with this email is already listed.");
      return;
    }

    addStaff(user.id, {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      email,
      role: form.role,
    });
    setForm({ ...initialForm });
    setError("");
    setStatus("Staff member added.");
  }

  return (
    <section className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <Header
        title="Staff management"
        subtitle="Manage local staff records and role assignments"
      />
      <form
        className="grid gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:grid-cols-2"
        onSubmit={submit}
      >
        <label className="space-y-2">
          <span className="block text-sm text-slate-300">Name</span>
          <input
            autoComplete="name"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            required
            value={form.name}
          />
        </label>
        <label className="space-y-2">
          <span className="block text-sm text-slate-300">Email</span>
          <input
            autoComplete="email"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            required
            type="email"
            value={form.email}
          />
        </label>
        <label className="space-y-2">
          <span className="block text-sm text-slate-300">Role</span>
          <select
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            onChange={(event) =>
              setForm((current) => ({ ...current, role: event.target.value }))
            }
            value={form.role}
          >
            {STAFF_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
            type="submit"
          >
            Add staff member
          </button>
        </div>
        {error && (
          <p className="text-sm text-red-400 sm:col-span-2" role="alert">
            {error}
          </p>
        )}
        {status && (
          <p className="text-sm text-green-400 sm:col-span-2" role="status">
            {status}
          </p>
        )}
      </form>

      <div className="mt-8 overflow-x-auto rounded-2xl bg-slate-900">
        <table className="w-full min-w-[36rem] text-left">
          <thead>
            <tr className="border-b border-slate-700 text-sm text-slate-400">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr className="border-b border-slate-800 last:border-0" key={member.id}>
                <td className="p-4">{member.name}</td>
                <td className="p-4 text-slate-300">{member.email}</td>
                <td className="p-4">
                  <select
                    aria-label={`Role for ${member.name}`}
                    className="rounded-lg bg-slate-950 px-3 py-2"
                    onChange={(event) =>
                      updateStaffRole(user.id, member.id, event.target.value)
                    }
                    value={member.role}
                  >
                    {STAFF_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4">
                  <button
                    aria-label={`Remove ${member.name}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-950 hover:text-red-400"
                    onClick={() => removeStaff(user.id, member.id)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr>
                <td className="p-4 text-slate-400" colSpan={4}>
                  No staff members added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-sm text-amber-300">
        Roles are stored locally for this prototype. They do not create staff
        login accounts or enforce server-side access control.
      </p>
    </section>
  );
}
