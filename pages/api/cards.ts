import { fresh, records, crewEnabled } from "../../lib/store";
import type { NextApiRequest, NextApiResponse } from "next";
import { timingSafeEqual, createHash } from "crypto";
const hash = (s: string) => createHash("sha256").update(s).digest();
export default async function api(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private,no-store");
  if (
    !process.env.ADMIN_PASSWORD ||
    !timingSafeEqual(
      hash(req.headers.authorization || ""),
      hash("Bearer " + process.env.ADMIN_PASSWORD),
    )
  )
    return res.status(401).end();
  if (req.method === "POST" && typeof req.body?.crew === "boolean") {
    return res.json({ crew: await crewEnabled(req.body.crew) });
  }
  if (req.method === "GET") {
    res.setHeader("X-Workshop-Crew", String(await crewEnabled()));
    return res.json(await records());
  }
  if (!["PUT", "DELETE"].includes(req.method)) return res.status(405).end();
  const b = req.body,
    c = fresh();
  if (b.id && !/^[a-f0-9]{40}$/.test(b.id)) return res.status(400).end();
  for (const k of Object.keys(c))
    if (k !== "id" && typeof b[k] === typeof c[k])
      Object.assign(c, { [k]: b[k] });
  if (
    !c.first.trim() ||
    c.first.length > 32 ||
    (c.photo && !/^https:\/\//.test(c.photo))
  )
    return res.status(400).end();
  c.id = b.id || c.id;
  await records(
    c.id,
    req.method === "PUT" ? c : undefined,
    req.method === "DELETE",
  );
  res.json(await records());
}
