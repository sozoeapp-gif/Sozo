import { Busy, Feedback, Loading } from "../Feedback";
import { useEffect, useState, useRef } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Icon } from "../Icon";
import type { DirectoryResult, DirectorySection } from "@sozo/types/database";
import { AccessSwitch } from "../AccessSwitch";
import { AccessEditor, type EditorTarget } from "../AccessEditor";
import StaffSignIn from "../StaffSignIn";
import { supabase } from "../client";
import "./dashboard.css";
import { DateFilter, Pager, NoMatches, useTableWindow } from "../TableControls";
import { loadAccounts, type AccessFilter } from "../directoryPage";
import { PAGE_SIZE } from "../dateRange";
import { Roles } from "../Roles";
import { Verification } from "../Verification";
import { Documents } from "../Documents";
import { DashboardSearch, type Destination } from "../DashboardSearch";

const pages = [
  {
    id: "overview",
    title: "Dashboard",
    icon: "home",
    permission: "dashboard.view",
  },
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
] as const;
const date = (v: string | null) =>
  v
    ? new Date(v).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function Entry() {
  return <StaffSignIn>{(logout) => <Dashboard logout={logout} />}</StaffSignIn>;
}
function Dashboard({ logout }: { logout: () => void }) {
  const { section } = useLocalSearchParams();
  const active = pages.find((p) => p.id === section) ?? pages[0];
  const [allowed, allow] = useState<string[] | null>(null);
  const [jump, setJump] = useState<{ target: Destination; sequence: number }>();
  const [refresh, reload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stamp, updated] = useState("");
  const [expanded, setExpanded] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [screenError, setScreenError] = useState(false);
  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  async function toggleScreen() {
    setScreenError(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setScreenError(true);
    }
  }
  function go(id: DirectorySection | "documents" | "verification") {
    setJump(undefined);
    router.setParams({ section: id });
  }
  const visible = pages.filter(
    (p) => !allowed || allowed.includes(p.permission),
  );
  return (
    <div className={expanded ? "desk" : "desk sidebarClosed"}>
      <aside id="adminNavigation" hidden={!expanded}>
        <div className="brand">
          Sozo <span>Admin</span>
        </div>
        <nav aria-label="Administration">
          {visible.map((p) => (
            <button
              key={p.id}
              aria-current={active.id === p.id ? "page" : undefined}
              onClick={() => go(p.id)}
            >
              <Icon
                name={p.icon}
                size={19}
                color={active.id === p.id ? "#fff" : "#173553"}
              />
              {p.title}
            </button>
          ))}
        </nav>
        <button className="exit" onClick={logout}>
          <Icon name="back" size={18} />
          Sign out
        </button>
      </aside>
      <main>
        <header>
          <div className="pageHeading">
            <button
              className="layoutControl"
              aria-controls="adminNavigation"
              aria-expanded={expanded}
              aria-label={expanded ? "Close sidebar" : "Open sidebar"}
              title={expanded ? "Close sidebar" : "Open sidebar"}
              onClick={() => setExpanded((v) => !v)}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="2.5" y="4" width="19" height="16" rx="3" />
                <path d="M9 4v16" />
                <path d={expanded ? "m16 9-3 3 3 3" : "m14 9 3 3-3 3"} />
              </svg>
            </button>
            <h1>{active.title}</h1>
          </div>
          <DashboardSearch
            allowed={allowed}
            onPick={(target) => {
              setJump((prev) => ({
                target,
                sequence: (prev?.sequence ?? 0) + 1,
              }));
              router.setParams({ section: target.section });
            }}
          />
          <div className="actions">
            {stamp && (
              <small>
                Updated{" "}
                {new Date(stamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            )}
            <button disabled={loading} onClick={() => reload((r) => r + 1)}>
              {loading ? <Busy>Refresh</Busy> : "Refresh"}
            </button>
            <button
              className="layoutControl"
              title={fullscreen ? "Exit full screen" : "Full screen"}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              onClick={toggleScreen}
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d={
                    fullscreen
                      ? "M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6"
                      : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"
                  }
                />
              </svg>
            </button>
          </div>
        </header>
        {screenError && (
          <Feedback>
            Full screen is unavailable. Try your browser’s full-screen command.
          </Feedback>
        )}
        {active.id === "verification" ? (
          <Verification
            key={jump?.target.section === "verification" ? jump.sequence : 0}
            initialQuery={
              jump?.target.section === "verification"
                ? jump.target.value
                : undefined
            }
            period={
              jump?.target.section === "verification"
                ? jump.target.period
                : undefined
            }
            refresh={refresh}
            setLoading={setLoading}
            allow={allow}
            updated={updated}
          />
        ) : active.id === "documents" ? (
          <Documents
            key={jump?.target.section === "documents" ? jump.sequence : 0}
            initialQuery={
              jump?.target.section === "documents"
                ? jump.target.value
                : undefined
            }
            period={
              jump?.target.section === "documents"
                ? jump.target.period
                : undefined
            }
            refresh={refresh}
            setLoading={setLoading}
            allow={allow}
            updated={updated}
          />
        ) : (
          <Directory
            key={
              active.id +
              (jump?.target.section === active.id ? jump.sequence : "")
            }
            target={
              jump?.target.section === active.id ? jump.target : undefined
            }
            id={active.id}
            refresh={refresh}
            setLoading={setLoading}
            allow={allow}
            updated={updated}
            go={go}
          />
        )}
      </main>
    </div>
  );
}
function Directory({
  target,
  id,
  refresh,
  setLoading,
  allow,
  updated,
  go,
}: {
  target?: Destination;
  id: DirectorySection;
  refresh: number;
  setLoading: (v: boolean) => void;
  allow: (p: string[]) => void;
  updated: (v: string) => void;
  go: (id: DirectorySection) => void;
}) {
  const [selected, select] = useState(
    target?.section === "roles" ? target.value : "admin",
  );
  const [edit, open] = useState<EditorTarget>();
  const [version, reload] = useState(0);
  const [notice, setNotice] = useState({ id: 0, text: "" });
  const lastRefresh = useRef(refresh);
  function notify(text: string) {
    setNotice((prev) => ({ id: prev.id + 1, text }));
  }
  const [mainEmail, setMainEmail] = useState<string | null>(null);
  const [owner, setOwner] = useState(false);
  const initialQuery = target && target.section !== "roles" ? target.value : "";
  const [input, type] = useState(initialQuery);
  const [query, search] = useState(initialQuery);
  const [accessFilter, filterAccess] = useState<AccessFilter>("all");
  const control = useTableWindow(
    target?.period ?? (id === "drivers" ? "All dates" : "This month"),
  );
  const { page, move, start_at, end_before } = control;
  const [result, show] = useState<DirectoryResult | null>(null);
  const [message, report] = useState("");
  const listing = id !== "overview" && id !== "roles";
  useEffect(() => {
    const t = setTimeout(() => {
      search(input.trim());
      move(1);
    }, 300);
    return () => clearTimeout(t);
  }, [input]);
  useEffect(() => {
    let current = true;
    let inFlight: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setLoading(true);
    show(null);
    report("");
    updated("");
    async function load() {
      if (!current || inFlight) return;
      clearTimeout(timer);
      const controller = new AbortController();
      inFlight = controller;
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        if (!supabase) throw Error();
        const { data, error } = await loadAccounts(
          id,
          query,
          page,
          start_at,
          end_before,
          controller.signal,
          accessFilter,
        );
        if (!current) return;
        if (error?.code === "42501") {
          report("You don’t have access to this page.");
          return;
        }
        if (!data || error) throw Error();
        if (page > 1 && (page - 1) * PAGE_SIZE >= (data.total ?? 0)) {
          move(Math.max(1, Math.ceil((data.total ?? 0) / PAGE_SIZE)));
          return;
        }
        if (
          (id === "admins" || id === "roles") &&
          data.allowed.includes("roles.manage")
        ) {
          const access = await supabase
            .rpc("admin_access_state", {})
            .abortSignal(controller.signal);
          if (!current) return;
          if (access.error || !access.data) throw Error();
          setOwner(!!access.data.owner);
          setMainEmail(access.data?.main_email ?? null);
        } else setOwner(false);
        if (controller.signal.aborted) throw Error();
        report("");
        show(data);
        if (lastRefresh.current !== refresh) notify("Page refreshed.");
        allow(data.allowed);
        updated(data.as_of);
      } catch {
        if (current)
          report(
            "Couldn’t load this page from Supabase. Select Refresh to try again.",
          );
      } finally {
        if (current) {
          lastRefresh.current = refresh;
          setLoading(false);
        }
        clearTimeout(timeout);
        inFlight = undefined;
        if (current && id === "drivers")
          timer = setTimeout(refreshDrivers, 5000);
      }
    }
    // Refresh in place without resetting filters, scroll or an open access dialog.
    function refreshDrivers() {
      if (document.hidden) return;
      if (document.querySelector("dialog[open]")) {
        clearTimeout(timer);
        timer = setTimeout(refreshDrivers, 5000);
        return;
      }
      void load();
    }
    if (id === "drivers")
      document.addEventListener("visibilitychange", refreshDrivers);
    void load();
    return () => {
      current = false;
      document.removeEventListener("visibilitychange", refreshDrivers);
      clearTimeout(timer);
      inFlight?.abort();
    };
  }, [
    id,
    query,
    accessFilter,
    page,
    refresh,
    setLoading,
    allow,
    updated,
    version,
    start_at,
    end_before,
    move,
  ]);
  return (
    <>
      {edit && (
        <AccessEditor
          target={edit}
          onClose={() => open(undefined)}
          onSaved={(msg, roleKey) => {
            if (roleKey) select(roleKey);
            open(undefined);
            notify(msg);
            move(1);
            type("");
            search("");
            reload((v) => v + 1);
          }}
        />
      )}
      {notice.text && (
        <Feedback success key={notice.id}>
          {notice.text}
        </Feedback>
      )}{" "}
      {listing && (
        <div className="tools directoryTools">
          <label>
            {input.trim() !== query ? (
              <Busy>Searching…</Busy>
            ) : (
              <Icon name="search" size={18} />
            )}
            <input
              type="search"
              maxLength={100}
              placeholder={
                id === "admins" ? "Search by email" : "Search by name"
              }
              aria-label={"Search " + id}
              value={input}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <div className="directoryFilters">
            <DateFilter
              control={control}
              field={id === "admins" ? "Access granted" : "Profile created"}
            />
            <div className="accessPicker" data-value={accessFilter}>
              <select
                aria-label="Filter by access"
                value={accessFilter}
                onChange={(e) => {
                  filterAccess(e.target.value as AccessFilter);
                  move(1);
                }}
              >
                <option value="all">All access</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
              <Icon name="down" size={16} color="#173553" />
            </div>
            {id === "admins" && owner && result && (
              <button
                className="primary"
                onClick={() => open({ kind: "user" })}
              >
                + New user
              </button>
            )}
          </div>
        </div>
      )}
      {message ? (
        <Feedback retry={() => reload((v) => v + 1)}>{message}</Feedback>
      ) : !result ? (
        <Loading
          label={
            listing
              ? "Loading " + (id === "admins" ? "administrators" : id) + "…"
              : id === "roles"
                ? "Loading roles and permissions…"
                : "Loading dashboard…"
          }
        />
      ) : id === "overview" ? (
        <section className="overview">
          <h2>Accounts & access</h2>
          <div className="cards">
            {pages
              .filter((p) => p.id !== "documents" && p.id !== "verification")
              .filter((p) => result.counts?.[p.id] !== undefined)
              .map((p) => (
                <button key={p.id} onClick={() => go(p.id)}>
                  <span className="tileIcon">
                    <Icon name={p.icon} size={23} color="#173553" />
                  </span>
                  <span>{p.id === "roles" ? "Roles" : p.title}</span>
                  <strong>{result.counts?.[p.id]}</strong>
                  <Icon name="right" size={18} />
                </button>
              ))}
          </div>
          <small>People who use both mobile apps appear in both totals.</small>
        </section>
      ) : id === "roles" ? (
        <Roles
          selected={selected}
          select={select}
          result={result}
          owner={owner}
          open={open}
        />
      ) : (
        <>
          <div className="sheet directoryFrame">
            <div className="directoryScroll">
              <table>
                <thead>
                  <tr>
                    <th>{id === "admins" ? "Email" : "Name"}</th>
                    <th>{id === "admins" ? "Roles" : "Phone ending"}</th>
                    {id === "drivers" && (
                      <>
                        <th title="Refreshes every 5 seconds">Availability</th>
                        <th>Application</th>
                      </>
                    )}
                    <th>Account</th>
                    <th>
                      {id === "admins" ? "Access granted" : "Profile created"}
                    </th>
                    <th>{id === "admins" ? "Last sign-in" : "Last seen"}</th>
                    <th scope="col" className="actionCell">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows?.map((r, i) => (
                    <tr key={r.access_ref ?? i}>
                      <th scope="row">
                        {r.name || "—"}
                        {id === "admins" &&
                          (r.protected ||
                            (mainEmail && r.name === mainEmail)) && (
                            <small className="mainAdminTag">
                              Main Admin · Protected
                            </small>
                          )}
                      </th>
                      <td>
                        {id === "admins"
                          ? r.roles?.join(", ") || "No role"
                          : r.phone_end
                            ? "•••• " + r.phone_end
                            : "—"}
                      </td>
                      {id === "drivers" && (
                        <>
                          <td>
                            <span
                              className={
                                "driverPresence" + (r.online ? " isOnline" : "")
                              }
                            >
                              {r.online === undefined
                                ? "Unavailable"
                                : r.online
                                  ? "Online"
                                  : "Offline"}
                            </span>
                          </td>
                          <td className="application">{r.application}</td>
                        </>
                      )}
                      <td>
                        <span
                          className={
                            r.status === "Active" ? "badge good" : "badge"
                          }
                        >
                          {id === "admins" && r.status === "Revoked"
                            ? "Disabled"
                            : r.status}
                        </span>
                      </td>
                      <td>{date(r.created_at)}</td>
                      <td>{date(r.last_seen)}</td>
                      <td className="actionCell">
                        <div className="rowActions">
                          {id === "admins" && owner && (
                            <button
                              className="editLink"
                              disabled={!r.name}
                              onClick={() =>
                                open({ kind: "user", key: r.name ?? undefined })
                              }
                            >
                              {r.protected ? "View access" : "Manage"}
                            </button>
                          )}
                          <AccessSwitch
                            row={r}
                            section={id}
                            onSaved={(message) => {
                              notify(message);
                              reload((v) => v + 1);
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!result.rows?.length && (
              <NoMatches control={control}>
                {accessFilter !== "all"
                  ? "No accounts match these filters."
                  : query
                    ? "No accounts match this search and date range."
                    : control.range.label === "All dates"
                      ? "No accounts to show."
                      : id === "admins"
                        ? "No access granted in this period."
                        : "No profiles created in this period."}
              </NoMatches>
            )}
            <Pager control={control} total={result.total ?? 0} />
          </div>
        </>
      )}
    </>
  );
}
