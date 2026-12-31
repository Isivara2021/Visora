import { bouquet, ticket, postmark, strip, print } from "./stationery";
import { Canvas, FabricImage, Textbox, Rect, Shadow } from "fabric";
import { type Board, colors, fonts, sample } from "./core";
export const W = 1200,
  H = 820;
export function picture(src: string) {
  return FabricImage.fromURL(src, { crossOrigin: "anonymous" });
}
const palettes: Record<string, string> = {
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
const layouts = [
  [
    [210, 240, 350, 390, -5],
    [615, 157, 390, 210, 3],
    [998, 211, 320, 326, 5],
    [217, 626, 329, 273, 4],
    [601, 680, 355, 187, -3],
    [989, 587, 340, 351, -4],
  ],
  [
    [269, 320, 538, 640, 0],
    [664, 496, 226, 243, 0],
    [979, 496, 360, 243, 0],
    [161, 727, 242, 132, 0],
    [474, 727, 340, 120, 0],
    [912, 727, 490, 120, 0],
  ],
  [
    [600, 373, 500, 355, 0],
    [182, 321, 292, 251, 0],
    [1018, 321, 292, 251, 0],
    [182, 622, 292, 305, 0],
    [600, 679, 500, 193, 0],
    [1018, 622, 292, 305, 0],
  ],
];
export async function compose(c: Canvas, b: Board, t: number) {
  await Promise.all(
    fonts.slice(1, 4).map((f) => document.fonts.load('500 32px "' + f + '"')),
  );
  const d = b.design || [],
    seed = Array.from(b.title + d.join()).reduce(
      (v, x) => (v * 31 + x.charCodeAt(0)) >>> 0,
      t,
    );
  const style =
    t !== b.template ? "" : d[6] || d[0] || b.plan?.layoutSuggestion || "";
  const mode = /scrapbook|collage|vintage|romantic|coquette/i.test(style)
    ? 0
    : /magazine|editorial|minimal/i.test(style)
      ? 1
      : /panorama|coastal/i.test(style)
        ? 2
        : [1, 0, 1, 2, 1, 0, 2, 1, 2, 0, 2, 1, 0, 2, 0][t];
  const paint = (d[1] || "")
    .split(", ")
    .filter((x) => !d[2]?.includes(x))
    .map((x) => palettes[x])
    .filter(Boolean);
  const bg = paint[0] || b.plan?.colorPalette[0] || "#" + colors[t],
    ink =
      [1, 3, 5].reduce((a, i) => a + parseInt(bg.slice(i, i + 2), 16), 0) > 397
        ? "#242320"
        : "#fff9ec";
  const accent =
    paint[1] ||
    b.plan?.colorPalette[1] ||
    ["#c17a54", "#aa9061", "#91abbc", "#db9493", "#8ba68d"][t % 5];
  const font = /hand/i.test(d[3])
    ? fonts[3]
    : /type/i.test(d[3])
      ? fonts[4]
      : /sans/i.test(d[3])
        ? fonts[2]
        : /serif/i.test(d[3])
          ? fonts[1]
          : fonts[[1, 0, 2, 1, 1, 3, 0, 2, 1, 3, 1, 2, 0, 0, 3][t]];
  const tags = [
    /italy|amalfi|travel|coast/i,
    /home|interior|villa|apartment/i,
    /career|coffee|journal|writing|business/i,
    /forest|village|hike|nature/i,
    /romantic|flower|garden|rose/i,
    /health|yoga|fitness|balance/i,
    /paris|france|city/i,
    /reading|book|learn|academia/i,
    /ocean|beach|sea|surf/i,
  ];
  const score = (i: number) =>
    d
      .slice(8)
      .concat(d.slice(0, 1))
      .reduce((n, x, k) => n + (tags[i].test(x) ? 20 - k : 0), 0);
  const pool = Array.from({ length: 9 }, (_, i) => (i + seed) % 9).sort(
    (a, b) => score(b) - score(a),
  );
  const sources = [
    ...new Set([
      ...b.photos.map((p) => p.src),
      ...pool.map((i) => sample(i).src),
    ]),
  ];
  const flip = (seed + t + Math.floor(t / 3)) % 2 === 1 && mode !== 1;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 12;
  const ctx = tile.getContext("2d", { willReadFrequently: true })!;
  const signatures: Uint8ClampedArray[] = [];
  const unique: FabricImage[] = [];
  for (let start = 0; unique.length < 6 && start < sources.length;) {
    const batch = sources.slice(start, start + 6 - unique.length);
    start += batch.length;
    for (const image of await Promise.all(batch.map(picture))) {
      ctx.clearRect(0, 0, 12, 12);
      ctx.drawImage(image.getElement(), 0, 0, 12, 12);
      const pixels = ctx.getImageData(0, 0, 12, 12).data;
      if (
        signatures.some(
          (old) =>
            pixels.reduce((diff, v, i) => diff + Math.abs(v - old[i]), 0) <
            pixels.length * 6,
        )
      )
        continue;
      signatures.push(pixels);
      unique.push(image);
    }
  }
  const photos = await Promise.all(
    layouts[mode].map(async ([x, y, w, h, angle], i) => {
      const img = unique[i],
        scale = Math.max(w / img.width, h / img.height);
      return img.set({
        left: flip ? W - x : x,
        top: y,
        width: w / scale,
        height: h / scale,
        cropX: (img.width - w / scale) / 2,
        cropY: (img.height - h / scale) / 2,
        scaleX: scale,
        scaleY: scale,
        angle: angle * (flip ? -1 : 1),
        rx: 0,
      });
    }),
  );
  c.clear();
  c.backgroundColor = bg;
  function rect(
    x: number,
    y: number,
    width: number,
    height: number,
    fill: string,
    angle = 0,
    shadow = false,
  ) {
    c.add(
      new Rect({
        left: x,
        top: y,
        width,
        height,
        fill,
        angle,
        shadow: shadow
          ? new Shadow({ color: "#20150935", blur: 17, offsetY: 7 })
          : undefined,
      }),
    );
  }
  function text(
    value: string,
    x: number,
    y: number,
    width: number,
    size: number,
    height: number,
    f = font,
    color = ink,
    angle = 0,
  ) {
    if (!value) return;
    const o = new Textbox(
      value.length > 110 ? value.slice(0, 107) + "…" : value,
      {
        left: x,
        top: y,
        width,
        fontSize: size,
        fontFamily: f,
        fill: color,
        textAlign: "center",
        lineHeight: 1.04,
        angle,
      },
    );
    o.scale(Math.min(1, width / o.width, height / o.height));
    c.add(o);
  }
  const paper = "#fffaf0",
    dark = "#32281e",
    minimal = d[7]?.includes("Minimal");
  const ornaments: Promise<FabricImage>[] = [];
  function art(src: string, x: number, y: number, width: number, angle = 0) {
    ornaments.push(
      picture(src).then((img) => {
        img.scaleToWidth(width);
        return img.set({
          left: x,
          top: y,
          angle,
          perPixelTargetFind: true,
          shadow: new Shadow({ color: "#28191235", blur: 9, offsetY: 5 }),
        });
      }),
    );
  }
  const wine = ["#973e42", "#804058", "#b06044", "#785065", "#ae5444"][t % 5];
  if (!minimal) {
    const grid = await picture(
      print(
        W,
        H,
        `<defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="${ink}" stroke-width=".9" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/>`,
      ),
    );
    grid.scale(0.5);
    c.backgroundImage = grid.set({
      left: W / 2,
      top: H / 2,
      opacity: mode === 0 ? 0.16 : 0.08,
    });
  }
  photos.forEach((p, i) => {
    const { left: x, top: y, angle } = p,
      w = p.getScaledWidth(),
      h = p.getScaledHeight();
    if (!mode) rect(x, y, w + 21, h + 23, paper, angle, true);
    if (mode === 2 && !i) rect(x, y, w + 16, h + 16, paper, 0, true);
    c.add(p);
    if (!mode && !minimal && i % 2 === 0)
      art(
        print(
          128,
          34,
          `<path fill="${accent}" opacity=".87" d="M0 0H128l-5 8 5 7 -6 10 6 9 H0l5 -8 -5 -9 6 -8Z"/><path d="M7 5H120M7 29H120" stroke="#fff9dc" stroke-dasharray="5 4"/>`,
        ),
        x,
        y - h / 2,
        116,
        angle - 6,
      );
  });
  const l = b.lines,
    focus = d[8] || (b.plan ? l[0] : d[13]) || "",
    goals =
      focus === b.title ? "" : focus.split(", ").slice(0, 5).join("   ·   ");
  const quote =
    (b.plan
      ? l[1]
      : l.find(
          (x) =>
            x !== focus &&
            x !== b.title &&
            !/^(Dreamer, Explorer|Coffee, Journaling)$/.test(x),
        )) || "A little more of what I love";
  if (!mode) {
    rect(600, 418, 447, 315, paper, -2, true);
    rect(600, 262, 136, 33, accent, 3);
    rect(600, 469, 302, 1, wine, -2);
    if (!minimal) art(postmark, 825, 293, 120, 13);
    text(goals.toUpperCase(), 585, 315, 300, 16, 37, fonts[2], dark, -2);
    text(b.title, 600, 393, 365, 55, 110, d[3] ? font : fonts[1], dark, -2);
    text(quote, 600, 505, 365, 33, 74, fonts[3], dark, -2);
  } else {
    const x = mode === 1 ? 858 : 600,
      y = mode === 1 ? 178 : 95,
      w = mode === 1 ? 592 : 760;
    if (!minimal && mode === 1) {
      rect(x, 31, w, 1, ink);
      text(
        "V I H A R A     /     T H E   D I A R Y     •     " +
          String(t + 1).padStart(2, "0"),
        x,
        16,
        w,
        12,
        20,
        fonts[2],
      );
    }
    text(goals.toUpperCase(), x, mode === 1 ? 69 : 35, w, 17, 34, fonts[4]);
    text(b.title, x, y, w, mode === 1 ? 76 : 82, mode === 1 ? 143 : 76);
    text(
      quote,
      x,
      mode === 1 ? 302 : 157,
      mode === 1 ? 350 : w,
      33,
      mode === 1 ? 68 : 40,
      fonts[3],
    );
    rect(x, mode === 1 ? 350 : 184, w, 2, ink);
  }
  const captions = [
    ...new Set([d[18], d[19], b.plan ? l[2] : d[12], ...l, d[15]]),
  ]
    .filter(
      (x) =>
        x && ![quote, focus, b.title, "Dreamer, Explorer", "Dance"].includes(x),
    )
    .slice(0, 2);
  if (!minimal) {
    if (mode === 1) {
      art(strip(1128), 600, 655, 1128);
      art(strip(1128), 600, 799, 1128);
      art(bouquet(t === 1 ? "#a53d53" : "#ce6571"), 530, 349, 159, 16);
      art(ticket(wine), 154, 584, 245, -9);
      art(postmark, 1113, 316, 140, -12);
    } else if (mode === 2) {
      art(bouquet("#da786b"), 851, 519, 174, 24);
      art(ticket(wine), 338, 555, 228, -11);
      art(postmark, 1040, 128, 168, 9);
    } else {
      art(bouquet("#ca5861"), 866, 552, 170, 19);
      art(ticket(wine), 270, 465, 215, -12);
      art(bouquet("#e9a48b"), 50, 289, 116, -21);
    }
    c.add(...(await Promise.all(ornaments)));
  }
  const notes =
    captions.length || minimal
      ? captions
      : [d[12]?.includes("Dance") ? "One more dance ♡" : "Little joys ♡"];
  for (const [i, v] of notes.entries()) {
    const p = photos[(mode === 1 ? [2, 1] : [5, 3])[i]],
      w = Math.min(251, p.getScaledWidth() - 20),
      y = p.top + p.getScaledHeight() * 0.32,
      angle = p.angle + (i ? 3 : -4),
      h = v.length > 26 ? 65 : 44;
    rect(p.left, y, w, h, paper, angle, true);
    text(v, p.left, y, w - 14, 25, h - 6, fonts[3], dark, angle);
  }
  c.requestRenderAll();
}
