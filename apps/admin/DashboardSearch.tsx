import { useEffect, useRef, useState } from "react";
import type { DirectorySection } from "@sozo/types/database";
import { Icon } from "./Icon";
import { Feedback, Loading } from "./Feedback";
import { loadDirectory } from "./directoryPage";
import { matchingPermission } from "./permissionInfo";
import { supabase } from "./client";
import { latestDocument, matchesDate, preset } from "./dateRange";
import { useTableWindow } from "./TableControls";
import "./search.css";

type Section =
  Exclude<DirectorySection, "overview"> | "verification" | "documents";
export type Destination = {
  section: Section;
  value: string;
  period: "This month" | "All dates";
};
const categories = [
  {
    id: "customers",
    title: "Customers",
    icon: "user",
    permission: "customers.view",
  },
  {
    id: "drivers",
    title: "Drivers",
    icon: "truck",
    permission: "drivers.view",
  },
  {
    id: "admins",
    title: "Administrators",
    icon: "shield",
    permission: "admins.view",
  },
  {
    id: "roles",
    title: "Roles & permissions",
    icon: "gear",
    permission: "roles.manage",
  },
  {
    id: "verification",
    title: "Verification",
    icon: "shield",
    permission: "applications.review",
  },
  {
    id: "documents",
    title: "Documents",
    icon: "doc",
    permission: "documents.manage",
  },
] as const;
type Category = (typeof categories)[number];
type Result = { title: string; detail: string; value: string };
type Group = { category: Category; items: Result[]; total: number };
async function suggestions(
  category: Category,
  query: string,
  signal: AbortSignal,
  start_at: string | null,
  end_before: string | null,
): Promise<Group> {
  if (category.id === "documents") {
    if (!supabase) throw Error();
    const { data, error } = await supabase
      .rpc("admin_document_rules", {})
      .abortSignal(signal);
    if (error || !data?.allowed.includes(category.permission)) throw Error();
    const items = data.rows
      .filter(
        (r) =>
          matchesDate(r.updated_at, start_at, end_before) &&
          r.name.toLowerCase().includes(query.toLowerCase()),
      )
      .sort(latestDocument)
      .map((r) => ({
        title: r.name,
        value: r.name,
        detail:
          (r.enabled ? "Enabled" : "Disabled") +
          " · " +
          (r.min_cc
            ? "From " + r.min_cc + " CC"
            : r.requirement === "required"
              ? "Required"
              : "Optional"),
      }));
    return { category, items, total: items.length };
  }
  if (category.id === "verification") {
    if (!supabase) throw Error();
    const { data, error } = await supabase
      .rpc("admin_driver_review", {
        operation: "list",
        payload: {
          include_drivers: true,
          query,
          start_at,
          end_before,
          offset: 0,
        },
      })
      .abortSignal(signal);
    if (error || !data?.allowed?.includes(category.permission)) throw Error();
    const items = (data.rows ?? []).map((r) => ({
      title: r.name,
      value: r.id ?? r.name,
      detail:
        (r.id ? r.id.slice(0, 8).toUpperCase() + " · " : "") +
        {
          not_submitted: "Not submitted",
          approved: "Approved",
          pending: "Under review",
          rejected: "Rejected",
          correction: "Correction requested",
        }[r.outcome],
    }));
    return { category, items, total: data.total ?? items.length };
  }
  const { data, error } = await loadDirectory(
    category.id,
    category.id === "roles" ? "" : query,
    1,
    start_at,
    end_before,
    signal,
  );
  if (error || !data || !data.allowed.includes(category.permission))
    throw Error();
  if (category.id === "roles") {
    const items = (data.roles ?? [])
      .filter(
        (role) =>
          !role.changed_at ||
          matchesDate(role.changed_at, start_at, end_before),
      )
      .map((role) => ({
        ...role,
        match: matchingPermission(
          role.permissions,
          data.permissions ?? [],
          query,
        ),
      }))
      .filter(
        (role) =>
          role.label.toLowerCase().includes(query.toLowerCase()) || role.match,
      )
      .map((role) => ({
        title: role.label,
        value: role.key,
        detail: role.match
          ? "Permission · " + role.match.label
          : role.members +
            " " +
            (role.members === 1 ? "member" : "members") +
            " · " +
            role.permissions.length +
            (role.permissions.length === 1 ? " permission" : " permissions"),
      }));
    return { category, items, total: items.length };
  }
  const items = (data.rows ?? []).map((row) => ({
    title: row.name || "Unnamed account",
    value: row.name ?? query,
    detail: [
      row.phone_end ? "•••• " + row.phone_end : "",
      row.roles?.join(", "),
      row.status === "Active"
        ? "Enabled"
        : row.status === "Revoked"
          ? "Disabled"
          : row.status,
    ]
      .filter(Boolean)
      .join(" · "),
  }));
  return { category, items, total: data.total ?? items.length };
}

