import { ArrowLeft, ArrowRight, Check, Star, X } from "lucide-react";
import { Isii } from "./Pip";
import type { Draft } from "./core";
import stages from "./questions.json";
import styles from "./styles.json";
import { Upload } from "./Discover";
const counts = stages.map((stage, i) => (i < 13 ? 2 : stage.q.length));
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
  "Student|Employed|Freelance|Business owner|In transition",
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
  "At school|Raising family|Changing careers|Job hunting",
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
const second = [
  "Curious|Quiet|Playful|Adventurous|Thoughtful|Driven|Empathetic|Spontaneous|Independent|Outgoing",
  "A slow breakfast|Creative work|Time outdoors|Lunch with friends|An early finish|Family dinner|Live music|A quiet night",
  "Designer|Founder|Developer|Scientist|Artist|Teacher|Writer|Healthcare worker|Chef|Architect|Filmmaker|Coach",
  "First paycheck|Pay off loans|Save six months of expenses|Buy a home|Launch a business|Fund a trip|Build a pension",
  "Degree|Language certificate|First exhibition|Scholarship|Published work|Professional license|Portfolio|Apprenticeship",
  "Kyoto gardens|Amalfi Coast|Paris cafés|Swiss Alps|Bali beaches|New York skyline|Sahara dunes|Northern lights|Machu Picchu",
  "Run a 5K|Walk daily|Build strength|Move with ease|Learn to swim|Finish a hike|Try a new sport|Rest well",
  "Honesty|Trust|Humor|Loyalty|Adventure|Deep talks|Shared values|Space to grow",
  "By the sea|In the mountains|Downtown|A small village|Near family|By a lake|In the forest|Abroad",
  "Sunset walks|Dinner parties|A good book|Movie night|Cooking together|Skincare|Stargazing|Early bedtime",
  "Illustration|Songwriting|Ceramics|Interior design|Dance|Collage|Film editing|Poetry|Fashion",
  "Electric car|Vintage car|Camper van|Motorbike|Bike|Sports car|SUV|No vehicle",
  "Failure|Judgment|Change|Starting over|Public speaking|Being alone|Uncertainty|Asking for help",
];
const palette =
  "Sage|Lavender|Rose|Ocean|Butter|Terracotta|Ink|Sand|Mint|Peach";
