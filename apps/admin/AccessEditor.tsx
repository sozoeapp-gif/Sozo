import { Busy, Feedback } from "./Feedback";
import { useEffect, useRef, useState } from "react";
import type { AccessState } from "@sozo/types/database";
import { SwitchTrack } from "./SwitchTrack";
import { byPermission, permissionInfo } from "./permissionInfo";
import { supabase } from "./client";

export type EditorTarget = { kind: "role" | "user"; key?: string };
type Action =
  "create" | "edit" | "delete" | "assign" | "suspend" | "restore" | "provision";
const names: Record<Action, string> = {
  create: "Create role",
  edit: "Save changes",
  delete: "Delete role",
  assign: "Save roles",
  suspend: "Disable access",
  restore: "Restore access",
  provision: "Create user",
};

export function AccessEditor({
  target,
  onClose,
  onSaved,
}: {
  target: EditorTarget;
  onClose: () => void;
  onSaved: (message: string, roleKey?: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, set] = useState<AccessState>();
  const [keys, choose] = useState<string[]>([]);
  const [label, rename] = useState("");
  const [error, report] = useState("");
  const [saving, busy] = useState(false);
  const [confirm, ask] = useState<Action>();
  const isRole = target.kind === "role";
  const existing = !!target.key;
  const current = state?.roles?.find((r) => r.key === target.key);
  const action: Action = isRole
    ? existing
      ? "edit"
      : "create"
    : existing
      ? "assign"
      : "provision";
  const protectedUser = state?.member?.main === true;
  const title = protectedUser
    ? "Main Admin"
    : existing
      ? isRole
        ? "Edit role"
        : "Manage user"
      : names[action];
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    async function load() {
      try {
        const response = await supabase
          ?.rpc(
            "admin_access_state",
            !isRole && target.key ? { target_email: target.key } : {},
          )
          .abortSignal(controller.signal);
        if (!active) return;
        const data = response?.data;
        if (!data || response?.error || (!isRole && !data.owner)) throw Error();
        const role = data.roles?.find((r) => r.key === target.key);
        if (existing && (isRole ? !role : !data.member)) throw Error();
        set(data);
        rename(role?.label ?? "");
        choose(
          isRole
            ? (role?.permissions ?? ["dashboard.view"])
            : (data.member?.keys ?? []),
        );
      } catch {
        if (active)
          report("Unable to open this editor. Refresh and check your access.");
      } finally {
        clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
      el.close();
    };
  }, [target.key, isRole, existing]);
  const changed =
    JSON.stringify([...keys].sort()) !==
      JSON.stringify(
        [
          ...(isRole
            ? (current?.permissions ?? [])
            : (state?.member?.keys ?? [])),
        ].sort(),
      ) ||
    (isRole && label.trim() !== current?.label);
  const choices = isRole
    ? [...(state?.permissions ?? [])].sort(byPermission)
    : state?.roles;
  async function save(op: Action, form: HTMLFormElement) {
    if (!supabase || !state || saving) return;
    report("");
    if (!confirm) {
      ask(op);
      return;
    }
    busy(true);
    let savedKey: string | undefined;
    try {
      if (op === "provision") {
        const password = (
          form.elements.namedItem("password") as HTMLInputElement
        ).value;
        const { data, error } = await supabase.functions.invoke(
          "create-dashboard-user",
          {
            body: { email: label.trim(), password, roles: keys },
            signal: AbortSignal.timeout(20000),
          },
        );
        if (error || data?.message !== "User created.") {
          const details = await error?.context?.json?.().catch(() => null);
          report(
            details?.message ?? "Check the directory before trying again.",
          );
          return;
        }
      } else {
        const { data, error } = await supabase
          .rpc("manage_admin_access", {
            operation: op,
            target: target.key ?? "",
            title: label.trim(),
            selected: keys,
            expected: current
              ? { label: current.label, permissions: current.permissions }
              : (state.member ?? {}),
          })
          .abortSignal(AbortSignal.timeout(20000));
        if (data && (op === "create" || op === "edit")) savedKey = data;
        if (error) {
          report(
            error.code === "23505"
              ? "That role name is already in use."
              : error.code === "42501"
                ? "Your account cannot make this change."
                : error.code === "P0001"
                  ? error.message
                  : "Couldn’t save. Refresh to check the latest changes.",
          );
          return;
        }
      }
      onSaved(
        {
          create: "Role created.",
          edit: "Role updated.",
          delete: "Role deleted.",
          provision: "User created.",
          assign: "Roles saved.",
          suspend: "Dashboard access disabled.",
          restore: "Access restored.",
        }[op],
        savedKey,
      );
    } catch {
      report("Connection interrupted. Check the directory before retrying.");
    } finally {
      busy(false);
      ask(undefined);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="accessTitle"
      className={isRole ? "accessDialog roleDialog" : "accessDialog"}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save(confirm ?? action, e.currentTarget);
        }}
      >
        <div className="editorTitle">
          <h2 id="accessTitle">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            disabled={saving}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {!state && !error && <Busy>Loading access…</Busy>}
        {state && (
          <>
            <fieldset disabled={saving || !!confirm || protectedUser}>
              {isRole ? (
                <label>
                  Role name
                  <input
                    required
                    maxLength={60}
                    value={label}
                    onChange={(e) => rename(e.target.value)}
                    placeholder="Role name"
                  />
                </label>
              ) : existing ? (
                <>
                  <strong>{target.key}</strong>
                  {protectedUser && (
                    <div className="protectedUser">
                      This account is protected. Its Administrator access cannot
                      be disabled or removed.
                    </div>
                  )}
                </>
              ) : (
                <>
                  <label>
                    Email address
                    <input
                      type="email"
                      autoComplete="off"
                      required
                      maxLength={254}
                      value={label}
                      onChange={(e) => rename(e.target.value)}
                    />
                  </label>
                  <label>
                    Password
                    <input
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={12}
                      maxLength={72}
                      placeholder="At least 12 characters"
                    />
                  </label>
                  <small>
                    Creates a confirmed login immediately. No email will be
                    sent.
                  </small>
                </>
              )}
              <h3>
                {isRole ? "Permissions" : "Assigned roles"}
                {isRole && (
                  <small>
                    {keys.length} of {choices?.length} selected
                  </small>
                )}
              </h3>
              {choices?.map((item) => {
                const checked = keys.includes(item.key);
                const locked = isRole
                  ? item.key === "dashboard.view" ||
                    (target.key === "admin" &&
                      ["admins.view", "roles.manage"].includes(item.key)) ||
                    (!state.owner && !state.allowed.includes(item.key))
                  : item.key === "admin" && state.member?.self;
                return (
                  <label
                    key={item.key}
                    className={isRole ? "grant switchGrant" : "grant"}
                  >
                    <input
                      type="checkbox"
                      role={isRole ? "switch" : undefined}
                      checked={checked}
                      disabled={locked}
                      onChange={() =>
                        choose(
                          checked
                            ? keys.filter((k) => k !== item.key)
                            : [...keys, item.key],
                        )
                      }
                    />
                    <span>
                      {item.label}
                      {isRole && locked && (
                        <span className="requiredFlag">
                          {item.key === "dashboard.view" ||
                          target.key === "admin"
                            ? "Required"
                            : "Restricted"}
                        </span>
                      )}
                      <small>
                        {isRole
                          ? (permissionInfo[item.key]?.detail ?? item.key)
                          : state.roles
                              ?.find((r) => r.key === item.key)
                              ?.permissions.map(
                                (k) =>
                                  state.permissions?.find((p) => p.key === k)
                                    ?.label,
                              )
                              .join(" · ")}
                      </small>
                    </span>
                    {isRole && <SwitchTrack enabled={checked} />}
                  </label>
                );
              })}
            </fieldset>
            {confirm && (
              <div role="status" className="confirmBox">
                {names[confirm]} for{" "}
                <strong>{label.trim() || target.key}</strong>?{" "}
                {isRole && existing
                  ? "Changes apply to everyone assigned this role."
                  : ""}
                {confirm === "suspend"
                  ? "This blocks dashboard access and keeps the account and its roles."
                  : confirm === "restore"
                    ? "The user will regain access with the assigned roles."
                    : !isRole && keys.includes("admin")
                      ? " This role can manage other dashboard users."
                      : ""}
              </div>
            )}
          </>
        )}
        {error && <Feedback>{error}</Feedback>}
        <div className="editorFoot">
          {state &&
            !confirm &&
            existing &&
            isRole &&
            target.key !== "admin" &&
            current?.members === 0 && (
              <button
                type="button"
                className="danger"
                onClick={() => ask("delete")}
              >
                Delete role
              </button>
            )}

          <button
            type="button"
            disabled={saving}
            onClick={() => (confirm ? ask(undefined) : onClose())}
          >
            {confirm ? "Back" : protectedUser ? "Close" : "Cancel"}
          </button>
          {state && !protectedUser && (
            <button
              type="submit"
              className="primary"
              disabled={
                saving ||
                (!confirm &&
                  (!keys.length ||
                    (existing && !changed) ||
                    ((isRole || !existing) && !label.trim())))
              }
            >
              {saving ? (
                <Busy>
                  {confirm === "delete"
                    ? "Deleting role…"
                    : confirm === "create"
                      ? "Creating role…"
                      : confirm === "provision"
                        ? "Creating user…"
                        : "Saving changes…"}
                </Busy>
              ) : confirm === "suspend" ? (
                "Confirm disable"
              ) : confirm === "restore" ? (
                "Confirm restore"
              ) : confirm ? (
                "Confirm"
              ) : (
                names[action]
              )}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
