export type Role = "customer" | "driver" | "admin";
export type { Database } from "./database";
export type Trip = {
  id: string;
  pickup: string;
  drop: string;
  status: "In transit" | "Loading" | "At pickup" | "Delayed" | "Scheduled";
  next: string;
};
export type Vehicle = { name: string; registration: string; payloadKg: number };
