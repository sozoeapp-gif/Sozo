import { supabase } from "./client";
import { PAGE_SIZE } from "./dateRange";
import type { DirectorySection, DirectoryResult } from "@sozo/types/database";

export async function loadDirectory(
  section: DirectorySection,
  query: string,
  page: number,
  start_at: string | null,
  end_before: string | null,
  signal: AbortSignal,
  member?: string,
  memberLabel?: string,
) {
  if (!supabase) throw Error();
  const args = { section, search_text: query, page_number: page };
  if (section === "overview" || (section === "roles" && !member))
    return supabase.rpc("admin_directory", args).abortSignal(signal);
  const response = await supabase
    .rpc("admin_directory_page", {
      ...args,
      start_at,
      end_before,
      member_role: section === "admins" ? member : undefined,
    })
    .abortSignal(signal);
  if (response.error?.code !== "PGRST202") return response;

  // Compatibility with projects still on 00430. Never substitute data for denied requests.
  const data: DirectoryResult = { allowed: [], as_of: "", rows: [], total: 0 };
  for (let n = 1; !signal.aborted; n++) {
    const legacy = await supabase
      .rpc("admin_directory", { ...args, page_number: n })
      .abortSignal(signal);
    if (legacy.error || !legacy.data) return legacy;
    const batch = legacy.data;
    data.allowed = batch.allowed;
    data.as_of = batch.as_of;
    if (section === "roles") {
      const keys = (batch.roles ?? []).map((r) => r.key);
      data.missing_dates = !!start_at;
      data.role_keys = keys.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
      data.total = keys.length;
      break;
    }
    const records = batch.rows ?? [];
    for (const row of records) {
      if (
        member &&
        (row.status === "Revoked" ||
          !row.roles?.includes(memberLabel ?? member))
      )
        continue;
      if (
        start_at &&
        end_before &&
        (Date.parse(row.created_at) < Date.parse(start_at) ||
          Date.parse(row.created_at) >= Date.parse(end_before))
      )
        continue;
      const offset = data.total ?? 0;
      if (offset >= (page - 1) * PAGE_SIZE && offset < page * PAGE_SIZE)
        data.rows?.push(row);
      data.total = offset + 1;
    }
    if (!records.length || n * 15 >= (batch.total ?? 0)) break;
  }
  return { data, error: null };
}

export type AccessFilter = "all" | "enabled" | "disabled";

// The hosted directory applies search and dates before paging. Count matches
// across those pages and retain only the requested window.
export async function loadAccounts(
  section: DirectorySection,
  query: string,
  page: number,
  start: string | null,
  end: string | null,
  signal: AbortSignal,
  filter: AccessFilter,
) {
  if (filter === "all")
    return loadDirectory(section, query, page, start, end, signal);
  const rows: NonNullable<DirectoryResult["rows"]> = [];
  const offset = (page - 1) * PAGE_SIZE;
  let total = 0;
  for (let n = 1; ; n++) {
    signal.throwIfAborted();
    const result = await loadDirectory(section, query, n, start, end, signal);
    if (result.error || !result.data) return result;
    const batch = result.data.rows ?? [];
    for (const row of batch) {
      if ((row.status === "Active") !== (filter === "enabled")) continue;
      if (total >= offset && rows.length < PAGE_SIZE) rows.push(row);
      total++;
    }
    if (!batch.length || n * PAGE_SIZE >= (result.data.total ?? 0))
      return { data: { ...result.data, rows, total }, error: null };
  }
}
