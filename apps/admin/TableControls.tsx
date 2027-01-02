import { useState, useEffect, useRef } from "react";
import { Icon } from "./Icon";
import { preset, presets, bounds, PAGE_SIZE, type Range } from "./dateRange";
import "./tableControls.css";
export function useTableWindow(
  initial: "This month" | "All dates" = "This month",
) {
  const [range, set] = useState(() => preset(initial));
  const [page, move] = useState(1);
  const { start_at, end_before } = bounds(range);
  function change(next: Range) {
    set(next);
    move(1);
  }
  useEffect(() => {
    if (range.label === "Custom" || range.label === "All dates") return;
    const label = range.label;
    const tick = () => {
      const newRange = preset(label);
      if (newRange.to !== range.to) change(newRange);
    };
    const timer = setInterval(tick, 30000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [range]);
  return { range, change, page, move, start_at, end_before };
}
type Controls = ReturnType<typeof useTableWindow>;
const display = (v: string) =>
  new Date(v + "T00:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function DateFilter({
  control,
  field,
}: {
  control: Controls;
  field: string;
}) {
  const { range, change } = control;
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, set] = useState(range);
  const invalid =
    !draft.from ||
    !draft.to ||
    draft.from > draft.to ||
    draft.from.length !== 10 ||
    draft.to.length !== 10;
  const name =
    range.label === "Custom"
      ? display(range.from) +
        (range.from === range.to ? "" : " – " + display(range.to))
      : range.label;
  function apply(r: Range) {
    change(r);
    dialog.current?.close();
  }
  return (
    <div className="dateFilter">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          set(range);
          dialog.current?.showModal();
        }}
      >
        <Icon name="calendar" color="#173553" size={18} />
        <span>
          {field} <b>{name}</b>
        </span>
        <Icon name="down" size={15} />
      </button>
      <dialog
        ref={dialog}
        aria-label={field + " date range"}
        className="dateDialog"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!invalid) apply({ ...draft, label: "Custom" });
          }}
        >
          <div className="editorTitle">
            <h2>{field}</h2>
            <button
              type="button"
              aria-label="Close date range"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div className="presets">
            {presets.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={draft.label === label}
                onClick={() => apply(preset(label))}
              >
                {label}
              </button>
            ))}
          </div>
          <h3>Custom range</h3>
          <div className="dateInputs">
            {(["from", "to"] as const).map((key) => (
              <label key={key}>
                {key === "from" ? "From" : "To"}
                <input
                  type="date"
                  required
                  min="0001-01-01"
                  max="9999-12-31"
                  value={draft[key]}
                  onChange={(e) =>
                    set({ ...draft, label: "Custom", [key]: e.target.value })
                  }
                />
              </label>
            ))}
          </div>
          <small>
            {invalid
              ? "Select a start date on or before the end date."
              : "Both dates are included, in your local time."}
          </small>
          <div className="dateActions">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" className="primary" disabled={invalid}>
              Apply dates
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
export function Pager({
  control,
  total,
}: {
  control: Pick<Controls, "page" | "move">;
  total: number;
}) {
  const { page, move } = control;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <footer className="tablePager">
      <small aria-live="polite">
        {total
          ? (page - 1) * PAGE_SIZE + 1 + "–" + Math.min(total, page * PAGE_SIZE)
          : "0"}{" "}
        of {total} · {PAGE_SIZE} per page
      </small>
      <div>
        <button
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => move(page - 1)}
        >
          <Icon name="left" size={17} />
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => move(page + 1)}
        >
          <Icon name="right" size={17} />
        </button>
      </div>
    </footer>
  );
}
export function NoMatches({
  control,
  children,
}: {
  control: Controls;
  children: React.ReactNode;
}) {
  return (
    <div className="dateEmpty">
      {children}
      {control.range.label !== "All dates" && (
        <button onClick={() => control.change(preset("All dates"))}>
          Show all dates
        </button>
      )}
    </div>
  );
}
