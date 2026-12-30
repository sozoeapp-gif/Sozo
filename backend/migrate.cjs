const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const mode = process.argv[2];
const commands = {
  plan: ["db", "push", "--dry-run", "--skip-vault"],
  apply: ["db", "push", "--skip-vault", "--yes"],
  list: ["migration", "list"],
  verify: [],
};
if (!Object.hasOwn(commands, mode))
  throw Error("Use plan, apply, list or verify");
const certificate = process.env.PGSSLROOTCERT;
if (!certificate || !fs.existsSync(certificate) || !process.env.PGPASSWORD)
  throw Error(
    "Provide PGSSLROOTCERT and PGPASSWORD in your deployment session.",
  );
const project = "zemceapjzqaawuukpohr";
const url = new URL(
  "postgresql://postgres." +
    project +
    "@aws-1-ap-south-1.pooler.supabase.com:5432/postgres",
);
url.searchParams.set("sslmode", "verify-full");
url.searchParams.set(
  "sslrootcert",
  path.resolve(certificate).replaceAll("\\", "/"),
);
async function verify() {
  const { Client } = require("pg");
  const db = new Client({
    host: url.hostname,
    user: url.username,
    database: "postgres",
    port: 5432,
    ssl: { ca: fs.readFileSync(certificate), rejectUnauthorized: true },
    connectionTimeoutMillis: 15000,
  });
  await db.connect();
  try {
    await db.query(
      "begin; set local lock_timeout='4s'; set local statement_timeout='20s'",
    );
    await db.query(
      fs.readFileSync(path.join(__dirname, "tests/logins.sql"), "utf8"),
    );
  } finally {
    try {
      await db.query("rollback");
    } finally {
      await db.end();
    }
  }
  console.log(
    "Sozo-Dev has no application tables or retired identity functions.",
  );
}
if (mode === "verify") {
  verify().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
  return;
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), "sozo-cli-"));
const dest = path.join(work, "supabase", "migrations");
fs.mkdirSync(dest, { recursive: true });
for (const sql of fs.readdirSync(path.join(__dirname, "migrations"))) {
  if (!sql.endsWith(".sql")) continue;
  if (!/^\d{14}_[a-z0-9_]+\.sql$/.test(sql))
    throw Error("Invalid migration filename");
  fs.copyFileSync(
    path.join(__dirname, "migrations", sql),
    path.join(dest, sql),
  );
}
const result = spawnSync(
  process.execPath,
  [
    require.resolve("supabase/dist/supabase.js"),
    ...commands[mode],
    "--workdir",
    work,
    "--remote=" + url.href,
  ],
  {
    stdio: "inherit",
    env: { ...process.env, SUPABASE_TELEMETRY_DISABLED: "1" },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
