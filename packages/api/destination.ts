export type MobileRole = "customer" | "driver";
export function destination(role: MobileRole, status: unknown) {
  if (status === "expired") return "S11";
  if (status === "restricted") return "S10";
  if (status === "incomplete") return "S05";
  switch (status) {
    case "new":
    case "draft":
      return role === "customer" ? "C01" : "D01";
    case "pending":
      return role === "customer" ? "C01" : "D08";
    case "rejected":
      return role === "customer" ? "C01" : "D09";
    case "approved":
      return role === "customer" ? "C01" : "D11";
    default:
      throw new Error("Unknown account status");
  }
}
