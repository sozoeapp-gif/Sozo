export const permissionInfo: Record<
  string,
  { icon: "home" | "user" | "truck" | "shield" | "gear"; detail: string }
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
  "admins.view": {
    icon: "shield",
    detail: "See dashboard users, their roles and sign-in dates.",
  },
  "roles.manage": {
    icon: "gear",
    detail: "Create and edit roles within your access level.",
  },
};
const order = Object.keys(permissionInfo);
export const byPermission = (a: { key: string }, b: { key: string }) =>
  (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99);
