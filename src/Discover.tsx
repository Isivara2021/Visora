import { useState } from "react";

import stages from "./questions.json";

import {
  board,
  names,
  upload,
  type Board,
  type Draft,
  type Photo,
} from "./core";
import { Story } from "./Story";
import { Isii } from "./Pip";
export function Upload({
  user,
  add,
}: {
  user: string;
  add: (p: Photo) => void;
}) {
  return (
    <label>
      Upload inspiration
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file)
            try {
              add(await upload(file, user));
            } catch (err) {
              alert(err);
            }
          e.target.value = "";
        }}
      />
    </label>
  );
}
export default function Discover({
  d,
  change,
  open,
  user,
}: {
  d: Draft;
  change: (d: Draft) => void;
  open: (b: Board) => Promise<void>;
  user: string;
}) {
  const { step, answers, photos, template } = d;
  const [busy, setBusy] = useState(false),
    [error, report] = useState(""),
    [aiImages, request] = useState(false);
  function go(step: number) {
    change({ ...d, step, detail: 0, editing: true });
    scrollTo(0, 0);
  }
  async function create(ai: boolean) {
    setBusy(true);
    report("");
    try {
      let b = board(
        template,
        answers["15.5"] || answers["15.0"] || "Vihara’s adventures",
        photos,
        [
          ...new Set(
            [
              "15.1",
              "15.6",
              "14.0",
              "15.2",
              "15.3",
              "1.0",
              "2.1",
              "5.1",
              "9.0",
              "12.0",
              "0.0",
            ]
              .map((k) => answers[k])
              .filter(Boolean),
          ),
        ],
      );
      if (ai) {
        const input = Object.fromEntries(
          stages.flatMap((s, i) =>
            s.q.map((q, j) => [q, answers[i + "." + j]]).filter((x) => x[1]),
          ),
        );
        const r = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input, template: names[template], aiImages }),
        });
        if (!r.headers.get("content-type")?.includes("application/json"))
          throw Error("Generation server unavailable.");
        const { plan, images, error, warning } = await r.json();
        if (!r.ok) throw Error(error);
        if (
          warning &&
          !confirm(
            warning + " Continue with available images and sample artwork?",
          )
        )
          return;
        b = board(
          template,
          plan.boardTitle,
          [...photos, ...images],
          [
            plan.priorities[0],
            plan.affirmations[0],
            plan.quotes[0],
            plan.shortTerm[0],
            plan.longTerm[0],
          ],
        );
        Object.assign(b, { plan });
      }
      b.design = [
        ...Array.from({ length: 8 }, (_, i) => answers["13." + i] || ""),
        ...[
          "15.0",
          "5.0",
          "5.1",
          "8.0",
          "6.0",
          "9.0",
          "2.1",
          "12.0",
          "11.0",
          "1.0",
          "15.2",
          "15.3",
        ].map((k) => answers[k] || ""),
      ];
      await open(b);
    } catch (e) {
      report(String(e));
    } finally {
      setBusy(false);
    }
  }
  if ((d.intro ?? 0) < 3 || step < 16)
    return <Story {...{ d, change, user }} />;
  return (
    <main className="panel review">
      <Isii happy />
      <h2>Your dreams are all here, sweetie!</h2>
      <p>Isii’s final little check, Vihara: does this feel like you? Give it a twirl, make your next move, and let’s turn these diary pages into your vision board.</p>
      <button onClick={() => change({ ...d, intro: 0 })}>
        Edit travel pass
      </button>
      <p>
        {d.profile?.gender === "Self-describe"
          ? d.profile.custom
          : d.profile?.gender}{" "}
        · {d.profile?.age}
      </p>
      {stages.map((s, i) => (
        <div key={i}>
          <button onClick={() => go(i)}>Edit {s.title}</button>
          {s.q.map(
            (q, j) =>
              answers[i + "." + j] && (
                <p key={j}>
                  {q} — {answers[i + "." + j]}
                </p>
              ),
          )}
          {i === 14 && photos.length + " images"}
        </div>
      ))}
      <label>
        Template
        <select
          value={template}
          onChange={(e) => change({ ...d, template: +e.target.value })}
        >
          {names.map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <p>
        AI creation sends written answers to Gemini and photo searches to
        configured providers. Leave sensitive details out.
      </p>
      <label>
        <input
          type="checkbox"
          checked={aiImages}
          onChange={() => request(!aiImages)}
        />{" "}
        Generate one original image with Gemini
      </label>
      <button onClick={() => go(15)}>Previous</button>
      <button disabled={busy} className="primary" onClick={() => create(true)}>
        {busy ? "Brewing Vihara's board…" : "CREATE VIHARA'S VISION BOARD"}
      </button>
      <button disabled={busy} onClick={() => create(false)}>
        Create manually without AI
      </button>
      <p role="alert">{error}</p>
    </main>
  );
}
