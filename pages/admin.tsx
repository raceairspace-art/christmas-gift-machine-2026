import { useState } from "react";
import type { Card } from "../lib/store";
const fields = {
  first: "First name",
  display: "Ticket name",
  nickname: "Nickname for letter",
  message: "Personal message",
  joke: "Inside joke",
  photo: "Photo URL (HTTPS)",
  accent: "Greeting color",
  status: "Extra status lines",
  instructions: "Visit instructions • never enter codes",
};
export default function Admin() {
  const [crew, setCrew] = useState<boolean>(),
    [busy, setBusy] = useState(false);
  async function switchCrew() {
    setBusy(true);
    try {
      const r = await fetch("/api/cards", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ crew: !crew }),
      });
      if (!r.ok) throw Error();
      setCrew((await r.json()).crew);
      N("Workshop saved. Reload open cards to see the change.");
    } catch {
      N("Could not save the workshop setting. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const [key, K] = useState(""),
    [list, L] = useState<Card[]>(),
    [edit, E] = useState<any>(),
    [note, N] = useState("");
  async function request(method = "GET", body?: Card) {
    try {
      let r = await fetch("/api/cards", {
        method,
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!r.ok)
        return N(
          r.status === 401
            ? "Check your password."
            : "Check the name, photo URL and server settings.",
        );
      if (method === "GET")
        setCrew(r.headers.get("X-Workshop-Crew") === "true");
      L(await r.json());
      E(undefined);
      N(method === "GET" ? "" : "Changes saved.");
    } catch {
      N("Connection lost. Try again.");
    }
  }
  return (
    <main className="admin">
      <a href="/">← Demo card</a>
      <h1>Gift workshop</h1>
      <p role="status">{note}</p>
      {!list ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            request();
          }}
        >
          <label>
            Admin password
            <input
              required
              type="password"
              value={key}
              onChange={(e) => K(e.target.value)}
            />
          </label>
          <button>Sign in</button>
        </form>
      ) : edit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            request("PUT", edit);
          }}
        >
          {Object.entries(fields).map(([k, v]) => {
            const Tag = ["message", "status", "instructions"].includes(k)
              ? "textarea"
              : "input";
            return (
              <label key={k}>
                {v}
                <Tag
                  required={k === "first" || k === "message"}
                  maxLength={k === "first" ? 32 : 8000}
                  type={k === "accent" ? "color" : "text"}
                  value={edit[k] ?? ""}
                  onChange={(e) => E({ ...edit, [k]: e.target.value })}
                />
              </label>
            );
          })}
          <button>Save card</button>{" "}
          <button type="button" onClick={() => E(undefined)}>
            Cancel
          </button>{" "}
          {edit.id && (
            <button
              type="button"
              onClick={() =>
                confirm("Delete this recipient and disable their NFC link?") &&
                request("DELETE", edit)
              }
            >
              Delete
            </button>
          )}
        </form>
      ) : (
        <>
          <article>
            <h2>Christmas crew</h2>
            <p>
              Show the five workshop operators and drivers on all cards, with
              Greg driving the sleigh.
            </p>
            <button
              role="switch"
              aria-checked={crew}
              disabled={busy}
              onClick={switchCrew}
            >
              {crew ? "On · Restore original" : "Off · Add drivers"}
            </button>
            <p>
              <a href="/?crew=on" target="_blank" rel="noreferrer">
                Preview drivers ↗
              </a>
              　
              <a href="/?crew=off" target="_blank" rel="noreferrer">
                Preview original ↗
              </a>
            </p>
          </article>
          <button onClick={() => E({ accent: "#ffcf79" })}>
            + Add recipient
          </button>{" "}
          <button onClick={() => location.reload()}>Sign out</button>
          <p>Anyone with a link can read that card.</p>
          {list.map((c) => {
            let url = location.origin + "/" + c.id;
            return (
              <article key={c.id}>
                <h2>{c.first}</h2>
                <a href={url} target="_blank" rel="noreferrer">
                  {url}
                </a>
                <p>
                  {(["programmed", "tested"] as const).map((k) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={c[k]}
                        onChange={() => request("PUT", { ...c, [k]: !c[k] })}
                      />
                      {k === "tested" ? "Site tested" : "NFC programmed"}　
                    </label>
                  ))}
                </p>
                <button onClick={() => E(c)}>Edit card</button>{" "}
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(url);
                      N("Copied " + c.first + "’s link");
                    } catch {
                      prompt("Copy link", url);
                    }
                  }}
                >
                  Copy link
                </button>
              </article>
            );
          })}
        </>
      )}
    </main>
  );
}
