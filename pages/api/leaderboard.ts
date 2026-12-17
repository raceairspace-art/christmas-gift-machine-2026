import type { NextApiRequest, NextApiResponse } from "next";
import fs from "node:fs";
import { neon } from "@neondatabase/serverless";
import { records } from "../../lib/store";

type Entry = { name: string; score: number; you: boolean };
const file = ".cards-scores.json";
async function standings(id: string, score: number): Promise<Entry[] | null> {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    // Recipient rows exist once their personalized page has loaded.
    const [player] = await sql`SELECT 1 FROM christmas26 WHERE id=${id}`;
    if (!player) return null;
    await sql`CREATE TABLE IF NOT EXISTS sleigh26 (player text primary key REFERENCES christmas26(id) ON DELETE CASCADE, score integer NOT NULL)`;
    if (score)
      await sql`INSERT INTO sleigh26(player,score) VALUES(${id},${score})
 ON CONFLICT(player) DO UPDATE SET score=excluded.score WHERE sleigh26.score < excluded.score`;
    return (await sql`SELECT c.data->>'first' AS name,s.score,c.id=${id} AS you FROM sleigh26 s JOIN christmas26 c ON c.id=s.player ORDER BY s.score DESC,name,c.id`) as Entry[];
  }
  const cards = await records();
  if (!cards.some((c) => c.id === id)) return null;
  const saved: Record<string, number> = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
  if (score > (saved[id] || 0)) {
    saved[id] = score;
    const active = Object.fromEntries(
      cards.filter((c) => saved[c.id]).map((c) => [c.id, saved[c.id]]),
    );
    fs.writeFileSync(file + ".tmp", JSON.stringify(active), { mode: 0o600 });
    fs.renameSync(file + ".tmp", file);
  }
  return cards
    .filter((c) => saved[c.id])
    .map((c) => ({ name: c.first, score: saved[c.id], you: c.id === id }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST") return res.status(405).end();
  const { id, score = 0 } = req.body ?? {};
  if (
    typeof id !== "string" ||
    !/^[a-f0-9]{40}$/.test(id) ||
    !Number.isSafeInteger(score) ||
    score < 0 ||
    score > 2147483600 ||
    score % 100 !== 0
  )
    return res.status(400).end();
  const rows = await standings(id, score);
  if (!rows) return res.status(404).end();
  let rank = 0;
  res.json(
    rows.map((row, i) => {
      if (!i || rows[i - 1].score !== row.score) rank = i + 1;
      return { ...row, rank };
    }),
  );
}
