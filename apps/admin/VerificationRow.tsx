import type { ReactNode } from "react";
import type {
  DocumentProgress,
  DriverSide,
  VerificationRow,
} from "@sozo/types/database";
import { Icon } from "./Icon";

export const labels = {
  not_submitted: "Not submitted",
  pending: "Under review",
  correction: "Correction requested",
  approved: "Approved",
  rejected: "Rejected",
};

export const time = (stamp: string) =>
  new Date(stamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
export const sideNames = { single: "File", front: "Front", back: "Back" };
export const sidesOf = (sides: DocumentProgress["sides"]): DriverSide[] =>
  sides === "both" ? ["front", "back"] : [sides];
function describe(rule: DocumentProgress) {
  const sides = sidesOf(rule.sides);
  const required = rule.needed || sides.some((side) => rule.files[side]);
  const slots = sides.map((side) => {
    const state = rule.files[side];
    const label =
      state === "submitted"
        ? "Submitted"
        : state === "saved"
          ? "Saved in draft"
          : state === "invalid"
            ? "Replace file"
            : required
              ? "Missing"
              : "Not supplied";
    return {
      side,
      label,
      level:
        state === "submitted"
          ? "good"
          : state === "saved"
            ? "saved"
            : state === "invalid" || required
              ? "missing"
              : "optional",
      ready: state === "submitted" || state === "saved",
    };
  });
  return { ...rule, slots };
}

function Checklist({
  rules,
  draft,
}: {
  rules: DocumentProgress[];
  draft: boolean;
}) {
  return (
    <section className="verificationList">
      <h4>{draft ? "Draft progress" : "Submitted documents"}</h4>
      {draft && <p>Saved files stay private until the driver submits them.</p>}
      {!rules.length && <p>No documents configured.</p>}
      <div className="verificationGrid">
        {rules.map(describe).map((r) => (
          <article key={r.name}>
            <strong>{r.name}</strong>
            <small>
              {r.needed
                ? "Required"
                : r.requirement === "conditional"
                  ? r.needed === false
                    ? "Not required"
                    : "From " + r.min_cc + " CC"
                  : "Optional"}
            </small>
            {r.slots.map(({ side, level, label }) => (
              <div className="slotLine" key={side}>
                <span>{sideNames[side]}</span>
                <span className={"slotState " + level}>{label}</span>
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}

export function DriverEntry({
  row,
  expanded,
  toggle,
  children,
}: {
  row: VerificationRow;
  expanded: boolean;
  toggle: () => void;
  children: ReactNode;
}) {
  const checklist = row.documents ?? row.draft;
  const slots = checklist?.flatMap((r) => describe(r).slots) ?? [];
  const ready = slots.filter((f) => f.ready).length;
  const required = slots.filter((f) => f.level !== "optional").length;
  return (
    <article className="driverBoard" aria-label={row.name}>
      <button className="driverHead" aria-expanded={expanded} onClick={toggle}>
        <span className="boardAvatar">
          {row.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((s) => s[0])
            .join("")
            .toUpperCase()}
        </span>
        <span className="driverLabel">
          {row.name}
          <small>
            {row.id
              ? row.id.slice(0, 8).toUpperCase() +
                " · Submission " +
                row.attempt
              : "Awaiting submission"}{" "}
            · {time(row.submitted ?? row.activity)}
          </small>
        </span>
        {checklist && (
          <span className="boardCount">
            <Icon name="doc" color="currentColor" size={17} />
            {ready} of {required} {row.documents ? "submitted" : "saved"}
          </span>
        )}
        <span className={"boardBadge " + row.outcome}>
          {labels[row.outcome]}
        </span>
        <Icon name="down" size={18} />
      </button>
      {expanded && (
        <>
          {children}
          {row.draft && <Checklist rules={row.draft} draft />}
          {!row.id && !row.draft && <p>No submission history</p>}
        </>
      )}
    </article>
  );
}
