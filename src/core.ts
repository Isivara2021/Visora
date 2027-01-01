import { get, set, del, entries } from "idb-keyval";
const env = import.meta.env;
export const db =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
    ? (await import("@supabase/supabase-js")).createClient(
        env.VITE_SUPABASE_URL,
        env.VITE_SUPABASE_PUBLISHABLE_KEY,
      )
    : null;
export type Photo = {
  src: string;
  credit?: string;
  url?: string;
  private?: boolean;
};
export type Board = {
  id: string;
  title: string;
  template: number;
  photos: Photo[];
  lines: string[];
  quotes?: string[];
  themes?: string[];
  height?: number;
  design?: string[];
  canvas?: object;
  plan?: {
    colorPalette: string[];
    layoutSuggestion: string;
    quotes?: string[];
    affirmations?: string[];
    decorations: string[];
  };
  preview?: string;
  date: number;
};
export type Draft = {
  version?: number;
  profile?: { name?: string; gender?: string; custom?: string; age?: string };
  intro?: number;
  detail?: number;
  editing?: boolean;
  step: number;
  answers: Record<string, string>;
  photos: Photo[];
  template: number;
};
export const initial: Draft = {
  version: 2,
  step: 0,
  profile: { name: "Vihara" },
  answers: {
    "0.0": "Dreamer, Explorer",
    "1.0": "Adventure, Coffee, Chocolates, Roses, Flowers",
    "5.0": "Travelling, Adventures",
    "6.0": "Dance",
    "9.0": "Coffee, Journaling",
    "10.0": "Writing, Chess, Dancing",
    "13.3": "Flowers",
  },
  photos: [],
  template: 0,
};
export const names =
  "Old Money Elegance|Dark Academia|Minimalist Dreams|Luxury Lifestyle|Soft Neutral|Vintage Journal|Travel Dreams|Career Ambitions|Wellness and Balance|Romantic Life|European Summer|Modern Editorial|Cottagecore|Monochrome|Pinterest Collage".split(
    "|",
  );
export const colors =
  "eee8d9 302921 f8f8f4 252422 ece1d7 dac5a6 d7e7ef e3e1db e1e9db f2dad7 ffeecd fbf7ed d7ddc6 dddddd f6e7d4".split(
    " ",
  );
export const fonts = [
  "Georgia",
  "Cormorant Garamond",
  "DM Sans",
  "Caveat",
  "Courier New",
];
export const sample = (i: number) => ({ src: "/" + (i % 9) + ".webp" });
export function board(
  template: number,
  title = names[template],
  photos: Photo[] = [],
  lines: string[] = [],
): Board {
  return {
    height: 1250,
    id: crypto.randomUUID(),
    title,
    template,
    photos,
    lines,
    date: Date.now(),
  };
}
export function check({ error }: { error: { message: string } | null }) {
  if (error) throw Error(error.message);
}
export async function save(b: Board, user: string) {
  b.date = Date.now();
  if (!user) return set("board:" + b.id, b);
  check(await db!.from("vision_boards").upsert({ id: b.id, payload: b }));
}
export async function list(user: string): Promise<Board[]> {
  if (!user)
    return (await entries<string, Board>())
      .filter(([k]) => typeof k === "string" && k.startsWith("board:"))
      .map(([, v]) => v);
  const r = await db!.from("vision_boards").select("payload");
  check(r);
  return r.data!.map((x) => x.payload);
}
export async function remove(id: string, user: string) {
  if (!user) return del("board:" + id);
  check(await db!.from("vision_boards").delete().eq("id", id));
}
function resume(d: Draft = initial): Draft {
  if (d.version === 2) return d;
  const a = d.answers;
  return {
    ...d,
    version: 2,
    detail: 0,
    answers: {
      ...a,
      "2.0": a["2.1"] || "",
      "13.0": a["13.1"] || "",
      "13.1": a["13.3"] || "",
      "13.2": a["13.6"] || "",
      "13.3": a["13.7"]?.split(", ")[0] || "",
      "15.1": a["15.5"] || "",
    },
  };
}
export async function draft(user: string): Promise<Draft> {
  if (!user) return resume(await get("draft"));
  const r = await db!
    .from("questionnaire_responses")
    .select("payload")
    .maybeSingle();
  check(r);
  return resume(r.data?.payload || initial);
}
export async function persist(payload: Draft, user: string) {
  if (!user) return set("draft", payload);
  check(
    await db!
      .from("questionnaire_responses")
      .upsert({ owner: user, payload }, { onConflict: "owner" }),
  );
}
export async function upload(file: File, user: string): Promise<Photo> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8000000)
    throw Error("Choose JPEG, PNG or WebP under 8 MB.");
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas"),
    s = Math.min(1, 1400 / Math.max(img.width, img.height));
  c.width = img.width * s;
  c.height = img.height * s;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const src = c.toDataURL("image/webp", 0.85);
  if (user) {
    const path = user + "/" + crypto.randomUUID() + ".webp";
    check(
      await db!.storage
        .from("inspiration")
        .upload(path, await (await fetch(src)).blob()),
    );
  }
  return { src, private: true };
}
