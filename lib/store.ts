import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
export const fresh = (first = "") => ({
  id: randomBytes(20).toString("hex"),
  first,
  display: first,
  nickname: "",
  message:
    "Thank you for making even the trickiest days at work a little brighter. I’m glad we get to solve problems together.\n\nHere’s to more laughs and fewer emergency fixes in 2027!",
  joke: "",
  photo: "",
  accent: "#ffcf79",
  status: "",
  instructions: "",
  programmed: false,
  tested: false,
});
export type Card = ReturnType<typeof fresh>;
const file = ".cards.json";
export async function records(
  id?: string,
  write?: Card,
  remove = false,
): Promise<Card[]> {
  const seed = ["Alex", "Sam", "Jordan", "Taylor", "Morgan"].map(fresh);
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS christmas26 (id text primary key, data jsonb)`;
    await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(20261225)`,
      sql`WITH init AS (INSERT INTO christmas26 VALUES ('seed','{}') ON CONFLICT DO NOTHING RETURNING id)
 INSERT INTO christmas26 SELECT item->>'id',item FROM jsonb_array_elements(${JSON.stringify(seed)}::jsonb) item,init`,
    ]);
    if (remove)
      await sql`DELETE FROM christmas26 WHERE id=${id} AND id!='seed'`;
    if (write)
      await sql`INSERT INTO christmas26 VALUES (${write.id},${JSON.stringify(write)}::jsonb) ON CONFLICT(id) DO UPDATE SET data=excluded.data`;
    return (
      await sql`SELECT data FROM christmas26 WHERE id!='seed' AND (${id ?? null}::text IS NULL OR id=${id ?? null}) ORDER BY data->>'first'`
    ).map((r) => r.data);
  }
  if (process.env.VERCEL) throw Error("Configure DATABASE_URL");
  let list: Card[] = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : seed;
  if (remove || write) list = list.filter((c) => c.id !== id);
  if (write) list.push(write);
  if (write || remove || list === seed) {
    fs.writeFileSync(file + ".tmp", JSON.stringify(list), { mode: 0o600 });
    fs.renameSync(file + ".tmp", file);
  }
  return list.filter((c) => !id || c.id === id);
}

// Keep the workshop experiment independent of recipient records.
export async function crewEnabled(enabled?: boolean) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS workshop26 (setting text primary key, enabled boolean not null)`;
    if (enabled !== undefined)
      await sql`INSERT INTO workshop26 VALUES ('crew',${enabled}) ON CONFLICT(setting) DO UPDATE SET enabled=excluded.enabled`;
    const [row] =
      await sql`SELECT enabled FROM workshop26 WHERE setting='crew'`;
    return row?.enabled ?? true;
  }
  if (process.env.VERCEL) throw Error("Configure DATABASE_URL");
  const path = ".cards-crew.json";
  if (enabled !== undefined) {
    fs.writeFileSync(path + ".tmp", JSON.stringify(enabled));
    fs.renameSync(path + ".tmp", path);
  }
  return (
    !fs.existsSync(path) || JSON.parse(fs.readFileSync(path, "utf8")) === true
  );
}
