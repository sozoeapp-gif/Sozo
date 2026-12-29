// Supabase Edge Function. The service credential stays inside the runtime.
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (status: number, message: string) =>
  Response.json({ message }, { status, headers });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply(405, "POST required");
  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return reply(401, "Sign in again.");
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const caller = {
    Authorization: authorization,
    apikey: key,
    "Content-Type": "application/json",
  };
  try {
    const auth = await fetch(url + "/auth/v1/user", { headers: caller });
    if (!auth.ok) return reply(401, "Sign in again.");
    const actor = (await auth.json()).id;
    const check = await fetch(url + "/rest/v1/rpc/admin_access_state", {
      method: "POST",
      headers: caller,
      body: "{}",
    });
    if (!check.ok) return reply(403, "Administrator access required.");
    const access = await check.json();
    if (!actor || !access.owner || !access.allowed.includes("admins.view"))
      return reply(403, "Administrator access required.");
    const input = await req.json();
    const email = String(input.email || "")
      .trim()
      .toLowerCase();
    const { password, roles } = input;
    if (
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      email.length > 254 ||
      typeof password !== "string" ||
      password.trim().length < 12 ||
      new TextEncoder().encode(password).length > 72 ||
      !Array.isArray(roles) ||
      !roles.length ||
      roles.length > 100 ||
      new Set(roles).size !== roles.length ||
      roles.some((k) => !access.roles.some((r: { key: string }) => r.key === k))
    )
      return reply(400, "Check the email, password and selected roles.");
    // The database trigger creates membership and assignments in this same transaction.
    const created = await fetch(url + "/auth/v1/admin/users", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + service,
        apikey: service,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        app_metadata: { sozo_provision: { actor, roles } },
      }),
    });
    if (created.ok) return reply(201, "User created.");
    if (created.status === 422 || created.status === 400)
      return reply(
        400,
        "Email already registered or password rejected. Check the account before retrying.",
      );
    return reply(
      502,
      "Could not create the user. Refresh the directory to check.",
    );
  } catch {
    return reply(500, "Check the directory before retrying.");
  }
});
