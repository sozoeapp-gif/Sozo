// The enclosing button or checkbox owns focus and exposes its checked state.
export function SwitchTrack({ enabled }: { enabled: boolean }) {
  return (
    <span className="switchTrack" data-on={enabled} aria-hidden="true">
      <span>{enabled ? "Enabled" : "Disabled"}</span>
    </span>
  );
}
