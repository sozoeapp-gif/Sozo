import type { createAppClient } from "./client";
import type { MobileRole } from "./destination";
import type { CenterOperation, CenterResult } from "../types/database";
import { createRequests } from "./requests";
export type CenterCall = (
  operation: CenterOperation,
  payload?: object,
) => Promise<CenterResult>;
export function mobileCenter(
  role: MobileRole,
  client: Pick<NonNullable<ReturnType<typeof createAppClient>>, "rpc"> | null,
): CenterCall {
  return async (operation, payload = {}) => {
    const req = createRequests(role, client, { timeoutMs: 15000 });
    const run = (db: NonNullable<typeof client>, signal: AbortSignal) =>
      db
        .rpc("mobile_center", { app_name: role, operation, payload })
        .abortSignal(signal);
    const result = await (["detail", "photo", "cases", "inbox"].includes(
      operation,
    ) ||
    (operation === "preferences" && !Object.keys(payload).length)
      ? req.read(run)
      : req.write(operation, run));
    if (!result.ok) throw Error(result.message);
    if (!result.data) throw Error("No response. Refresh and try again.");
    return result.data;
  };
}
