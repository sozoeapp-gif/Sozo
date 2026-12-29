export const PAGE_SIZE = 50;
export const presets = [
  "Today",
  "Yesterday",
  "Last 7 days",
  "Last 30 days",
  "This month",
  "All dates",
] as const;
export type Range = {
  label: (typeof presets)[number] | "Custom";
  from: string;
  to: string;
};
export function dayKey(day: Date) {
  return [
    String(day.getFullYear()).padStart(4, "0"),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
}
export function preset(
  label: (typeof presets)[number],
  now = new Date(),
): Range {
  const first = new Date(now),
    last = new Date(now);
  if (label === "Yesterday") {
    first.setDate(first.getDate() - 1);
    last.setDate(last.getDate() - 1);
  }
  if (label === "Last 7 days") first.setDate(first.getDate() - 6);
  if (label === "Last 30 days") first.setDate(first.getDate() - 29);
  if (label === "This month") first.setDate(1);
  return { label, from: dayKey(first), to: dayKey(last) };
}
export function bounds(range: Range) {
  if (range.label === "All dates") return { start_at: null, end_before: null };
  const start = new Date(range.from + "T00:00:00");
  const end = new Date(range.to + "T00:00:00");
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    dayKey(start) !== range.from ||
    dayKey(end) !== range.to ||
    end < start
  )
    throw Error("Invalid date range");
  end.setDate(end.getDate() + 1);
  return { start_at: start.toISOString(), end_before: end.toISOString() };
}
