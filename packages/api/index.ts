import type { Trip, Vehicle } from "@sozo/types";
export const vehicle: Vehicle = {
  name: "Mini truck",
  registration: "DEMO 17",
  payloadKg: 750,
};
export const trips: Trip[] = [
  {
    id: "J017",
    pickup: "Mill Lane",
    drop: "Lake Road",
    status: "In transit",
    next: "Arrive in 12 min",
  },
  {
    id: "J018",
    pickup: "Market St",
    drop: "Hill Park",
    status: "Loading",
    next: "Accept load",
  },
  {
    id: "J019",
    pickup: "Ridge Rd",
    drop: "Mill Lane",
    status: "At pickup",
    next: "Complete stop",
  },
  {
    id: "J020",
    pickup: "Elm St",
    drop: "Lake Road",
    status: "Delayed",
    next: "Review delay",
  },
  {
    id: "J044",
    pickup: "Market St",
    drop: "Hill Park",
    status: "Scheduled",
    next: "Depart in 26 min",
  },
];
export const reviews = ["2 h overdue", "1 h overdue", "47 min overdue"];
export const exceptions = ["J045 · Missed stop", "J028 · Route exception"];
