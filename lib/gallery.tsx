import { useState } from "react";
import {
  Bird,
  Orbit,
  Car,
  Cpu,
  Target,
  Eye,
  Sun,
  Joystick,
  Gamepad2,
  Wind,
  ScanLine,
  Brain,
  Atom,
  Map,
  Compass,
  Boxes,
  AudioLines,
  Mic,
  Lock,
  Flag,
  Headphones,
  Drama,
  Crosshair,
  Gift,
  Martini,
  Glasses,
} from "lucide-react";
export const categories = [
  [
    "VR & AR",
    ["Birdly", "Fly like a bird in a full-body simulator.", Bird],
    ["Grand Prix Racing Sim", "Hunt for the perfect racing line.", Car],
    ["Bot Breach", "Blast or dance your way past the bots.", Cpu],
    ["AR Dodgeball", "Dodge and fire in an augmented arena.", Target],
    ["Vortex Rover", "Travel across alternate worlds.", Orbit],
  ],
  [
    "Thrills",
    ["Eye Dropper", "Take a psychedelic plunge.", Eye],
    ["Haley’s Comet", "Glide above the action on a suspended ride.", Wind],
    ["Liftoff", "Rise above Vegas for a panoramic view.", Sun],
    ["Looper", "Spin through a carousel of light.", Orbit],
  ],
  [
    "Games",
    ["Laser Maze", "Find a route between laser beams.", ScanLine],
    ["Asylum Bar + Arcade", "Play arcade games in a bar setting.", Joystick],
    ["Game Depot", "Try your hand at prize games.", Gamepad2],
  ],
  [
    "Art & discovery",
    ["Animalcule", "Step into a laser and sound show.", AudioLines],
    ["Art Quest", "Follow a trail of art and stories.", Map],
    ["Brainstorm", "Discover a story shaped by your mind.", Brain],
    ["Museum Fiasco", "Lose yourself in synchronized sound and light.", Boxes],
    ["Origin Quest", "Unravel the mysteries of AREA15.", Compass],
    ["Particle Quest", "Hunt for discoveries in augmented reality.", Atom],
  ],
  [
    "Premium",
    ["Interstellar Arc", "Explore a future among the stars.", Orbit],
    ["John Wick Experience", "Find a way out of the Continental.", Crosshair],
    ["DARKFIELD", "Listen to a story in total darkness.", Headphones],
    ["The Escape Game", "Solve puzzles together against the clock.", Lock],
    ["Five Iron Golf", "Test your swing on an indoor simulator.", Flag],
    ["Great Big Game Show", "Compete on a game show stage.", Mic],
    ["Oddyssey Manor", "Experience immersive cocktail theater.", Martini],
    ["Fantasy Claw Arcade", "Aim a claw for real prizes.", Gift],
    ["Bullseye Social", "Challenge friends to a game of aim.", Target],
  ],
];
export function Gallery() {
  const [i, I] = useState(0);
  return (
    <section>
      <h2>Explore your adventure</h2>
      <p>
        AREA15 currently lists one entry per standard experience, plus one
        premium choice on arrival. Your purchased pass terms apply.
      </p>
      {categories.map(([name]: any, j) => (
        <button key={j} aria-pressed={i === j} onClick={() => I(j)}>
          {name}
        </button>
      ))}
      <div className="grid">
        {categories[i].slice(1).map(([name, desc, Icon]: any, j) => (
          <details key={name}>
            <summary>
              <Icon
                size={54}
                strokeWidth={1.25}
                style={{ color: ["#70fcff", "#ff96ea", "#ffda85"][j % 3] }}
              />
              <small>{i === 4 ? "Premium • choose one" : "Included"} </small>
              {name} ＋
            </summary>
            {desc}
          </details>
        ))}
      </div>
      <p>
        Allow 3–5 hours on one day. Bring your official QR voucher and reserve
        premium slots in person early. Capacity, hours, age and ride
        restrictions apply. DARKFIELD and John Wick are listed as closed
        Tuesdays.
      </p>
      <a
        href="https://area15.com/experiences/pass-bundles/level-2"
        target="_blank"
        rel="noreferrer"
      >
        Check AREA15 pass details ↗
      </a>
    </section>
  );
}
