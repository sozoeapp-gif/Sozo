import type {
  DriverRule,
  DriverSide,
  DriverDocumentsResponse,
} from "@sozo/types/database";
export function reviewIssue(
  rules: DriverRule[],
  info: DriverDocumentsResponse,
) {
  for (const r of rules) {
    const flagged = r.id === info.correction;
    if (
      !complete(r) &&
      (flagged || r.requirement === "required" || Object.keys(r.files).length)
    )
      return "Complete " + r.name + " before submitting.";
    if (
      flagged &&
      slots(r).every(
        (side) => r.files[side]?.version === info.previous?.[side]?.version,
      )
    )
      return "Replace the requested file for " + r.name + ".";
  }
  return rules.some(complete) ? "" : "Add a document before submitting.";
}
export function slots(r: DriverRule): DriverSide[] {
  return r.sides === "both" ? ["front", "back"] : [r.sides];
}
export function complete(r: DriverRule) {
  return slots(r).every((side) => r.files[side]?.valid);
}
export function progress(rules: DriverRule[]) {
  const required = rules.filter((r) => r.requirement === "required");
  return { done: required.filter(complete).length, total: required.length };
}
export function accepted(r: DriverRule) {
  const images = ["image/jpeg", "image/png"];
  return r.formats === "images"
    ? images
    : r.formats === "pdf"
      ? ["application/pdf"]
      : [...images, "application/pdf"];
}
export function identify(r: DriverRule, content: string) {
  const mime = content.startsWith("/9j/")
    ? "image/jpeg"
    : content.startsWith("iVBORw0KGgo")
      ? "image/png"
      : content.startsWith("JVBERi0")
        ? "application/pdf"
        : "";
  if (!accepted(r).includes(mime))
    throw Error("Choose a supported file for this document.");
  if (content.length > 5592408) throw Error("Choose a file under 4 MB.");
  return mime;
}
