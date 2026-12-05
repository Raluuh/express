export const permissions = {
  ADMIN: ["*"],
  MANAGER: ["inventory", "staff", "crm", "business", "testdrive"],
  SALES: ["crm", "testdrive"],
  INSPECTOR: ["inspection"],
  MECHANIC: ["service"],
};

export function hasPermission(user, permission) {
  if (!user || !permission) {
    return false;
  }

  const allowed = permissions[user.role] ?? [];
  return allowed.includes("*") || allowed.includes(permission);
}
