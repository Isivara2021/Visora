// Small vector prints stay self-contained when the editor serializes a board.
export function print(width: number, height: number, body: string) {
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
    )
  );
}
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
export function bouquet(rose: string) {
  const flower = (
    x: number,
    y: number,
    k: number,
  ) => `<g transform="translate(${x} ${y}) scale(${k})">
 ${repeat(
   3,
   (r) =>
     `<g transform="rotate(${r * 21}) scale(${1 - r * 0.27})">${repeat(
       9,
       (i) => `<g transform="rotate(${i * 40})">
 <path d="M0 0 Q-42 -47 -14 -54 Q-5 -62 4 -53 Q32 -56 19 -22 Z" fill="${rose}" stroke="#fff4dc" stroke-width="1.6"/>
 <path d="M0 0 Q-42 -47 -14 -54 Q-5 -62 4 -53 Q32 -56 19 -22 Z" fill="${i % 2 ? "#ffede1" : "#771625"}" opacity=".${((i * 7 + r) % 4) + 1}"/>
 <path d="M0 0 Q-16 -28 -10 -46 M0 0 Q10 -21 12 -42 M0 0 L-2 -41" fill="none" stroke="#fff5d8" opacity=".46"/></g>`,
     )}</g>`,
 )}
 <circle r="10" fill="#662922"/>${repeat(14, (i) => `<circle transform="rotate(${i * 26})" cy="-10" r="2.2" fill="#ffce76"/>`)}</g>`;
  return print(
    214,
    294,
    `<g stroke="#fff5dd" stroke-width="6" stroke-linejoin="round">
 <path d="M64 288 Q134 182 94 73 M94 222 Q94 170 168 114 M90 238 Q102 193 47 152" fill="none"/>
 ${repeat(
   9,
   (
     i,
   ) => `<g transform="translate(${82 + i * 3} ${260 - i * 22}) rotate(${i % 2 ? -52 : 44}) scale(${0.68 + (i % 3) * 0.11})">
 <path d="M0 0 Q-43 -38 0 -104 Q35 -47 0 0" fill="${i % 3 ? "#455b40" : "#899264"}"/>
 <path d="M0 0 L0 -92 M0 -28 L-14 -53 M0 -37 L13 -62 M0 -55 L-9 -73" stroke="#d9cf97" stroke-width="1.5" fill="none"/></g>`,
 )}
 </g><path d="M64 288 Q134 182 94 73 M94 222 Q94 170 168 114 M90 238 Q102 193 47 152" fill="none" stroke="#5d673c" stroke-width="3"/>
 ${flower(158, 137, 0.78)}${flower(92, 71, 1.14)}${flower(49, 166, 0.75)}`,
  );
}
export function ticket(color: string) {
  return print(
    256,
    86,
    `<path d="M2 2 H254 V33 a10 10 0 0 0 0 20 V84 H2 V53 a10 10 0 0 0 0 -20 Z" fill="#fbebce"/>
 <g fill="none" stroke="${color}"><rect x="15" y="8" width="226" height="70"/><path d="M183 2 V84" stroke-width="2" stroke-dasharray="4 4"/><path d="M26 31H171 M26 57H171"/></g>
 <g fill="${color}" text-anchor="middle"><text x="99" y="24" font-family="monospace" font-size="11" letter-spacing="2">ONE WAY • 01</text>
 <text x="99" y="51" font-family="Georgia" font-size="20" font-weight="bold">ADVENTURE</text>
 <text x="98" y="72" font-family="monospace" font-size="10" letter-spacing="2">VIHARA EXPRESS</text>
 ${repeat(15, (i) => `<rect x="${191 + i * 3}" y="17" width="${1 + (i % 2)}" height="50"/>`)}</g>`,
  );
}
export const postmark = print(
  196,
  116,
  `<g fill="none" stroke="#763932" stroke-width="2"><circle cx="58" cy="58" r="54"/><circle cx="58" cy="58" r="49"/><circle cx="58" cy="58" r="31" stroke-dasharray="2 3"/>
 ${repeat(5, (i) => `<path d="M98 ${40 + i * 9} q22 -12 48 0 t48 0"/>`)}
 <path d="M34 57 L81 39 L66 78 L55 63 Z M55 63 L81 39"/></g><g font-family="monospace" fill="#763932" font-size="12" text-anchor="middle" letter-spacing="2"><text x="59" y="24">AIR MAIL</text><text x="59" y="100">ISII</text></g>`,
);
export function strip(w: number) {
  return print(
    w,
    22,
    `<rect width="100%" height="100%" fill="#241f1c"/>${repeat(Math.floor(w / 23), (i) => `<rect x="${i * 23 + 7}" y="6" width="12" height="10" rx="2" fill="#e9dcc4"/>`)}`,
  );
}
export function landscapes() {
  return [
    ["#ebae89", "#a44c3f", "#543743"],
    ["#9dbebf", "#38727a", "#14364a"],
    ["#eac990", "#878851", "#334733"],
  ].map(([sky, hill, land], i) =>
    print(
      200,
      200,
      `
 <rect width="200" height="200" fill="${sky}"/>
 <circle cx="${48 + i * 49}" cy="${62 + i * 12}" r="34" fill="#fff2c7"/>
 <path d="M0 125 L${45 + i * 38} 61 L166 135 L200 91 V200 H0" fill="${hill}"/>
 <path d="M0 ${96 + i * 22} Q72 190 200 ${112 - i * 16} V200 H0" fill="${land}"/>
 ${repeat(7, (j) => `<path d="M${10 + j * 8} ${151 + j * 7} q50 -16 135 -5" stroke="#ffedc9" fill="none" opacity=".55"/>`)}
 ${repeat(3, (j) => `<path d="M${114 - i * 33 + j * 16} ${24 + j * 10} q6 -3 10 4 q4 -7 11 -6" fill="none" stroke="${land}" stroke-width="2"/>`)}`,
    ),
  );
}
