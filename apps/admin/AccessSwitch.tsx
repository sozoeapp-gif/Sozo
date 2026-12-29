import { Busy, Feedback } from "./Feedback";
import { useRef, useState } from "react";
import type { DirectoryResult, DirectorySection } from "@sozo/types/database";
import { supabase } from "./client";

type Account = NonNullable<DirectoryResult["rows"]>[number];
export function AccessSwitch({
  row,
  section,
  onSaved,
}: {
  row: Account;
  section: DirectorySection;
  onSaved: (message: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, save] = useState(false);
  const [error, report] = useState("");
  const enabled = row.status === "Active";
  const scope =
    section === "drivers"
      ? "Driver app"
      : section === "customers"
        ? "Customer app"
        : "dashboard";
  const action = enabled ? "Disable" : "Enable";
  const locked = row.protected
    ? "Main Admin access is protected"
    : !row.access_ref
      ? "Access cannot be changed for this account."
      : !["Active", "Revoked", "Disabled"].includes(row.status)
        ? "Review account restrictions first."
        : "";
  async function confirm() {
    if (!supabase || pending || !row.access_ref || locked) return;
    save(true);
    report("");
    try {
      const { data, error } = await supabase
        .rpc("set_directory_access", {
          section,
          account_ref: row.access_ref,
          enable_access: !enabled,
        })
        .abortSignal(AbortSignal.timeout(20000));
      if (error || data !== !enabled) {
        report(
          error?.code === "42501"
            ? "You cannot change this account’s access."
            : "Refresh the table to check the current access before retrying.",
        );
        return;
      }
      dialog.current?.close();
      onSaved(
        (enabled ? "Disabled" : "Enabled") +
          " " +
          scope +
          " access for " +
          row.name +
          ".",
      );
    } catch {
      report("Connection interrupted. Refresh the table to check access.");
    } finally {
      save(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="accessSwitch"
        role="switch"
        aria-checked={enabled}
        aria-label={scope + " access for " + row.name}
        title={locked || action + " " + scope + " access"}
        disabled={!!locked || pending}
        onClick={() => {
          report("");
          dialog.current?.showModal();
        }}
      >
        <span className="switchTrack" />
        <span>{enabled ? "Enabled" : "Disabled"}</span>
      </button>
      <dialog
        ref={dialog}
        className="accessDialog switchDialog"
        aria-label={action + " " + scope + " access"}
        onCancel={(e) => {
          if (pending) e.preventDefault();
        }}
      >
        <h2>
          {action} {scope} access?
        </h2>
        <p>
          <strong>{row.name}</strong> {enabled ? "will lose" : "will regain"}{" "}
          access to the {scope}.{" "}
          {section === "admins"
            ? "Assigned roles will stay the same."
            : "Access to the other app won’t change."}
        </p>
        {error && <Feedback>{error}</Feedback>}
        <div className="editorFoot">
          <button
            type="button"
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending || !!error}
            className={enabled ? "primary disableConfirm" : "primary"}
            onClick={confirm}
          >
            {pending ? (
              <Busy>{enabled ? "Disabling…" : "Enabling…"}</Busy>
            ) : (
              action + " access"
            )}
          </button>
        </div>
      </dialog>
    </>
  );
}