const art = [
  "",
  palette,
  palette,
  "Handwritten|Elegant serif|Bold sans|Typewriter",
  "Film grain|Golden hour|Black and white|Candid|Aerial|Close-ups",
  "Calm|Energetic|Nostalgic|Romantic|Bold|Dreamy",
  "Scrapbook|Magazine|Panorama",
  "Tape|Stars|Flowers|Roses|Hearts|Postmarks|Minimal",
];
const priorities = [
  "",
  "Launch a project|Find balance|Travel abroad|Learn a skill|Save money|Build friendships",
  "Move house|Graduate|Get promoted|Start a routine|Take a trip|Build a portfolio",
  "Own a home|Lead a team|Build a family|Live abroad|Run a business|Write a book",
  "Family|Freedom|Curiosity|Growth|Service|Adventure",
  "I choose courage|Make room for joy|Small steps count|Trust the process|Stay curious",
  "Keep going|You have time|Start today|You belong here|Enjoy the journey",
];
const prompts = [
  "Which roles fit you?",
  "What fills your days?",
  "Where are you starting from?",
  "What are you saving for?",
  "What would you love to learn?",
  "Where should we go?",
  "How do you like to move?",
  "Who’s around the table?",
  "Which home feels like yours?",
  "How does your morning start?",
  "What makes time fly?",
  "What would you take home?",
  "What do you want to grow?",
  "Pick your favorite styles",
  "What belongs on your board?",
  "Pick your top five priorities",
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
  const intro = d.intro ?? 0,
    j = d.detail ?? 0,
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
  const pre = intro < 3,
    step = pre ? intro : s + 3,
    key = s + "." + j,
    value = a[key] || "",
    picked = value.split(", ").filter(Boolean);
  const gender = [
    "Woman",
    "Man",
    "Nonbinary",
    "Self-describe",
    "Prefer not to say",
  ];
  const requiredCount = counts[s] ?? 0;
  const current = pre
    ? intro + 1
    : counts.slice(0, s).reduce((sum, count) => sum + count, 0) +
      Math.min(j + 1, requiredCount);
  const maximum = pre ? 3 : total;
  const options = pre
    ? intro === 1
      ? gender
      : []
    : j
      ? (s === 13
          ? art[j]
          : s === 15
            ? priorities[j]
            : j === 1
              ? second[s]
              : ""
        )
          .split("|")
          .filter(Boolean)
      : s === 13
        ? styles
        : (choices[s] + "|" + extras[s]).split("|").filter(Boolean);
  const valid =
    !pre ||
    (intro === 0
      ? !!profile.name?.trim()
      : intro === 1
        ? !!profile.gender &&
          (profile.gender !== "Self-describe" || !!profile.custom?.trim())
        : !!profile.age &&
          Number.isInteger(+profile.age) &&
          +profile.age >= 1 &&
          +profile.age <= 120);
  const set = (v: string) => change({ ...d, answers: { ...a, [key]: v } });
  function jump(patch: Partial<Draft>) {
    change({ ...d, ...patch });
    window.scrollTo(0, 0);
  }
  function next() {
    if (pre) jump({ intro: intro + 1 });
    else if (
      j < requiredCount - 1 ||
      (j >= requiredCount && j < stages[s].q.length - 1)
    )
      jump({ detail: j + 1 });
    else jump({ step: d.editing ? 16 : s + 1, detail: 0, editing: false });
  }
  const back = () =>
    pre
      ? jump({ intro: intro - 1 })
      : j
        ? jump({ detail: j - 1 })
        : s && !d.editing
          ? jump({ step: s - 1, detail: counts[s - 1] - 1 })
          : d.editing
            ? jump({ step: 16, editing: false })
            : jump({ intro: 2 });
  const emoji = Array.from(
    new Intl.Segmenter().segment(icons[s]),
    (x) => x.segment,
  );
  const title = pre
    ? ["What should I call you?", "What’s your gender?", "How old are you?"][
        intro
      ]
    : j
      ? stages[s].q[j]
      : prompts[s];
  return (
    <main className="quest">
      <div className="rail">
        <button
          aria-label="Back"
          onClick={step ? back : () => (location.hash = "")}
        >
          <ArrowLeft />
        </button>
        <progress aria-label="Story progress" max={maximum} value={current} />
        <strong>
          {pre ? (
            intro + 1 + "/3"
          ) : (
            <>
              <Star size={17} fill="#ffda42" />
              {current}/{maximum}
            </>
          )}
        </strong>
        <a href="#dashboard" aria-label="Save and exit">
          <X />
        </a>
      </div>
      <form
        key={step + ":" + j}
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) next();
        }}
      >
        <small>
          {pre
            ? "Meet your guide"
            : "Chapter " + (s + 1) + "  ·  " + chapters[s]}
        </small>
        <div className="guide">
          <Isii happy={(!!picked.length && !pre) || intro === 2} />
          <div>
            {pre
              ? [
                  "Good morrow, Vihara! I’m Isii, your little dream-planning companion. Come along, sweetie — I’ve a postcard from your future and absolutely no sense of direction. Shall we make your vision board?",
                  `Nice to meet you, ${n}! Let’s fill in your travel pass — coffee in one hand, grand plans in the other.`,
                  `One last detail, ${n}. Then we’ll open the postcard and let the diary-worthy plot begin!`,
                ][intro]
              : j
                ? `${["A little more detail, " + n + "? Isii is all ears.", "Take your time, sweetie. Even a queen gets to ponder her next move.", "A tiny diary moment, " + n + ". What feels true to you?", "Isii’s next question has arrived. A sip of coffee for courage?"][s % 4]} ${j >= requiredCount ? "Only if you fancy it — this one’s optional." : "Question " + current + " of " + total + "."}`
                : lines[s]}
          </div>
        </div>
        <h1 id="question">{title}</h1>
        {pre && intro !== 1 ? (
          <input
            aria-labelledby="question"
            autoComplete={intro === 0 ? "nickname" : "off"}
            placeholder={intro ? "Age in years" : "Your name or nickname"}
            inputMode={intro ? "numeric" : "text"}
            maxLength={intro ? 3 : 32}
            value={(intro ? profile.age : profile.name) ?? ""}
            onChange={(e) =>
              change({
                ...d,
                profile: {
                  ...profile,
                  [intro ? "age" : "name"]: intro
                    ? e.target.value.replace(/\D/g, "")
                    : e.target.value,
                },
              })
            }
          />
        ) : null}
        {options.length > 0 && (
          <>
            {!pre && (
              <p>
                {(["0.0", "1.0", "5.0", "6.0", "9.0", "10.0", "13.7"].includes(key))
                  ? "Isii may have already chosen a few favourites for you, sweetie. A tiny bit cheeky? Absolutely. Tap any choice to change it — thy board, thy rules!"
                  : "Tap all that fit, sweetie. Isii is taking notes (and guarding the chocolates)."}
              </p>
            )}
            <div className="answers">
              {options.map((x, i) => {
                const on = pre ? profile.gender === x : picked.includes(x);
                return (
                  <button
                    type="button"
                    key={x}
                    aria-pressed={on}
                    disabled={
                      !pre && s === 15 && !j && !on && picked.length >= 5
                    }
                    onClick={() =>
                      pre
                        ? change({ ...d, profile: { ...profile, gender: x } })
                        : set(
                            (on
                              ? picked.filter((y) => y !== x)
                              : [...picked, x]
                            ).join(", "),
                          )
                    }
                  >
                    {!pre && !j && emoji[i] && (
                      <span aria-hidden>{emoji[i]}</span>
                    )}
                    {x}
                    {on && <Check size={18} />}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {pre && intro === 1 && profile.gender === "Self-describe" && (
          <input
            placeholder="In your own words"
            aria-label="Your gender"
            value={profile.custom ?? ""}
            maxLength={48}
            onChange={(e) =>
              change({ ...d, profile: { ...profile, custom: e.target.value } })
            }
          />
        )}
        {pre ? (
          <p className="privacy">
            {intro === 2 && profile.age && !valid
              ? "Enter an age from 1 to 120."
              : "Saved with your draft. These details stay out of AI requests."}
          </p>
        ) : (
          <>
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
            <textarea
              aria-labelledby="question"
              maxLength={500}
              rows={j ? 4 : 2}
              value={value}
              onChange={(e) => set(e.target.value)}
              placeholder={
                s === 14 ? "Dear diary… a little note for future Vihara" : "Tell Isii in your own words…"
              }
            />
            {j === 1 && s < 13 && (
              <button
                className="more"
                type="button"
                onClick={() => jump({ detail: 2 })}
              >
                + Tell Isii more ({stages[s].q.length - 2} optional questions)
              </button>
            )}
          </>
        )}
        <div className="dock">
          {!pre && (
            <button
              type="button"
              onClick={() =>
                jump({
                  step: d.editing ? 16 : s + 1,
                  detail: 0,
                  editing: false,
                })
              }
            >
              {j ? "Finish chapter" : "Skip"}
            </button>
          )}
          <button className="primary" disabled={!valid}>
            {pre
              ? intro === 2
                ? "Open my postcard"
                : "Continue"
              : (d.editing || s === 15) &&
                  (j === requiredCount - 1 || j === stages[s].q.length - 1)
                ? "Review"
                : "Next"}{" "}
            <ArrowRight size={20} />
          </button>
        </div>
      </form>
    </main>
  );
}
