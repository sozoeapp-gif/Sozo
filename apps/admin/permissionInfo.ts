export const permissionInfo: Record<
  string,
  {
    icon: "home" | "user" | "truck" | "shield" | "gear" | "doc";
    detail: string;
  }
> = {
  "dashboard.view": {
    icon: "home",
    detail: "Open the dashboard and see totals for permitted pages.",
  },
  "customers.view": {
    icon: "user",
    detail: "See customer profiles and account status.",
  },
  "drivers.view": {
    icon: "truck",
    detail: "See driver profiles and application status.",
  },
  "applications.review": {
    icon: "shield",
    detail:
      "Review driver files, import JSON, verify details and decide applications.",
  },
  "documents.manage": {
    icon: "doc",
    detail:
      "Configure driver registration requirements, formats and upload sides.",
  },
  "admins.view": {
    icon: "shield",
    detail: "See dashboard users, their roles and sign-in dates.",
  },
  "roles.manage": {
    icon: "gear",
    detail: "Create and edit roles within your access level.",
  },
};
export function matchingPermission(
  keys: string[],
  permissions: { key: string; label: string }[],
  term: string,
) {
  const q = term.trim().toLowerCase();
  if (!q) return undefined;
  return permissions.find(
    (p) =>
      keys.includes(p.key) &&
      [p.key, p.label, permissionInfo[p.key]?.detail].some((s) =>
        s?.toLowerCase().includes(q),
      ),
  );
}
const order = Object.keys(permissionInfo);
export const byPermission = (a: { key: string }, b: { key: string }) =>
  (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99);
