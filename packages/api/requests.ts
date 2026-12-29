import type { Role } from "@sozo/types";

const messages = {
  unavailable: "This preview isn't connected.",
  offline: "You're offline. Reconnect and try again.",
  network: "Check your connection and try again.",
  timeout: "The request timed out. Try again.",
  session: "Your session has expired. Sign in again.",
  denied: "You don't have permission for this action.",
  invalid: "Check the information you entered.",
  missing: "This item is no longer available.",
  conflict: "This item has changed. Refresh before continuing.",
  limited: "Too many requests. Wait before trying again.",
  server: "The service is temporarily unavailable.",
  pending: "Already submitting. Please wait.",
  uncertain:
    "We couldn't confirm the result. Check its status before trying again.",
  cancelled: "Request cancelled.",
  unknown: "Something went wrong.",
};
type Code = keyof typeof messages;
type Operation<Client, T> = (
  client: Client,
  signal: AbortSignal,
) => PromiseLike<{ data: T; error: unknown; status?: number }>;
type Options = {
  timeoutMs?: number;
  report?: (event: {
    role: Role;
    code: Code;
    operation: "read" | "write";
  }) => void;
};
function failure(code: Code) {
  return { ok: false as const, code, message: messages[code] };
}

function classify(error: unknown, status?: number): Code {
  const e = error as {
    status?: number;
    code?: string;
    name?: string;
    message?: string;
  } | null;
  const http = status ?? e?.status;
  if (
    e?.name === "AbortError" ||
    (http === 0 && /^AbortError:/.test(String(e?.message)))
  )
    return "cancelled";
  if (e?.name === "TimeoutError" || http === 408 || http === 504)
    return "timeout";
  if (e?.code === "invalid_credentials") return "invalid";
  if (
    http === 401 ||
    [
      "auth/user-token-expired",
      "auth/invalid-user-token",
      "auth/user-disabled",
      "auth/user-not-found",
    ].includes(e?.code ?? "") ||
    e?.code === "PGRST301" ||
    e?.code === "session_expired" ||
    e?.code === "refresh_token_not_found"
  )
    return "session";
  if (http === 403 || e?.code === "42501") return "denied";
  if (http === 404) return "missing";
  if (http === 409 || e?.code === "23505") return "conflict";
  if (http === 429) return "limited";
  if (http === 400 || http === 422) return "invalid";
  if (http !== undefined && http >= 500) return "server";
  if (
    http === 0 ||
    (e?.name === "TypeError" &&
      /failed to fetch|fetch failed|network request failed|load failed/i.test(
        String(e.message),
      ))
  )
    return "network";
  return "unknown";
}

export function createRequests<Client>(
  role: Role,
  client: Client | null,
  options: Options = {},
) {
  const writes = new Map<string, "pending" | "uncertain">();
  const offline = () =>
    typeof navigator !== "undefined" && navigator.onLine === false;

  async function attempt<T>(
    connected: Client,
    operation: Operation<Client, T>,
  ) {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject({ name: "TimeoutError" });
          controller.abort();
        }, options.timeoutMs ?? 15000);
      });
      const result = await Promise.race([
        operation(connected, controller.signal),
        timeout,
      ]);
      if (
        result.error != null ||
        (result.status !== undefined &&
          (result.status < 200 || result.status >= 300))
      ) {
        return failure(classify(result.error, result.status));
      }
      if (!("data" in result) || result.error !== null)
        return failure("unknown");
      return { ok: true as const, data: result.data };
    } catch (error) {
      return failure(classify(error));
    } finally {
      clearTimeout(timer);
    }
  }

  async function run<T>(operation: Operation<Client, T>, key?: string) {
    if (!client) return failure("unavailable");
    if (key !== undefined) {
      const state = writes.get(key);
      if (state) return failure(state);
    }
    if (offline()) return failure("offline");
    if (key !== undefined) writes.set(key, "pending");
    let result = await attempt(client, operation);
    if (
      key === undefined &&
      !result.ok &&
      ["network", "timeout", "server"].includes(result.code)
    ) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      result = offline()
        ? failure("offline")
        : await attempt(client, operation);
    }
    if (key !== undefined) {
      if (
        !result.ok &&
        ["network", "timeout", "server", "cancelled", "unknown"].includes(
          result.code,
        )
      ) {
        writes.set(key, "uncertain");
      } else {
        writes.delete(key);
      }
    }
    if (result.ok) return result;
    // Report only fixed labels. Never forward payloads, URLs, tokens or raw errors.
    try {
      options.report?.({
        role,
        code: result.code,
        operation: key === undefined ? "read" : "write",
      });
    } catch {
      // A reporting failure must not change the request outcome.
    }
    return key !== undefined && writes.get(key) === "uncertain"
      ? failure("uncertain")
      : result;
  }
  return {
    read: <T>(operation: Operation<Client, T>) => run(operation),
    write: async <T>(key: string, operation: Operation<Client, T>) =>
      typeof key === "string" && key.trim()
        ? run(operation, key.trim())
        : failure("invalid"),
    // Only after a server status check confirms that no write took effect.
    confirmNotSaved(key: string) {
      if (writes.get(key) === "uncertain") writes.delete(key);
    },
  };
}
