type Action = "select" | "signOut";
type State = {
  pending: Action | "checking" | null;
  slow: boolean;
  failure: string;
  signOutError: string;
};
const idle: State = {
  pending: null,
  slow: false,
  failure: "",
  signOutError: "",
};

// One operation per app, even if Android Back unmounts the sign-in screen.
export function createAuthFlow(
  select: (checking: () => void) => Promise<void>,
  disconnect: () => Promise<void>,
  message: (error: unknown) => string,
) {
  let state = idle;
  const listeners = new Set<() => void>();
  function publish(next: State) {
    state = next;
    listeners.forEach((listener) => listener());
  }
  async function run(action: Action) {
    if (state.pending) return;
    publish({ ...idle, pending: action });
    let timer: ReturnType<typeof setTimeout> | undefined;
    let minimum: Promise<void> | undefined;
    let active = true;
    function checking() {
      if (!active || minimum) return;
      publish({ ...idle, pending: "checking" });
      // Match the gallery transition without delaying the Firebase request.
      minimum = new Promise((resolve) => setTimeout(resolve, 850));
      timer = setTimeout(() => publish({ ...state, slow: true }), 12000);
    }
    let next = idle;
    try {
      if (action === "select") await select(checking);
      else await disconnect();
    } catch (error) {
      const failure = message(error);
      if (failure)
        next =
          action === "select"
            ? { ...idle, failure }
            : {
                ...idle,
                signOutError: "Could not sign out. Please try again.",
              };
    } finally {
      active = false;
      clearTimeout(timer);
      if (minimum) await minimum;
      publish(next);
    }
  }
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    snapshot: () => state,
    run,
    dismiss() {
      if (!state.pending) publish(idle);
    },
  };
}
