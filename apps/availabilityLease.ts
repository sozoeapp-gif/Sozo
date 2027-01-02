export type Status = { online: boolean; mine: boolean };
export type BackgroundService = {
  confirm(): void;
  stop(): void;
  addListener(event: "heartbeat", callback: () => void): { remove(): void };
};

// A heartbeat can extend an existing lease, never create one. A second device
// can display Online but must not take over the original device's renewals.
export function availabilityLease(service: BackgroundService | null) {
  let owner = false;
  let running = false;
  let stopping = false;
  function clear() {
    if (running) service?.stop();
    running = owner = false;
  }
  return {
    stop() {
      stopping = true;
      clear();
    },
    accept(status: Status, explicitOnline: boolean) {
      if (!status.online || explicitOnline) stopping = false;
      if (!status.online || !status.mine || stopping) {
        clear();
        return false;
      }
      owner = true;
      if (service) {
        try {
          service.confirm();
          running = true;
        } catch {
          // Android can reject a startup if the activity already left the screen.
          // Keep foreground polling available and retry on resume.
          running = false;
        }
      }
      return running;
    },
    clear,
    next() {
      return owner ? "heartbeat" : "status";
    },
    nativeTick() {
      return running && owner;
    },
  };
}
