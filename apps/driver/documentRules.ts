import type {
  AccountSubmission,
  DriverRule,
  DriverSide,
  DriverDocumentsResponse,
} from "@sozo/types/database";
export function fileLocked(
  rule: DriverRule,
  side: DriverSide,
  info: DriverDocumentsResponse,
) {
  return (
    info.locked?.includes(rule.id) ||
    (!!info.frozen?.includes(rule.id) &&
      !info.fixes?.some((f) => f.id === rule.id && f.side === side))
  );
}
export function fileIssues(rule: DriverRule, info: DriverDocumentsResponse) {
  return (info.fixes ?? [])
    .filter((f) => f.id === rule.id && slots(rule).includes(f.side))
    .map((f) => ({
      ...f,
      resolved:
        !!rule.files[f.side]?.valid &&
        rule.files[f.side]?.version !== f.version,
    }));
}
export function reviewIssue(
  rules: DriverRule[],
  info: DriverDocumentsResponse,
) {
  for (const r of rules) {
    const fixes = fileIssues(r, info);
    const outstanding = fixes.find((f) => !f.resolved);
    if (outstanding)
      return (
        "Replace " +
        r.name +
        (outstanding.side === "single" ? "" : " · " + outstanding.side) +
        "."
      );
    const flagged = r.id === info.correction;
    if (
      !complete(r) &&
      (flagged ||
        info.fixes?.some((f) => f.id === r.id) ||
        r.requirement === "required" ||
        Object.keys(r.files).length)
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
export function progress(
  rules: DriverRule[],
  info: DriverDocumentsResponse = {},
) {
  const required = rules.filter((r) => r.requirement === "required");
  return {
    done: required.filter(
      (r) => complete(r) && !fileIssues(r, info).some((f) => !f.resolved),
    ).length,
    total: required.length,
  };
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

export const outcomes = {
  pending: "Under review",
  correction: "Changes requested",
  approved: "Approved",
  rejected: "Rejected",
};

export function fileName(name: string, side: DriverSide) {
  return side === "single"
    ? name
    : name + (side === "front" ? " · Front" : " · Back");
}

export function submittedRows(submission: AccountSubmission) {
  return submission.rules.flatMap((rule) =>
    slots(rule).flatMap((side) => {
      const file = rule.files[side];
      const fix = submission.fixes?.find(
        (item) => item.id === rule.id && item.side === side,
      );
      if (!file && !fix) return [];
      // Legacy reviews flagged a whole document and never identified the side.
      let status: string = outcomes[submission.outcome];
      if (fix) status = "Needs a fix";
      else if (rule.id === submission.correction) status = "Document flagged";
      else if (submission.outcome === "rejected") status = "Submitted";
      else if (submission.outcome === "correction")
        status = "No changes requested";
      return [
        {
          name: fileName(rule.name, side),
          version: file?.version,
          mime: file?.mime,
          status,
          reason: fix?.reason ?? null,
        },
      ];
    }),
  );
}
