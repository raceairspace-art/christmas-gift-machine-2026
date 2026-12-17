import dynamic from "next/dynamic";
import { Score } from "../lib/music";
import { useState, useRef, useEffect } from "react";
import {
  Music2,
  VolumeX,
  Volume2,
  Power,
  Snowflake,
  RotateCcw,
} from "lucide-react";
import Handoff from "../lib/Handoff";
import Machine from "../lib/Machine";
import { Gallery } from "../lib/gallery";
import type { Card } from "../lib/store";
import { fresh, crewEnabled } from "../lib/store";
const Arcade = dynamic(() => import("../lib/Arcade"), {
  ssr: false,
  loading: () => <div className="arena">Preparing sleigh…</div>,
});
export async function getServerSideProps({ query }: any) {
  return {
    props: {
      crew:
        query.crew === "on"
          ? true
          : query.crew === "off"
            ? false
            : await crewEnabled(),
      card: { ...fresh("Alex"), id: "" },
    },
  };
}
export default function Home({ card: c, crew }: { card: Card; crew: boolean }) {
  const [stage, S] = useState(0),
    [sound, A] = useState(false),
    audio = useRef<Score | null>(null),
    muted = useRef(false);
  const [gaming, game] = useState(false);
  const [offering, offer] = useState(false);
  const [launching, launch] = useState(false);
  useEffect(() => {
    music(0);
    for (const src of [
      "/toys.webp",
      ...(crew ? ["/crew.webp"] : []),
      "/factory.webp",
      "/host.webp",
      "/offer.webp",
    ])
      new Image().src = src;
    return () => {
      audio.current?.stop();
      audio.current = null;
    };
  }, []);
  function music(scene: number, enable = true) {
    if (!enable) {
      audio.current?.stop();
      audio.current = null;
      A(false);
      return;
    }
    if (typeof AudioContext === "undefined") return;
    try {
      const score = audio.current ?? new Score();
      audio.current = score;
      const sync = () => {
        if (audio.current === score) A(score.ctx.state === "running");
      };
      score.ctx.onstatechange = sync;
      score.play(scene);
      sync();
    } catch {
      audio.current?.stop();
      audio.current = null;
      A(false);
    }
  }
  useEffect(() => {
    if (!launching) return;
    const timer = window.setTimeout(() => launch(false), 2600);
    return () => clearTimeout(timer);
  }, [launching]);
  function activate() {
    if (launching) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return go(2);
    launch(true);
    go(1);
    audio.current?.ignite();
  }
  function present() {
    window.scrollTo(0, 0);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    offer(true);
  }
  useEffect(() => {
    if (!offering) return;
    const cue = setTimeout(() => {
      const score = audio.current;
      if (score) {
        score.voice(300, 1.2, 0.05, 0, 1700);
        [659, 830, 988, 1318, 1976].forEach((h, i) =>
          score.bell(h, 0.47 + i * 0.095),
        );
      }
    }, 2960);
    return () => clearTimeout(cue);
  }, [offering]);
  function go(n: number) {
    if (n === 2) present();
    else offer(false);
    if (n !== 1) launch(false);
    window.scrollTo(0, 0);
    music(n, !muted.current);
    S(n);
  }
  return (
    <div className={"stage s" + stage + (launching ? " launching" : "")}>
      <div className="snow" aria-hidden>
        {Array.from({ length: 58 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              animationDuration: 7 + (i % 9) + "s",
              animationDelay: -i * 1.7 + "s",
              width: 2 + (i % 4),
            }}
          />
        ))}
      </div>
      <nav>
        {stage > 0 && (
          <button aria-label="Replay from beginning" onClick={() => go(0)}>
            <RotateCcw />
          </button>
        )}
        <button
          className={stage === 0 ? "musicButton" : ""}
          aria-label={sound ? "Mute" : "Play Christmas music"}
          onClick={() => {
            muted.current = sound;
            music(stage, !sound);
          }}
        >
          {sound ? <Volume2 /> : stage === 0 ? <Music2 /> : <VolumeX />}
          {stage === 0 && (sound ? "Mute music" : "Play music")}
        </button>
      </nav>
      {(stage === 0 || launching) && (
        <main
          aria-hidden={launching}
          className="hero"
          onClick={(e) => {
            if (
              !sound &&
              !muted.current &&
              !(e.target as Element).closest("button")
            )
              music(0);
          }}
        >
          <div className="twinkles" aria-hidden>
            {[7, 14, 23, 33, 44, 55, 62, 71, 79, 91, 97].map((x, i) => (
              <i
                key={x}
                style={{
                  left: x + "%",
                  top: 2 + ((i * 7) % 6) + "%",
                  animationDelay: -i * 0.73 + "s",
                }}
              />
            ))}
          </div>
          <div className="copy">
            <div className="orn">
              <Snowflake size={26} />
            </div>
            <small>THE CHRISTMAS GIFT MACHINE • 2026</small>
            <h1>
              Merry Christmas,
              <em
                style={{
                  color: c.accent,
                  fontSize: c.first.length > 8 ? "0.9em" : undefined,
                }}
              >
                {c.first}!
              </em>
            </h1>
            <p>
              Your Christmas present is ready. Unfortunately, the engineering
              department has made delivering it unnecessarily complicated.
            </p>
            <button
              className="activate"
              disabled={launching}
              onClick={activate}
            >
              <Power /> ACTIVATE THE GIFT MACHINE
            </button>
          </div>
          {launching && (
            <div className="focusPoint">
              <div className="charge" />
            </div>
          )}
        </main>
      )}
      {launching && (
        <div className="focusPoint iris" aria-hidden>
          <div className="rotor">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 15 + "deg)" }} />
            ))}
          </div>
          <div className="sparks">
            {Array.from({ length: 36 }, (_, i) => (
              <b key={i} style={{ transform: "rotate(" + i * 10 + "deg)" }}>
                <i style={{ animationDelay: 1.05 + (i % 6) * 0.09 + "s" }} />
              </b>
            ))}
          </div>
        </div>
      )}
      {stage === 0 ? null : stage === 1 ? (
        <Machine
          crew={crew}
          cue={(t: number, prev: number) => audio.current?.cue(t, prev)}
          status={c.status}
          done={() => go(2)}
        />
      ) : (
        <main className="reveal">
          <section className={offering ? "presenting" : ""}>
            {offering && (
              <Handoff
                name={c.display || c.first}
                finish={() => offer(false)}
              />
            )}
            <small>YOUR NEXT ADVENTURE AWAITS</small>
            <div className="ticket">
              <small>✦　 LAS VEGAS, NEVADA　 ✦</small>
              <strong>AREA15</strong>
              <b>ACCESS LEVEL 2 EXPERIENCE PASS</b>
              <hr />
              <em>{c.display || c.first}</em>Gift announcement only • Not valid
              for admission
            </div>
            <button className="repeatGift" onClick={present}>
              <RotateCcw size={15} /> Replay gift reveal
            </button>
            <p>
              This Christmas, instead of giving you another thing, I’m giving
              you an adventure.
            </p>
            <p>
              Get ready to explore an extraordinary world of immersive art,
              technology, virtual reality, thrilling attractions, and
              unforgettable experiences.
            </p>
            {c.instructions && <p>{c.instructions}</p>}
            <a href="#letter">Read your Christmas card ↓</a>
          </section>
          <Gallery />
          <div id="letter">
            <section>
              <em>Dear {c.nickname || c.first},</em>
              <p>{c.message}</p>
              {c.photo && (
                <img loading="lazy" src={c.photo} alt="A shared memory" />
              )}
              <p>{c.joke}</p>Merry Christmas and Happy New Year!
              <em>— Michael</em>
              <button onClick={() => go(0)}>↻ Replay the experience</button>
            </section>
          </div>
          <div className="arcadeBanner">
            <div>
              <small>✦　 BONUS GAME　 /　 01</small>
              <h2>Sleigh Shift</h2>
              <p>
                Rogue ornaments have escaped the workshop. Grab the rocket
                sleigh and save Christmas.
              </p>
              <button
                className="fly"
                onClick={() => {
                  music(1, !muted.current);
                  game(true);
                }}
              >
                Play arcade game　 →
              </button>
            </div>
          </div>
          {gaming && (
            <Arcade
              player={c.id}
              name={c.first}
              audible={sound}
              sound={() => audio.current}
              toggle={() => {
                muted.current = sound;
                music(1, !sound);
              }}
              close={() => {
                game(false);
                music(0, !muted.current);
              }}
            />
          )}
        </main>
      )}
    </div>
  );
}
