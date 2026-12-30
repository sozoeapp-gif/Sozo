import { Feedback, Loading } from "./Feedback";
import { useState, useEffect } from "react";
import { Icon } from "./Icon";
import type { DirectoryResult } from "@sozo/types/database";
import type { EditorTarget } from "./AccessEditor";
import { DateFilter, Pager, NoMatches, useTableWindow } from "./TableControls";
import { loadDirectory } from "./directoryPage";
import { PAGE_SIZE } from "./dateRange";
import {
  byPermission,
  permissionInfo,
  matchingPermission,
} from "./permissionInfo";
import "./roles.css";

type Role = NonNullable<DirectoryResult["roles"]>[number];
type View = "permissions" | "members" | "compare";
function Status({ granted }: { granted: boolean }) {
  return (
    <span className={"roleStatus " + (granted ? "yes" : "no")}>
      <Icon
        name={granted ? "ok" : "minus"}
        size={15}
        color={granted ? "#107051" : "#637184"}
      />
      {granted ? "Granted" : "Not granted"}
    </span>
  );
}
function RoleTable({
  role,
  manage,
  children,
}: {
  role?: Role;
  manage?: (email: string) => void;
  children?: (keys: string[]) => React.ReactNode;
}) {
  const control = useTableWindow();
  const { page, start_at, end_before, move } = control;
  const [data, set] = useState<DirectoryResult>();
  const [error, fail] = useState(false);
  const [retry, again] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    set(undefined);
    fail(false);
    async function load() {
      try {
        const response = await loadDirectory(
          role ? "admins" : "roles",
          "",
          page,
          start_at,
          end_before,
          controller.signal,
          role?.key ?? "compare",
          role?.label,
        );
        if (!current) return;
        if (!response.data || response.error || controller.signal.aborted)
          throw Error();
        const pages = Math.max(
          1,
          Math.ceil((response.data.total ?? 0) / PAGE_SIZE),
        );
        if (page > pages) {
          move(pages);
          return;
        }
        set(response.data);
      } catch {
        if (current) fail(true);
      } finally {
        clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [role, page, start_at, end_before, retry, move]);
  const rows = data?.rows ?? [];
  return (
    <>
      <div className="rangeBar">
        {!role && <h2>Compare permissions</h2>}
        <DateFilter
          field={role ? "Access granted" : "Role changed"}
          control={control}
        />
      </div>
      {error ? (
        <Feedback retry={() => again((v) => v + 1)}>
          Couldn’t load records.
        </Feedback>
      ) : !data ? (
        <Loading label={role ? "Loading members…" : "Comparing roles…"} />
      ) : data.missing_dates ? (
        <NoMatches control={control}>
          Role change dates require the latest database update.
        </NoMatches>
      ) : (
        <>
          {!data.total ? (
            <NoMatches control={control}>
              {role
                ? role.members
                  ? "No matching members in this period."
                  : "No members are assigned to this role."
                : "No recorded role changes in this period."}
            </NoMatches>
          ) : role ? (
            <ul className="roleRows">
              {rows.map((row, i) => (
                <li key={row.name ?? i}>
                  <span className="roleGlyph">
                    <Icon name="user" size={19} />
                  </span>
                  <div>
                    <strong>{row.name ?? "No email"}</strong>
                    <small>
                      {row.status === "Active"
                        ? "Enabled"
                        : row.status === "Revoked"
                          ? "Disabled"
                          : row.status}{" "}
                      · Access granted{" "}
                      {new Date(row.created_at).toLocaleDateString()}
                    </small>
                  </div>
                  {manage && row.name && (
                    <button
                      className="roleAction"
                      onClick={() => manage(row.name!)}
                    >
                      Manage
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            children?.(data.role_keys ?? [])
          )}
          <Pager control={control} total={data.total ?? 0} />
        </>
      )}
    </>
  );
}

export function Roles({
  result,
  owner,
  open,
  selected,
  select,
}: {
  result: DirectoryResult;
  owner: boolean;
  open: (target: EditorTarget) => void;
  selected: string;
  select: (key: string) => void;
}) {
  const [view, setView] = useState<View>("permissions");
  const [search, filter] = useState("");
  const roles = result.roles ?? [];
  const permissions = [...(result.permissions ?? [])].sort(byPermission);
  const role = roles.find((r) => r.key === selected) ?? roles[0];
  const visible = roles.filter(
    (r) =>
      r.label.toLowerCase().includes(search.toLowerCase().trim()) ||
      matchingPermission(r.permissions, permissions, search),
  );
  const canSeeMembers = result.allowed.includes("admins.view");
  const canEdit = (r: Role) =>
    owner ||
    (r.key !== "admin" &&
      r.permissions.every((p) => result.allowed.includes(p)));
  function choose(r: Role) {
    select(r.key);
    setView("permissions");
  }
  if (!role)
    return (
      <button className="primary" onClick={() => open({ kind: "role" })}>
        Create first role
      </button>
    );
  return (
    <div className="roleWorkspace">
      <section className="roleList" aria-label="Roles">
        <div className="roleToolbar">
          <h2>
            Roles <span>{roles.length}</span>
          </h2>
          <button className="primary" onClick={() => open({ kind: "role" })}>
            <Icon name="plus" color="#fff" size={16} />
            New role
          </button>
        </div>
        {roles.length > 0 && (
          <input
            aria-label="Find a role or permission"
            placeholder="Find a role or permission"
            type="search"
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
        )}
        <div className="roleChoices">
          {visible.map((r) => (
            <button
              key={r.key}
              aria-pressed={view !== "compare" && role.key === r.key}
              onClick={() => choose(r)}
            >
              <span className="roleGlyph">
                <Icon
                  name={r.key === "admin" ? "shield" : "user"}
                  color="#173553"
                  size={21}
                />
              </span>
              <span>
                <strong>{r.label}</strong>
                <small>
                  {r.members} {r.members === 1 ? "member" : "members"} ·{" "}
                  {r.permissions.length}{" "}
                  {r.permissions.length === 1 ? "permission" : "permissions"}
                </small>
              </span>
              <Icon name="right" size={15} color="#66778c" />
            </button>
          ))}
          {!visible.length && <small>No matching roles</small>}
        </div>
        {roles.length > 1 && (
          <button
            className="compareRoles"
            aria-pressed={view === "compare"}
            onClick={() =>
              setView(view === "compare" ? "permissions" : "compare")
            }
          >
            <Icon name={view === "compare" ? "back" : "list"} size={17} />
            {view === "compare" ? "Back to role" : "Compare roles"}
          </button>
        )}
      </section>
      {view === "compare" ? (
        <section className="rolePanel comparison">
          <RoleTable>
            {(keys) => {
              const matching = keys.flatMap((key) =>
                roles.filter((r) => r.key === key),
              );
              return (
                <div className="matrixScroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Permission</th>
                        {matching.map((r) => (
                          <th key={r.key}>
                            <button onClick={() => choose(r)}>
                              {r.label}
                              <Icon name="right" size={15} />
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {permissions.map((p) => (
                        <tr key={p.key}>
                          <th scope="row">{p.label}</th>
                          {matching.map((r) => (
                            <td key={r.key}>
                              <Status granted={r.permissions.includes(p.key)} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }}
          </RoleTable>
        </section>
      ) : (
        <section className="rolePanel" aria-label="Role details">
          <div className="roleHead">
            <span className="roleEmblem">
              <Icon
                name={role.key === "admin" ? "shield" : "user"}
                color="#fff"
                size={27}
              />
            </span>
            <div className="roleName">
              <h2>{role.label}</h2>
              <small>
                {role.key === "admin" ? "Built-in role" : "Custom role"} ·{" "}
                {role.permissions.length} of {permissions.length} permissions
                granted
              </small>
            </div>
            {canEdit(role) && (
              <button
                className="roleAction"
                onClick={() => open({ kind: "role", key: role.key })}
              >
                <Icon name="edit" size={16} color="#173553" />
                Edit role
              </button>
            )}
          </div>
          <div className="roleTabs">
            <button
              aria-pressed={view === "permissions"}
              onClick={() => setView("permissions")}
            >
              Permissions
            </button>
            {canSeeMembers && (
              <button
                aria-pressed={view === "members"}
                onClick={() => setView("members")}
              >
                Members <span>{role.members}</span>
              </button>
            )}
          </div>
          {view === "members" && canSeeMembers ? (
            <RoleTable
              key={role.key}
              role={role}
              manage={
                owner
                  ? (email) => open({ kind: "user", key: email })
                  : undefined
              }
            />
          ) : (
            <ul className="roleRows">
              {permissions.map((p) => (
                <li key={p.key}>
                  <span className="roleGlyph">
                    <Icon
                      name={permissionInfo[p.key]?.icon ?? "shield"}
                      color="#435a72"
                      size={19}
                    />
                  </span>
                  <div>
                    <strong>{p.label}</strong>
                    <small>{permissionInfo[p.key]?.detail ?? p.key}</small>
                  </div>
                  <Status granted={role.permissions.includes(p.key)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
