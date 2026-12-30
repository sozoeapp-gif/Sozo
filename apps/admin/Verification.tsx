import { useRef, useEffect, useState } from "react";
import type {
  ReviewRow,
  ReviewOutcome,
  Submission,
} from "@sozo/types/database";
import { supabase } from "./client";
import { Busy, Feedback, Loading } from "./Feedback";
import { DateFilter, Pager, NoMatches, useTableWindow } from "./TableControls";
import { PAGE_SIZE } from "./dateRange";
import { ManualImport, PromptGuide } from "./ManualImport";
import { Icon } from "./Icon";
import "./verification.css";

const labels = {
  pending: "Under review",
  correction: "Correction requested",
  approved: "Approved",
  rejected: "Rejected",
};
const time = (stamp: string) =>
  new Date(stamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
class AccessLost extends Error {}
async function request(
  operation: string,
  payload: object,
  signal?: AbortSignal,
) {
  if (!supabase) throw Error("Supabase is unavailable.");
  const { data, error } = await supabase
    .rpc("admin_driver_review", { operation, payload })
    .abortSignal(signal ?? AbortSignal.timeout(30000));
  if (error?.code === "42501")
    throw new AccessLost("You don’t have access to this review.");
  if (error?.code === "40001")
    throw Error(
      "The application or account changed. Close and refresh the queue.",
    );
  if (error?.code === "23505")
    throw Error(
      "This licence or registration is already linked to a driver. Check the documents.",
    );
  if (error?.code === "22023")
    throw Error(
      "Check the files and decision details, then refresh the application.",
    );
  if (error || !data)
    throw Error("Couldn’t confirm the result. Refresh before trying again.");
  return data;
}
type Props = {
  initialQuery?: string;
  period?: "This month" | "All dates";
  refresh: number;
  setLoading: (v: boolean) => void;
  allow: (v: string[]) => void;
  updated: (v: string) => void;
};
export function Verification({
  initialQuery,
  period,
  refresh,
  setLoading,
  allow,
  updated,
}: Props) {
  const control = useTableWindow(period);
  const { page, move, start_at, end_before } = control;
  const [query, search] = useState(initialQuery ?? "");
  const [filter, select] = useState("");
  const [tick, reload] = useState(0);
  const [error, report] = useState("");
  const [notice, notify] = useState("");
  const [rows, show] = useState<ReviewRow[]>();
  const [total, count] = useState(0);
  const [driver, open] = useState<ReviewRow>();
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    show(undefined);
    setLoading(true);
    report("");
    updated("");
    const timeout = setTimeout(() => controller.abort(), 20000);
    const timer = setTimeout(async () => {
      try {
        const data = await request(
          "list",
          {
            start_at,
            end_before,
            filter: filter || null,
            query: query.trim(),
            offset: (page - 1) * PAGE_SIZE,
          },
          controller.signal,
        );
        if (!current) return;
        if (!data.rows || !data.allowed || !data.as_of)
          throw Error("Unable to load applications.");
        if (!data.rows.length && page > 1) {
          move(1);
          return;
        }
        show(data.rows);
        count(data.total ?? 0);
        allow(data.allowed);
        updated(data.as_of);
      } catch (e) {
        if (current)
          report(
            e instanceof Error ? e.message : "Unable to load applications.",
          );
      } finally {
        if (current) setLoading(false);
        clearTimeout(timeout);
      }
    }, 220);
    return () => {
      current = false;
      controller.abort();
      clearTimeout(timeout);
      clearTimeout(timer);
    };
  }, [start_at, end_before, page, query, filter, tick, refresh]);
  return (
    <>
      {notice && <Feedback success>{notice}</Feedback>}
      <div className="tools directoryTools">
        <label>
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search driver or application ID"
            aria-label="Search applications"
            value={query}
            onChange={(e) => {
              move(1);
              search(e.target.value);
            }}
          />
        </label>
        <div className="directoryFilters">
          <DateFilter control={control} field="Submitted" />
          <div className="accessPicker docStatus">
            <select
              aria-label="Application status"
              value={filter}
              onChange={(e) => {
                move(1);
                select(e.target.value);
              }}
            >
              <option value="">All statuses</option>
              {Object.entries(labels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <Icon name="down" size={16} color="#173553" />
          </div>
          {rows && <PromptGuide />}
        </div>
      </div>
      {error ? (
        <Feedback retry={() => reload((n) => n + 1)}>{error}</Feedback>
      ) : !rows ? (
        <Loading label="Loading applications…" />
      ) : (
        <div className="sheet directoryFrame">
          <div className="directoryScroll">
            <table aria-label="Driver applications">
              <thead>
                <tr>
                  {[
                    "Driver",
                    "Application ID",
                    "Submission",
                    "Submitted",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">{r.name}</th>
                    <td title={r.id}>{r.id.slice(0, 8).toUpperCase()}</td>
                    <td>{r.attempt}</td>
                    <td>{time(r.submitted)}</td>
                    <td>
                      <span
                        className={
                          "badge " + (r.outcome === "approved" ? "good" : "")
                        }
                      >
                        {labels[r.outcome]}
                      </span>
                    </td>
                    <td>
                      <button
                        className="editLink"
                        onClick={() => {
                          open(r);
                          notify("");
                        }}
                      >
                        {r.outcome === "pending" ? "Review" : "View history"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && (
            <NoMatches control={control}>
              No applications match these filters.
            </NoMatches>
          )}
          <Pager control={control} total={total} />
        </div>
      )}
      {driver && (
        <ReviewDialog
          driver={driver}
          close={(message) => {
            open(undefined);
            if (message) notify(message);
            reload((n) => n + 1);
          }}
        />
      )}
    </>
  );
}

type Preview = { title: string; version: string; mime: string; url: string };
function ReviewDialog({
  driver,
  close,
}: {
  driver: ReviewRow;
  close: (message?: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [history, setHistory] = useState<Submission[]>([]);
  const [index, setIndex] = useState(0);
  const [preview, view] = useState<Preview>();
  const [busy, setBusy] = useState("");
  const [error, report] = useState("");
  const [ready, loaded] = useState(false);
  const [choice, choose] = useState<Exclude<ReviewOutcome, "pending">>();
  const [fix, flag] = useState("");
  const [reason, explain] = useState("");
  const [importing, openImport] = useState(false);
  const [confirm, confirming] = useState(false);
  const lock = useRef(false);
  const current = history[index];
  const pending = current?.outcome === "pending";
  const slots =
    current?.rules.flatMap((r) =>
      Object.entries(r.files).map(([side, file]) => ({
        title:
          r.name +
          (side === "single"
            ? ""
            : " · " + (side === "front" ? "Front" : "Back")),
        version: file.version,
      })),
    ) ?? [];
  const engine =
    current?.extraction?.details.vehicle.engine_cc?.toString() ?? "";
  const conditional =
    current?.rules.filter((r) => r.requirement === "conditional") ?? [];
  const missing = conditional.find(
    (r) => Number(engine) >= r.min_cc! && !Object.keys(r.files).length,
  );
  const allChecked =
    slots.length > 0 && slots.every((f) => current.checked.includes(f.version));
  const canApprove =
    !!current?.extraction?.mine &&
    allChecked &&
    (!conditional.length || (/^[1-9]\d{0,4}$/.test(engine) && !missing));
  const valid =
    choice === "approved"
      ? canApprove
      : !!choice && !!reason.trim() && (choice !== "correction" || !!fix);
  async function run(label: string, action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(label);
    report("");
    try {
      await action();
    } catch (e) {
      if (e instanceof AccessLost) {
        view(undefined);
        openImport(false);
        setHistory([]);
      }
      report(e instanceof Error ? e.message : "Unable to open this review.");
    } finally {
      setBusy("");
      lock.current = false;
    }
  }
  function load() {
    void run("Loading application…", async () => {
      const result = await request("detail", { id: driver.id });
      if (!result.history?.length) throw Error("No submissions found.");
      setHistory(result.history);
    });
  }
  useEffect(() => {
    ref.current?.showModal();
    load();
  }, []);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview],
  );
  function inspect(file: { version: string; title: string }) {
    void run("Opening file…", async () => {
      const { mime, content } = await request("file", {
        id: current.id,
        version: file.version,
      });
      if (
        !content ||
        !mime ||
        !["application/pdf", "image/jpeg", "image/png"].includes(mime)
      )
        throw Error("Unable to display this file.");
      const blob = new Blob(
        [Uint8Array.from(atob(content), (c) => c.charCodeAt(0))],
        { type: mime },
      );
      loaded(false);
      view({ ...file, mime, url: URL.createObjectURL(blob) });
    });
  }
  function check() {
    if (!preview || !ready) return;
    void run("Saving check…", async () => {
      const result = await request("check", {
        id: current.id,
        version: preview.version,
      });
      if (!result.ok) throw Error("Check was not confirmed.");
      setHistory((list) =>
        list.map((s) =>
          s.id === current.id
            ? { ...s, checked: [...s.checked, preview.version] }
            : s,
        ),
      );
      view(undefined);
    });
  }
  function decide() {
    if (!choice || !valid || !confirm) return;
    void run("Recording decision…", async () => {
      const result = await request("decide", {
        id: current.id,
        revision: current.extraction?.revision ?? 0,
        outcome: choice,
        reason: choice === "approved" ? null : reason.trim(),
        correction: choice === "correction" ? fix : null,
        cc: choice === "approved" && conditional.length ? Number(engine) : null,
      });
      if (!result.ok) throw Error("Refresh to verify the decision.");
      close(driver.name + " · " + labels[choice]);
    });
  }

  return (
    <dialog
      ref={ref}
      className={
        "accessDialog docDialog reviewDialog" +
        (importing ? " extractDialog" : "")
      }
      aria-labelledby="reviewTitle"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) {
          if (importing) openImport(false);
          else if (preview) view(undefined);
          else close();
        }
      }}
    >
      <div className="reviewStack">
        <div className="reviewLine">
          <div>
            <small>
              {preview
                ? "Document review"
                : pending
                  ? "Driver application"
                  : "Review history"}
            </small>
            <h2 id="reviewTitle">{driver.name}</h2>
          </div>
          <button disabled={!!busy} onClick={() => close()}>
            Close
          </button>
        </div>
        {error && (
          <Feedback retry={!current ? load : undefined}>{error}</Feedback>
        )}
        {busy && <Busy>{busy}</Busy>}
        {current && (
          <fieldset disabled={!!busy} className="reviewStack">
            {importing ? (
              <ManualImport
                current={current}
                slots={slots}
                cancel={() => {
                  openImport(false);
                  report("");
                }}
                read={async (version, signal) => {
                  try {
                    return await request(
                      "file",
                      { id: current.id, version },
                      signal,
                    );
                  } catch (e) {
                    if (e instanceof AccessLost) {
                      setHistory([]);
                      openImport(false);
                      report(e.message);
                    }
                    throw e;
                  }
                }}
                save={(details, owner_checked) => {
                  void run("Saving verified details…", async () => {
                    const result = await request("import", {
                      id: current.id,
                      revision: current.extraction?.revision ?? 0,
                      details,
                      owner_checked,
                      verified: true,
                    });
                    if (!result.extraction)
                      throw Error("Refresh before saving again.");
                    setHistory((list) =>
                      list.map((s) =>
                        s.id === current.id
                          ? { ...s, extraction: result.extraction }
                          : s,
                      ),
                    );
                    openImport(false);
                    confirming(false);
                    choose(undefined);
                    ref.current?.scrollTo(0, 0);
                  });
                }}
              />
            ) : preview ? (
              <>
                <strong>{preview.title}</strong>
                {preview.mime === "application/pdf" ? (
                  <iframe
                    title={preview.title}
                    src={preview.url}
                    onLoad={() => loaded(true)}
                  />
                ) : (
                  <img
                    alt={preview.title}
                    src={preview.url}
                    onLoad={() => loaded(true)}
                    onError={() =>
                      report(
                        "This image can’t be displayed. Request a clearer file.",
                      )
                    }
                  />
                )}
                <div className="reviewLine">
                  <button
                    onClick={() => {
                      view(undefined);
                      report("");
                    }}
                  >
                    Back to application
                  </button>
                  {pending && !current.checked.includes(preview.version) && (
                    <button
                      className="primary"
                      disabled={!ready}
                      onClick={check}
                    >
                      Mark checked
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                {history.length > 1 && (
                  <label>
                    Review history
                    <select
                      value={index}
                      onChange={(e) => {
                        setIndex(Number(e.target.value));
                        choose(undefined);
                        confirming(false);
                        report("");
                        flag("");
                        explain("");
                      }}
                    >
                      {history.map((s, i) => (
                        <option key={s.id} value={i}>
                          Submission {s.attempt} · {labels[s.outcome]} ·{" "}
                          {time(s.submitted)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="reviewLine">
                  <small>
                    Submission {current.attempt} · {time(current.submitted)}
                  </small>
                  <span
                    className={
                      "badge " + (current.outcome === "approved" ? "good" : "")
                    }
                  >
                    {labels[current.outcome]}
                  </span>
                </div>
                {current.decided && (
                  <div className="reviewNote">
                    <strong>
                      {
                        current.rules.find((r) => r.id === current.correction)
                          ?.name
                      }
                    </strong>
                    {current.reason && <p>{current.reason}</p>}
                    <small>
                      {time(current.decided)}{" "}
                      {current.cc && " · " + current.cc + " CC"}
                    </small>
                  </div>
                )}
                <div className="reviewLine">
                  <h3>Documents</h3>
                  <small>
                    {current.checked.length} of {slots.length} checked
                  </small>
                </div>
                <div>
                  {slots.map((f) => (
                    <button
                      key={f.version}
                      className="reviewFile"
                      onClick={() => inspect(f)}
                    >
                      <Icon name="doc" size={19} />
                      <span>{f.title}</span>
                      <small>
                        {current.checked.includes(f.version)
                          ? "Checked"
                          : "View"}
                      </small>
                      <Icon name="right" size={16} />
                    </button>
                  ))}
                </div>
                {current.rules
                  .filter((r) => !Object.keys(r.files).length)
                  .map((r) => (
                    <small key={r.id}>
                      {r.name} · Not supplied{" "}
                      {r.min_cc ? " · From " + r.min_cc + " CC" : ""}
                    </small>
                  ))}
                {(pending || current.extraction) && (
                  <div className="reviewLine reviewNote">
                    <div>
                      <strong>
                        {current.extraction
                          ? "Verified details"
                          : "Driver and vehicle details"}
                      </strong>
                      <div>
                        <small>
                          {current.extraction
                            ? current.extraction.details.driver.name +
                              " · " +
                              current.extraction.details.vehicle
                                .registration_number +
                              " · " +
                              engine +
                              " CC"
                            : "Import and compare the extracted details."}
                        </small>
                      </div>
                    </div>
                    <button
                      className="editLink"
                      onClick={() => {
                        openImport(true);
                        confirming(false);
                        report("");
                        ref.current?.scrollTo(0, 0);
                      }}
                    >
                      {!pending
                        ? "View details"
                        : current.extraction
                          ? "Review details"
                          : "Import JSON"}
                    </button>
                  </div>
                )}
                {pending && (
                  <>
                    <h3>Driver decision</h3>
                    {!canApprove && (
                      <small>
                        {!allChecked
                          ? "Open and mark each file checked before approval."
                          : missing
                            ? "Request " +
                              missing.name +
                              " for this engine capacity."
                            : current.extraction
                              ? "Review and save these details yourself before approval."
                              : "Import and verify the driver details before approval."}
                      </small>
                    )}
                    <div className="reviewChoices">
                      {(["approved", "correction", "rejected"] as const).map(
                        (key, i) => (
                          <button
                            key={key}
                            aria-pressed={choice === key}
                            disabled={key === "approved" && !canApprove}
                            onClick={() => {
                              choose(key);
                              confirming(false);
                              report("");
                            }}
                          >
                            {
                              [
                                "Approve driver",
                                "Request correction",
                                "Reject application",
                              ][i]
                            }
                          </button>
                        ),
                      )}
                    </div>
                    {choice === "correction" && (
                      <label>
                        Document to correct
                        <select
                          value={fix}
                          onChange={(e) => {
                            flag(e.target.value);
                            confirming(false);
                          }}
                        >
                          <option value="">Select document</option>
                          {current.rules.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {choice && choice !== "approved" && (
                      <label>
                        Message to driver
                        <textarea
                          rows={3}
                          maxLength={180}
                          placeholder="Explain what needs attention"
                          value={reason}
                          onChange={(e) => {
                            explain(e.target.value);
                            confirming(false);
                          }}
                        />
                      </label>
                    )}
                    {choice && (
                      <>
                        {confirm && (
                          <div className="reviewNote" role="status">
                            <strong>
                              {choice === "approved"
                                ? "Approve " + driver.name + "?"
                                : choice === "rejected"
                                  ? "Reject the application from " +
                                    driver.name +
                                    "?"
                                  : "Ask " +
                                    driver.name +
                                    " to replace " +
                                    current.rules.find((r) => r.id === fix)
                                      ?.name +
                                    "?"}
                            </strong>
                            <p>
                              {choice === "approved"
                                ? "This driver will be able to go online."
                                : reason.trim()}
                            </p>
                            This decision will be recorded and sent to the
                            driver’s inbox.
                          </div>
                        )}
                        <button
                          className="primary"
                          disabled={!valid}
                          onClick={() =>
                            confirm ? decide() : confirming(true)
                          }
                        >
                          {confirm ? "Confirm decision" : "Review decision"}
                        </button>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </fieldset>
        )}
      </div>
    </dialog>
  );
}
