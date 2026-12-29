import { Busy, Feedback } from "./Feedback";
import { useState, type ReactNode } from "react";
import { Image } from "react-native";
import adminArt from "@sozo/ui/admin.webp";
import { useStaffAccess } from "./StaffAccess";
import { supabase } from "./client";

export default function StaffSignIn({
  children,
}: {
  children: (logout: () => void) => ReactNode;
}) {
  const { state, logout } = useStaffAccess();
  const [notice, notify] = useState("");
  async function signOut() {
    notify("Signed out.");
    await logout();
  }
  const [pending, busy] = useState(false);
  const [error, report] = useState("");
  const [visible, show] = useState(false);
  if (state === "in")
    return (
      <>
        {children(signOut)}
        {notice === "Signed in." && <Feedback success>{notice}</Feedback>}
      </>
    );
  return (
    <div className="adminLogin">
      {state === "out" && notice === "Signed out." && (
        <Feedback success>{notice}</Feedback>
      )}
      <div className="loginCard">
        <div className="loginArt">
          <Image
            source={adminArt}
            resizeMode="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        <div className="loginBody">
          <strong>Sozo</strong>
          <h1>Admin sign in</h1>
          {state === "checking" || state === "leaving" ? (
            <Busy>
              {state === "leaving" ? "Signing out…" : "Checking your account…"}
            </Busy>
          ) : state !== "out" ? (
            <>
              <Feedback>
                {state === "denied"
                  ? "This account doesn’t have dashboard access."
                  : "Couldn’t verify your session. Check your connection and try again."}
              </Feedback>
              <button className="loginAction" onClick={logout}>
                Back to sign in
              </button>
            </>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!supabase || pending) return;
                const form = e.currentTarget;
                const fields = new FormData(form);
                const email = String(fields.get("email")).trim();
                const password = String(fields.get("password"));
                if (!email || !password) return;
                busy(true);
                notify("");
                report("");
                show(false);
                try {
                  const result = await supabase.auth.signInWithPassword({
                    email,
                    password,
                  });
                  if (!result.error) notify("Signed in.");
                  else
                    report(
                      result.error.status === 429
                        ? "Too many attempts. Try again later."
                        : result.error.status === 400
                          ? "Check your email and password."
                          : "Couldn’t sign in. Please try again.",
                    );
                } catch {
                  report("Check your connection and try again.");
                } finally {
                  busy(false);
                }
              }}
            >
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="Email address"
                required
              />
              <label htmlFor="password">Password</label>
              <div className="passwordBox">
                <input
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Password"
                  required
                />
                <button
                  type="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => show(!visible)}
                >
                  {visible ? "Hide" : "Show"}
                </button>
              </div>
              {(!supabase || error) && (
                <Feedback>
                  {!supabase ? "Admin sign-in is not configured." : error}
                </Feedback>
              )}
              <button className="loginAction" disabled={!supabase || pending}>
                {pending ? <Busy>Signing in…</Busy> : "Sign in"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
