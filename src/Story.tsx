import { ArrowLeft, ArrowRight, Check, Star, X } from "lucide-react";
import { Isii } from "./Pip";
import type { Draft } from "./core";
import stages from "./questions.json";

import { Upload } from "./Discover";
const counts = stages.map((stage) => stage.q.length);
const total = counts.reduce((sum, count) => sum + count, 0);
const chapters = [
  "The invitation",
  "Through the door",
  "The workshop",
  "The wishing well",
  "The library",
  "The station",
  "The park",
  "The picnic",
  "The front porch",
  "A new morning",
  "The studio",
  "The market",
  "The mirror",
  "The paintbox",
  "The scrapbook",
  "The last postcard",
];
const icons = [
  "💭🎨🧭🌱⚡",
  "🍵🌆🍓🪁",
  "📚💼💻🏪🌉",
  "🐷🗝️🏠🎁",
  "🌍🎨🤖💡",
  "🍝🗻🥐🌋🌴",
  "🧘🚶🏃🏊💃",
  "🫶🌍💕🏠",
  "🏡🏙️🏖️",
  "🌅☕📓🧘",
  "🎨✍️🪴📷",
  "🖼️📚📸🚙",
  "🦁🔍🌱💛",
  "",
  "",
  "💪💼🏠💕🌎📚🎨",
];
const choices = [
  "Dreamer|Creator|Explorer|Caregiver|Leader",
  "Slow living|City energy|Family time|Independence|Coffee|Chocolates|Roses|Flowers",
  "Designer|Teacher|Writer|Business owner|Artist",
  "Savings|Debt freedom|Home ownership|Generosity",
  "Languages|Design|Technology|Leadership",
  "Italy|Japan|France|Iceland|Indonesia|Travelling|Adventures",
  "Yoga|Walking|Running|Swimming|Dance",
  "Close friendships|Community|Romance|Family",
  "A country cottage|City apartment|Beach house",
  "Sunrise|Coffee|Journaling|Meditation",
  "Painting|Writing|Gardening|Photography|Dancing",
  "Art|Books|A camera|A car",
  "Confidence|Curiosity|Patience|Gratitude",
  "",
  "",
  "Health|Career|Home|Relationships|Travel|Learning|Creativity",
];
const extras = [
  "Builder|Rebel|Thinker|Healer|Storyteller",
  "Creative freedom|Ocean views|Community|Adventure|Remote work",
  "Developer|Chef|Scientist|Coach",
  "Travel fund|Early retirement|Investing|Education|Business fund",
  "Cooking|Music|Photography|Writing|Psychology",
  "Greece|Korea|Peru|Canada|Spain|Thailand|Morocco",
  "Cycling|Strength|Hiking|Pilates|Team sports",
  "Mentors|Chosen family|Travel buddies|Pets|Creative partners",
  "Forest cabin|Converted loft|Farmhouse|Villa|Tiny house",
  "Breakfast|Reading|Music|Stretching|Dog walk",
  "Pottery|Baking|Guitar|Sewing|Film|Chess",
  "Instruments|Bicycle|Land|Camping gear|Studio|Wardrobe",
  "Kindness|Courage|Joy|Peace|Discipline",
  "",
  "",
  "Money|Creativity & play|Purpose|Rest|Independence",
];
export const swatches: Record<string, string> = {
  Sage: "#c9d4af",
  Lavender: "#dad1fa",
  Rose: "#f4becd",
  Ocean: "#a3cce1",
  Butter: "#ffe196",
  Terracotta: "#cf7953",
  Ink: "#253043",
  Sand: "#e8d7bb",
  Mint: "#b3e3d1",
  Peach: "#ffccb0",
};
const art = [
  Object.keys(swatches),
  ["Handwritten", "Elegant serif", "Bold sans", "Typewriter"],
  ["Scrapbook", "Magazine", "Panorama"],
  ["Flowers", "Hearts", "Postmarks", "Minimal"],
];
export function Story({
  d,
  change,
  user,
}: {
  d: Draft;
  change: (next: Draft) => void;
  user: string;
}) {
  const { step: s, profile = {}, answers: a, photos } = d;
  const j = d.detail ?? 0,
    n = profile.name?.trim() || "Vihara";
  const lines = [
    `Hey ${n}! A postcard just arrived from future you. The door on the front swings open… Who’s stepping through? Isii hopes she brought coffee.`,
    `${a["0.0"]?.includes("Explorer") ? "An explorer! Grab the map." : "Come on in, " + n + "!"} It’s five years from today. Take a look around — no chess clock, just good timing.`,
    `A little workshop has your name on it, ${n}. Let’s draw a path from today to your dream job.`,
    "Make thy move, sweetie! Isii found a wishing well. Shall we save for adventures, a cosy home, or a coffee budget of royal proportions?",
    `A hidden library, ${n}! Come hither — Isii saved you a seat. What would you love to learn? Outwitting me at chess is already rather easy.`,
    "Inside a book you find a train ticket. The destination is blank, which is thrilling — and mildly suspicious. Pack the dancing shoes.",
    `${a["5.0"] ? "First stop, " + a["5.0"].split(", ")[0].slice(0, 35) + "!" : "We’ve arrived!"} A little dance break, sweetie? Isii has two left feet, but excellent enthusiasm. How would you like to move?`,
    `Look, ${n}! Someone spread a picnic blanket under the trees. Save a seat for your favorite people.`,
    "A path leads from the picnic to a front door. The key in your pocket fits perfectly.",
    `Good morrow, ${n}! Isii has put the kettle on. Coffee, a fresh diary page, and an hour just for you — what does your lovely morning look like?`,
    "You spot a spare room with a big empty table. There’s space for a diary, a chessboard, and one extremely serious coffee ceremony.",
    "The market is open! Find something that makes your new life a little more fun.",
    `In a shop window, future ${n} smiles back. What helped you become that person?`,
    "Behold, sweetie: thy very own little world! Isii is holding the paintbrush. Shall we dress it in café browns, dreamy pastels, or something entirely Vihara?",
    `${n}, tuck a favorite photo or a few words into the envelope. Private pictures stay out of AI requests. You can skip this stop.`,
    `Dear diary, today ${n} made room for her dreams. Your turn, sweetie: what shall we write to future you? Isii promises not to spill coffee on this page.`,
  ];
  const key = s + "." + j,
    value = a[key] || "",
    picked = value.split(", ").filter(Boolean);
  const current = counts.slice(0, s).reduce((sum, n) => sum + n, 0) + j + 1;
  const options =
    s === 13
      ? art[j]
      : s === 15 && j
        ? []
        : (choices[s] + "|" + extras[s]).split("|").filter(Boolean);
  const single = s === 13 && j > 0;
  const set = (v: string) => change({ ...d, answers: { ...a, [key]: v } });
  function jump(patch: Partial<Draft>) {
    change({ ...d, ...patch });
    window.scrollTo(0, 0);
  }
  function next() {
    if (j + 1 < counts[s]) jump({ detail: j + 1 });
    else jump({ step: d.editing ? 16 : s + 1, detail: 0, editing: false });
  }
  function back() {
    if (j) jump({ detail: j - 1 });
    else if (d.editing) jump({ step: 16, editing: false });
    else if (s) jump({ step: s - 1, detail: counts[s - 1] - 1 });
    else location.hash = "";
  }
  const emoji = Array.from(
    new Intl.Segmenter().segment(icons[s]),
    (x) => x.segment,
  );
  return (
    <main className="quest">
      <div className="rail">
        <button aria-label="Back" onClick={back}>
          <ArrowLeft />
        </button>
        <progress aria-label="Story progress" max={total} value={current} />
        <strong>
          <Star size={17} />
          {current}/{total}
        </strong>
        <a href="#dashboard" aria-label="Save and exit">
          <X />
        </a>
      </div>
      <form
        key={key}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <small>{chapters[s]} · Isii’s guide</small>
        <div className="guide">
          <Isii happy={!!picked.length} />
          <div>
            {s === 0
              ? "Good morrow, Vihara! I’m Isii. I’ve packed the chocolates and picked a few favourites. Change any of them, sweetie!"
              : s === 13
                ? [
                    "Two colours, sweetie. One for the page and one for the little details.",
                    "Shall we borrow thy diary handwriting?",
                    "How shall I arrange your pictures?",
                    "A few flowers for the finishing touch?",
                  ][j]
                : s === 15 && j
                  ? "Give this chapter of thy diary a name, sweetie."
                  : lines[s]}
          </div>
        </div>
        <h1 id="question">{stages[s].q[j]}</h1>
        {options.length > 0 && (
          <>
            <p>
              {single
                ? "Choose one"
                : s === 13
                  ? "Choose up to two"
                  : "Tap to select or remove"}
            </p>
            <div className="answers">
              {options.map((x, i) => {
                const on = picked.includes(x);
                return (
                  <button
                    type="button"
                    key={x}
                    aria-pressed={on}
                    disabled={
                      !on &&
                      ((s === 15 && picked.length >= 5) ||
                        (s === 13 && !j && picked.length >= 2))
                    }
                    onClick={() =>
                      set(
                        on
                          ? picked.filter((y) => y !== x).join(", ")
                          : single
                            ? x
                            : [...picked, x].join(", "),
                      )
                    }
                  >
                    {s === 13 && !j ? (
                      <span aria-hidden style={{ color: swatches[x] }}>●</span>
                    ) : (
                      !j && emoji[i] && <span aria-hidden>{emoji[i]}</span>
                    )}
                    {x}
                    {on && <Check size={18} />}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {!j && s === 14 && (
          <>
            <Upload
              user={user}
              add={(p) => change({ ...d, photos: [...photos, p] })}
            />
            {photos.map((p, i) => (
              <button
                type="button"
                key={i}
                onClick={() =>
                  change({ ...d, photos: photos.filter((x) => x !== p) })
                }
              >
                <img width="80" src={p.src} />
                Remove
              </button>
            ))}
          </>
        )}
        {s !== 13 && !(s === 15 && !j) && (
          <textarea
            aria-labelledby="question"
            maxLength={500}
            rows={j ? 4 : 2}
            value={value}
            onChange={(e) => set(e.target.value)}
            placeholder={
              s === 14
                ? "Dear diary… a little note for future Vihara"
                : "Tell Isii in your own words…"
            }
          />
        )}
        <div className="dock">
          <button className="primary">
            {current === total || (d.editing && j === counts[s] - 1)
              ? "Review"
              : "Next"}
            <ArrowRight size={20} />
          </button>
        </div>
      </form>
    </main>
  );
}
