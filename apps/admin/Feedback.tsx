import { useEffect, useState, type ReactNode } from "react";
import "./feedback.css";

export function Busy({ children }: { children: ReactNode }) {
  return (
    <span className="busyLabel" role="status">
      <span className="busyRing" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div className="loadPanel">
      <Busy>{label}</Busy>
      <div aria-hidden="true" className="loadRows">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Feedback({
  children,
  success = false,
  retry,
}: {
  children: ReactNode;
  success?: boolean;
  retry?: () => void;
}) {
  const [closing, close] = useState(false);
  const [hidden, hide] = useState(false);
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (!success || hidden || paused) return;
    const timer = setTimeout(
      () => (closing ? hide(true) : close(true)),
      closing ? 200 : 4500,
    );
    return () => clearTimeout(timer);
  }, [success, hidden, closing, paused]);
  if (hidden) return null;
  return (
    <div
      className={
        "feedback " +
        (success ? "toastOK" : "toastError") +
        (closing ? " leaving" : "")
      }
      role={success ? "status" : "alert"}
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
      onFocus={() => pause(true)}
      onBlur={() => pause(false)}
    >
      <span className="feedbackMark" aria-hidden="true">
        {success ? "✓" : "!"}
      </span>
      <span>{children}</span>
      {retry && (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
      {success && (
        <button type="button" aria-label="Dismiss" onClick={() => hide(true)}>
          ×
        </button>
      )}
    </div>
  );
}
