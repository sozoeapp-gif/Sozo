import { useEffect, useState } from "react";
import { supabase } from "./client";

export function useStaffAccess() {
  const [state, set] = useState<
    "checking" | "leaving" | "out" | "in" | "denied" | "error"
  >(supabase ? "checking" : "out");
  useEffect(() => {
    const db = supabase;
    if (!db) return;
    let version = 0;
    let active = false;
    let checking = false;
    let userId: string | undefined;
    let accessToken: string | undefined;
    async function verify(id: number) {
      if (!db || id !== version) return;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      checking = true;
      try {
        const { data, error } = await db
          .rpc("has_admin_permission", {
            requested_permission: "dashboard.view",
          })
          .abortSignal(controller.signal);
        if (id !== version) return;
        if (error || typeof data !== "boolean") {
          active = false;
          set("error");
          return;
        }
        active = data;
        set(data ? "in" : "denied");
      } catch {
        if (id === version) {
          active = false;
          set("error");
        }
      } finally {
        clearTimeout(timeout);
        if (id === version) checking = false;
      }
    }
    function recheck() {
      if (active && !checking && !document.hidden) void verify(version);
    }
    const interval = setInterval(recheck, 15000);
    document.addEventListener("visibilitychange", recheck);
    window.addEventListener("focus", recheck);
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event, session) => {
      // Supabase repeats SIGNED_IN when a tab becomes visible. The focus
      // and visibility handlers already check permission for that session.
      const sameUser = session && session.user.id === userId;
      if (
        event === "SIGNED_IN" &&
        sameUser &&
        session.access_token === accessToken &&
        (active || checking)
      )
        return;
      const refreshing = event === "TOKEN_REFRESHED" && sameUser && active;
      userId = session?.user.id;
      accessToken = session?.access_token;
      const id = ++version;
      active = false;
      checking = !!session;
      if (!session) {
        set("out");
        return;
      }
      if (!refreshing) set("checking");
      // Schedule outside the auth callback so the SDK can release its session lock.
      setTimeout(() => void verify(id), 0);
    });
    return () => {
      version++;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", recheck);
      window.removeEventListener("focus", recheck);
      subscription.unsubscribe();
    };
  }, []);
  async function logout() {
    set("leaving");
    try {
      const result = await supabase?.auth.signOut({ scope: "local" });
      set(result?.error ? "error" : "out");
    } catch {
      set("error");
    }
  }
  return { state, logout };
}
