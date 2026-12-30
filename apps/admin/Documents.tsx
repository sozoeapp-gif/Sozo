import { useState, useRef, useEffect } from "react";
import type { DocumentResult, DocumentRule } from "@sozo/types/database";
import { supabase } from "./client";
import { Busy, Feedback, Loading } from "./Feedback";
import { SwitchTrack } from "./SwitchTrack";
import { Icon } from "./Icon";
import { DateFilter, Pager, NoMatches, useTableWindow } from "./TableControls";
import { PAGE_SIZE, latestDocument, matchesDate } from "./dateRange";
import "./documents.css";

const sides = {
  single: "Single file",
  front: "Front only",
  back: "Back only",
  both: "Front and back",
};
const formats = {
  either: "Images or PDF",
  images: "JPG or PNG",
  pdf: "PDF only",
};
const needs = {
  required: "Required",
  optional: "Optional",
  conditional: "By engine capacity",
};
type Props = {
  initialQuery?: string;
  period?: "This month" | "All dates";
  refresh: number;
  setLoading: (v: boolean) => void;
  allow: (p: string[]) => void;
  updated: (v: string) => void;
};

export function Documents({
  initialQuery,
  period,
  refresh,
  setLoading,
  allow,
  updated,
}: Props) {
  const [rows, setRows] = useState<DocumentRule[]>();
  const [error, report] = useState("");
  const [notice, notify] = useState("");
  const [query, search] = useState(initialQuery ?? "");
  const [filter, status] = useState("all");
  const [draft, edit] = useState<DocumentRule>();
  const [saving, save] = useState(false);
  const [retry, reload] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const control = useTableWindow(period);
  const { move, start_at, end_before } = control;
  function receive(data: DocumentResult) {
    setRows(data.rows);
    allow(data.allowed);
    updated(data.as_of);
  }
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let current = true;
    setRows(undefined);
    report("");
    updated("");
    setLoading(true);
    async function load() {
      try {
        if (!supabase) throw Error();
        const { data, error } = await supabase
          .rpc("admin_document_rules", {})
          .abortSignal(controller.signal);
        if (!current) return;
        if (error?.code === "42501") {
          report("You don’t have access to document settings.");
          return;
        }
        if (error || !data) throw Error();
        receive(data);
      } catch {
        if (current) report("Couldn’t load document settings from Supabase.");
      } finally {
        clearTimeout(timeout);
        if (current) setLoading(false);
      }
    }
    void load();
    return () => {
      current = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [refresh, retry]);
  function open(row: DocumentRule) {
    notify("");
    report("");
    edit(row);
    modal.current?.showModal();
  }
  function close() {
    modal.current?.close();
    edit(undefined);
    report("");
  }
  async function submit(row: DocumentRule) {
    if (!supabase || saving) return;
    const name = row.name.trim().replace(/\s+/g, " ");
    if (!name) {
      report("Enter a document name.");
      return;
    }
    save(true);
    setLoading(true);
    report("");
    notify("");
    try {
      const { data, error } = await supabase
        .rpc("admin_document_rules", { change: { ...row, name } })
        .abortSignal(AbortSignal.timeout(15000));
      if (error?.code === "23505")
        return report("A document with this name already exists.");
      if (error?.code === "40001")
        return report(
          "Another administrator changed this rule. Close and refresh before editing.",
        );
      if (error?.code === "42501") {
        setRows(undefined);
        close();
        return report("You no longer have permission to manage documents.");
      }
      if (error || !data) throw Error();
      receive(data);
      close();
      notify(name + (row.id ? " updated." : " added."));
      if (!row.id) {
        move(1);
        search("");
        status("all");
      }
    } catch {
      report("Couldn’t confirm the change. Refresh before trying again.");
    } finally {
      save(false);
      setLoading(false);
    }
  }
  const filtered = (rows ?? [])
    .filter(
      (r) =>
        r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (filter === "all" || r.enabled === (filter === "enabled")) &&
        matchesDate(r.updated_at, start_at, end_before),
    )
    .sort(latestDocument);
  const page = Math.min(
    control.page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
  );
  const start = (page - 1) * PAGE_SIZE;
  return (
    <>
      {notice && <Feedback success>{notice}</Feedback>}
      {error && !draft && (
        <Feedback retry={() => reload((n) => n + 1)}>{error}</Feedback>
      )}
      {!rows ? (
        !error && <Loading label="Loading documents…" />
      ) : (
        <>
          <div className="tools directoryTools">
            <label>
              <Icon name="search" size={18} />
              <input
                type="search"
                placeholder="Search documents"
                aria-label="Search documents"
                value={query}
                onChange={(e) => {
                  move(1);
                  search(e.target.value);
                }}
              />
            </label>
            <div className="directoryFilters">
              <DateFilter control={control} field="Last updated" />
              <div className="accessPicker docStatus" data-value={filter}>
                <select
                  aria-label="Document status"
                  value={filter}
                  onChange={(e) => {
                    status(e.target.value);
                    move(1);
                  }}
                >
                  <option value="all">All statuses</option>
                  <option value="enabled">Enabled</option>
                  <option value="disabled">Disabled</option>
                </select>
                <Icon name="down" size={16} color="#173553" />
              </div>
              <button
                className="primary"
                disabled={saving}
                onClick={() =>
                  open({
                    id: null,
                    revision: 0,
                    name: "",
                    position: Math.min(
                      9999,
                      Math.max(0, ...rows.map((r) => r.position)) + 1,
                    ),
                    requirement: "required",
                    min_cc: null,
                    enabled: true,
                    sides: "single",
                    formats: "either",
                  })
                }
              >
                + New document
              </button>
            </div>
          </div>
          <div className="sheet directoryFrame">
            <div className="directoryScroll">
              <table aria-label="Driver document requirements">
                <thead>
                  <tr>
                    {[
                      "Order",
                      "Document",
                      "Requirement",
                      "Upload",
                      "Formats",
                      "Action",
                    ].map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(start, start + PAGE_SIZE).map((r) => (
                    <tr key={r.id}>
                      <td>{r.position}</td>
                      <th scope="row">
                        {r.name}
                        <small>
                          Updated {new Date(r.updated_at!).toLocaleDateString()}
                        </small>
                      </th>
                      <td>
                        <span
                          className={
                            r.requirement === "required"
                              ? "badge good"
                              : "badge"
                          }
                        >
                          {r.min_cc
                            ? "From " + r.min_cc.toLocaleString() + " CC"
                            : needs[r.requirement]}
                        </span>
                      </td>
                      <td>{sides[r.sides]}</td>
                      <td>{formats[r.formats]}</td>
                      <td>
                        <div className="docActions">
                          <button
                            className="docEdit"
                            title={"Edit " + r.name}
                            aria-label={"Edit " + r.name}
                            disabled={saving}
                            onClick={() => open(r)}
                          >
                            <Icon name="edit" size={18} color="#173553" />
                          </button>
                          <button
                            role="switch"
                            aria-label={"Enable " + r.name}
                            className="accessSwitch"
                            aria-checked={r.enabled}
                            disabled={saving}
                            onClick={() =>
                              void submit({ ...r, enabled: !r.enabled })
                            }
                          >
                            <SwitchTrack enabled={r.enabled} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!filtered.length && (
              <NoMatches control={control}>
                No documents match these filters.
              </NoMatches>
            )}
            <Pager control={{ ...control, page }} total={filtered.length} />
          </div>
        </>
      )}
      <dialog
        className="accessDialog docDialog"
        ref={modal}
        aria-labelledby="documentTitle"
        onCancel={(e) => {
          e.preventDefault();
          if (!saving) close();
        }}
      >
        {draft && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit(draft);
            }}
          >
            <div className="editorTitle">
              <h2 id="documentTitle">
                {draft.id ? "Edit document" : "New document"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={close}
              >
                ×
              </button>
            </div>
            <fieldset disabled={saving}>
              <label>
                Document name
                <input
                  autoFocus
                  required
                  maxLength={80}
                  value={draft.name}
                  placeholder="Enter document name"
                  onChange={(e) => edit({ ...draft, name: e.target.value })}
                />
              </label>
              <div className="docGrid">
                <label>
                  Requirement
                  <select
                    value={draft.requirement}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        requirement: e.target
                          .value as DocumentRule["requirement"],
                        min_cc: e.target.value === "conditional" ? 3000 : null,
                      })
                    }
                  >
                    {Object.entries(needs).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Display order
                  <input
                    type="number"
                    required
                    min={1}
                    max={9999}
                    value={draft.position || ""}
                    onChange={(e) =>
                      edit({ ...draft, position: Number(e.target.value) })
                    }
                  />
                </label>
              </div>
              {draft.requirement === "conditional" && (
                <label>
                  Required from (CC, inclusive)
                  <input
                    type="number"
                    required
                    min={1}
                    max={99999}
                    value={draft.min_cc ?? ""}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        min_cc: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </label>
              )}
              <div className="docGrid">
                <label>
                  Upload sides
                  <select
                    value={draft.sides}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        sides: e.target.value as DocumentRule["sides"],
                      })
                    }
                  >
                    {Object.entries(sides).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  File formats
                  <select
                    value={draft.formats}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        formats: e.target.value as DocumentRule["formats"],
                      })
                    }
                  >
                    {Object.entries(formats).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <small>
                {draft.sides === "both"
                  ? "Two files, one per side."
                  : "One file."}{" "}
                {draft.formats === "either" ? "JPG, PNG or PDF." : ""}
              </small>
              <label className="grant switchGrant">
                <input
                  type="checkbox"
                  role="switch"
                  checked={draft.enabled}
                  onChange={(e) =>
                    edit({ ...draft, enabled: e.target.checked })
                  }
                />
                <span>Available for driver registration</span>
                <SwitchTrack enabled={draft.enabled} />
              </label>
              {error && <div role="alert">{error}</div>}
              <div className="editorFoot">
                <button type="button" onClick={close}>
                  Cancel
                </button>
                <button className="primary" type="submit">
                  {saving ? (
                    <Busy>Saving…</Busy>
                  ) : draft.id ? (
                    "Save changes"
                  ) : (
                    "Add document"
                  )}
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </dialog>
    </>
  );
}