export function DashboardSearch({
  allowed,
  onPick,
}: {
  allowed: string[] | null;
  onPick: (target: Destination) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<Section | "all">("all");
  const [input, type] = useState("");
  const [retry, again] = useState(0);
  const [groups, setGroups] = useState<Group[]>();
  const [failed, fail] = useState<string[]>([]);
  const {
    range,
    change: changePeriod,
    start_at,
    end_before,
  } = useTableWindow();
  const period = range.label === "All dates" ? "All dates" : "This month";
  const query = input.trim();
  const available = categories.filter((c) => allowed?.includes(c.permission));
  const permissions = available.map((c) => c.id).join(",");
  function launch() {
    if (!permissions || document.querySelector("dialog[open]")) return;
    setGroups(undefined);
    fail([]);
    setScope("all");
    changePeriod(preset("This month"));
    type("");
    setOpen(true);
    dialog.current?.showModal();
    field.current?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        permissions &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        launch();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [permissions]);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const selected = categories.filter(
      (c) =>
        permissions.split(",").includes(c.id) &&
        (scope === "all" || scope === c.id),
    );
    setGroups(undefined);
    fail([]);
    results.current?.scrollTo(0, 0);
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 12000);
    const timer = setTimeout(
      async () => {
        const batches = await Promise.allSettled(
          selected.map((c) =>
            suggestions(c, query, controller.signal, start_at, end_before),
          ),
        );
        clearTimeout(timeout);
        if (!active) return;
        setGroups(
          batches.flatMap((b) => (b.status === "fulfilled" ? [b.value] : [])),
        );
        fail(
          batches.flatMap((b, i) =>
            b.status === "rejected" ? [selected[i].title] : [],
          ),
        );
      },
      query ? 240 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timeout);
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, scope, retry, permissions, start_at, end_before]);
  function choose(section: Section, value: string) {
    dialog.current?.close();
    onPick({ section, value, period });
  }
  function change(next: typeof scope) {
    setScope(next);
    field.current?.focus();
  }
  const total = groups?.reduce((n, g) => n + g.total, 0) ?? 0;
  return (
    <>
      <button
        className="searchLaunch"
        aria-label="Search dashboard"
        aria-haspopup="dialog"
        disabled={!permissions}
        onClick={launch}
      >
        <Icon name="search" size={19} color="#173553" />
        <span>Search dashboard…</span>
        <kbd>Ctrl</kbd>
        <kbd>K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search dashboard"
        className="searchModal"
        onClose={() => {
          setOpen(false);
          setGroups(undefined);
          type("");
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          const buttons = Array.from(
            results.current?.querySelectorAll<HTMLButtonElement>("button") ??
              [],
          );
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter" && e.target === field.current) {
            e.preventDefault();
            buttons.find((b) => b.classList.contains("searchHit"))?.click();
            return;
          }
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          const index = buttons.indexOf(e.target as HTMLButtonElement);
          if (
            (index === 0 ||
              (index === 1 &&
                buttons[0]?.classList.contains("searchPeriod"))) &&
            e.key === "ArrowUp"
          )
            field.current?.focus();
          else
            buttons[
              index < 0
                ? e.key === "ArrowUp"
                  ? buttons.length - 1
                  : Math.max(
                      0,
                      buttons.findIndex((b) =>
                        b.classList.contains("searchHit"),
                      ),
                    )
                : index + (e.key === "ArrowDown" ? 1 : -1)
            ]?.focus();
        }}
      >
        <div className="searchBody">
          <div className="searchLine">
            <div className="searchField" onClick={() => field.current?.focus()}>
              <Icon name="search" size={22} color="#173553" />
              <input
                ref={field}
                aria-label="Search dashboard records"
                placeholder={
                  {
                    all: "Name, email, permission, application or document",
                    customers: "Customer name",
                    drivers: "Driver name",
                    admins: "Admin email",
                    roles: "Role or permission",
                    verification: "Driver or application ID",
                    documents: "Document name",
                  }[scope]
                }
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                value={input}
                maxLength={100}
                onChange={(e) => type(e.target.value)}
              />
              {input && (
                <button
                  onClick={() => {
                    type("");
                    field.current?.focus();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <button
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="searchScopes" role="group" aria-label="Search in">
            <button
              aria-pressed={scope === "all"}
              onClick={() => change("all")}
            >
              All
            </button>
            {available.map((c) => (
              <button
                key={c.id}
                aria-pressed={scope === c.id}
                onClick={() => change(c.id)}
              >
                <Icon name={c.icon} color="currentColor" size={16} />
                {c.id === "admins" ? (
                  <>
                    <span className="fullScope">Administrators</span>
                    <span className="shortScope">Admins</span>
                  </>
                ) : (
                  c.title
                )}
              </button>
            ))}
          </div>
          <div className="searchResults" ref={results}>
            {failed.length > 0 && (
              <Feedback retry={() => again((v) => v + 1)}>
                Couldn’t search {failed.join(", ")}.
              </Feedback>
            )}
            {!open ? null : !groups ? (
              <Loading label="Searching…" />
            ) : (
              <>
                <div className="searchSummary" role="status">
                  <strong>
                    {query
                      ? total + " " + (total === 1 ? "match" : "matches")
                      : "Suggestions"}
                  </strong>
                  <button
                    className="searchPeriod"
                    aria-label={"Search period · " + period}
                    title={
                      period === "All dates"
                        ? "Limit to this month"
                        : "Include all dates"
                    }
                    onClick={() => {
                      changePeriod(
                        preset(
                          period === "All dates" ? "This month" : "All dates",
                        ),
                      );
                      field.current?.focus();
                    }}
                  >
                    <Icon name="calendar" size={15} color="currentColor" />
                    {period}
                    <Icon name="down" size={14} color="currentColor" />
                  </button>
                </div>
                {!total && !failed.length && (
                  <div className="searchEmpty">
                    <Icon name="search" size={28} />
                    <h2>{query ? "No matches found" : "No records yet"}</h2>
                    {query && (
                      <small>Try a shorter name or a different category.</small>
                    )}
                  </div>
                )}
                <div
                  className={
                    groups.filter((g) => g.total > 0).length > 1
                      ? "resultGrid multiple"
                      : "resultGrid"
                  }
                >
                  {groups.map(({ category: c, items, total: count }) => {
                    const shown = items.slice(
                      0,
                      scope === "all" ? 4 : items.length,
                    );
                    return (
                      count > 0 && (
                        <section className="searchGroup" key={c.id}>
                          <div className="searchGroupTitle">
                            <h2>
                              {c.title} <small>{count}</small>
                            </h2>
                            {count > shown.length && (
                              <button
                                onClick={() =>
                                  scope === "all"
                                    ? change(c.id)
                                    : choose(c.id, query)
                                }
                              >
                                View all {count}
                              </button>
                            )}
                          </div>
                          {shown.map((item, i) => {
                            const start = query
                              ? item.title
                                  .toLowerCase()
                                  .indexOf(query.toLowerCase())
                              : -1;
                            return (
                              <button
                                key={i}
                                className="searchHit"
                                onClick={() => choose(c.id, item.value)}
                              >
                                <span className="searchGlyph">
                                  <Icon
                                    name={c.icon}
                                    size={19}
                                    color="#173553"
                                  />
                                </span>
                                <span>
                                  {start < 0 ? (
                                    item.title
                                  ) : (
                                    <>
                                      {item.title.slice(0, start)}
                                      <mark>
                                        {item.title.slice(
                                          start,
                                          start + query.length,
                                        )}
                                      </mark>
                                      {item.title.slice(start + query.length)}
                                    </>
                                  )}
                                  <small>{item.detail}</small>
                                </span>
                                <Icon name="right" size={16} color="#59687a" />
                              </button>
                            );
                          })}
                        </section>
                      )
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <div className="searchTips">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> Navigate
            </span>
            <span>
              <kbd>Enter</kbd> Open
            </span>
            <span>
              <kbd>Esc</kbd> Close
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
