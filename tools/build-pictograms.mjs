// 全ページ共通のピクトグラム（64×64・2色調）を assets/icons/pictograms.svg にまとめる。
// 線は currentColor、面は下の5色だけを使う。使い方は DESIGN.md「絵と図」を参照。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "assets/icons/pictograms.svg");
const M = "#bfe5d9"; // mint
const S = "#cfe6f2"; // sky
const Y = "#f7d96f"; // yellow
const C = "#f4b9a7"; // coral
const W = "#ffffff";

const p = (d, fill = "none") => `<path d="${d}"${fill === "none" ? "" : ` fill="${fill}"`}/>`;
const r = (x, y, w, h, rx = 0, fill = "none") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${fill === "none" ? "" : ` fill="${fill}"`}/>`;
const c = (cx, cy, rad, fill = "none") => `<circle cx="${cx}" cy="${cy}" r="${rad}"${fill === "none" ? "" : ` fill="${fill}"`}/>`;
const dot = (cx, cy, rad = 2) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="currentColor" stroke="none"/>`;
const text = (x, y, size, value) => `<text x="${x}" y="${y}" font-size="${size}" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">${value}</text>`;
const person = (x, y, k, fill) => c(x, y, 5.5 * k, W) + p(`M${x - 10 * k} ${y + 23 * k}v-5a10 10 0 0 1 ${20 * k} 0v5z`.replace("a10 10", `a${10 * k} ${10 * k}`), fill);
const yen = (x, y, s = 1) => p(`M${x - 5 * s} ${y - 7 * s}l${5 * s} ${7 * s}l${5 * s} ${-7 * s}M${x} ${y}v${8 * s}M${x - 5 * s} ${y + 1 * s}h${10 * s}M${x - 5 * s} ${y + 5 * s}h${10 * s}`);
const house = (wall = W, roof = M) => r(14, 28, 36, 27, 2, wall) + p("M8 31L32 10l24 21-4 3L32 17 12 34z", roof);
const paper = (fill = W) => p("M16 7h23l11 11v39H16z", fill) + p("M39 7v11h11", S);

export const pictograms = {
  house: house() + r(27, 39, 10, 16, 1, Y) + r(18, 38, 5, 5) + r(41, 38, 5, 5),
  "house-damaged": house(W, C) + p("M34 28l-6 9 8 4-5 14") + p("M44 9l3-4M50 14l5-2"),
  "house-repair": house() + p("M25 48l9-9a6 6 0 0 1 7-7l-4 4 3 3 4-4a6 6 0 0 1-7 7l-9 9a2.2 2.2 0 0 1-3-3z", Y),
  "house-temporary": r(5, 27, 54, 25, 2, W) + p("M3 27l5-9h48l5 9z", M) + r(11, 36, 7, 16, 1, Y) + r(29, 36, 7, 16, 1, Y) + r(47, 36, 7, 16, 1, Y) + p("M21 35h4v6h-4zM39 35h4v6h-4z") + p("M23 27v25M41 27v25"),
  apartment: r(14, 8, 36, 48, 2, W) + r(14, 8, 36, 8, 2, M) + r(21, 22, 7, 7, 1, S) + r(36, 22, 7, 7, 1, S) + r(21, 34, 7, 7, 1, S) + r(36, 34, 7, 7, 1, S) + r(28, 46, 8, 10, 0, Y),
  key: c(21, 32, 12, Y) + c(18, 32, 3, W) + p("M33 32h24v7M49 32v6"),
  excavator: r(8, 46, 32, 10, 5, S) + dot(15, 51) + dot(33, 51) + p("M12 46V32h12l6-8h6v22z", Y) + p("M26 32h6v-4") + p("M36 30l10-18 9 14") + p("M49 27l11-3-1 12a7 7 0 0 1-9 0z", M),
  truck: r(4, 18, 34, 26, 2, M) + p("M38 26h11l10 10v8H38z", W) + p("M44 31h4l5 5h-9z", S) + c(16, 46, 5.5, W) + c(48, 46, 5.5, W),
  cityhall: r(10, 28, 44, 27, 1, W) + r(23, 18, 18, 37, 1, M) + p("M32 18V6l9 3-9 4", C) + r(28, 44, 8, 11, 0, Y) + p("M15 35h4M15 43h4M45 35h4M45 43h4M28 26h8M28 34h8") + p("M5 55h54"),
  bank: p("M7 25L32 9l25 16z", M) + p("M13 25v22M25 25v22M39 25v22M51 25v22") + r(8, 47, 48, 7, 1, Y),
  shop: r(11, 28, 42, 27, 1, W) + p("M9 12h46l4 14a6 6 0 0 1-11 2 6 6 0 0 1-11 0 6 6 0 0 1-10 0 6 6 0 0 1-11 0 6 6 0 0 1-11-2z", C) + r(17, 37, 14, 10, 1, S) + r(37, 36, 10, 19, 1, Y),
  factory: p("M7 55V30l14 8v-8l14 8v-8l14 8h8v17z", W) + p("M43 34l2-24h7l2 28", M) + p("M14 46h5M27 46h5M40 46h5") + p("M50 5c3-3 6 1 9-2"),
  school: p("M4 25L32 12l28 13-28 13z", M) + p("M17 31v12c8 7 22 7 30 0V31", W) + p("M54 28v15") + c(54, 46, 3, Y),
  shelter: p("M5 26C16 9 48 9 59 26v29H5z", W) + p("M5 26C16 9 48 9 59 26z", M) + person(22, 36, .75, Y) + person(42, 36, .75, C),
  hospital: r(9, 18, 46, 37, 2, W) + r(23, 8, 18, 47, 2, S) + p("M32 14v12M26 20h12") + r(28, 43, 8, 12, 0, Y) + p("M14 28h4M14 38h4M46 28h4M46 38h4"),
  person: c(32, 19, 11, W) + p("M11 57v-6a21 18 0 0 1 42 0v6z", M),
  family: person(18, 18, 1.15, M) + person(46, 18, 1.15, S) + person(32, 35, .9, Y),
  people: person(14, 25, 1, S) + person(50, 25, 1, Y) + person(32, 19, 1.4, M),
  elder: c(26, 15, 8, W) + p("M13 56V41a13 13 0 0 1 26 0v15z", M) + p("M48 56V35a5 5 0 0 0-9 0") + p("M19 12c2-6 12-6 14 0"),
  baby: c(32, 29, 18, W) + p("M29 12c1-7 9-5 6 0") + dot(25, 29) + dot(39, 29) + p("M27 36q5 5 10 0") + c(20, 34, 2, C) + c(44, 34, 2, C) + p("M16 47h32v9H16z", Y),
  wheelchair: c(25, 11, 5.5, W) + p("M25 20v17h15l7 14h6", "none") + c(26, 43, 13, S) + p("M25 20v17h15l7 14h6M25 27h12"),
  certificate: paper() + p("M23 24h18M23 31h18M23 38h9") + c(41, 45, 8, Y) + p("M37.500 45l2.500 2.500 4.500-5"),
  document: paper(M) + p("M23 26h19M23 34h19M23 42h19M23 50h11"),
  checklist: r(13, 10, 38, 47, 3, W) + r(24, 5, 16, 9, 2, Y) + p("M20 25l3 3 5-6M20 37l3 3 5-6M20 49l3 3 5-6") + p("M33 26h11M33 38h11M33 50h11"),
  camera: r(6, 18, 52, 36, 5, M) + p("M21 18l4-8h14l4 8", M) + c(32, 36, 11, W) + c(32, 36, 5, S) + dot(50, 25),
  yen: c(32, 32, 24, Y) + yen(32, 31, 1.5),
  coins: c(41, 25, 17, Y) + yen(41, 24, 1.05) + p("M6 40v11c0 3 6 5 12 5s12-2 12-5V40", W) + `<ellipse cx="18" cy="40" rx="12" ry="5" fill="${C}"/>` + p("M6 46c0 3 6 5 12 5s12-2 12-5"),
  loan: r(5, 13, 54, 28, 3, M) + c(32, 27, 9, W) + yen(32, 26, .75) + p("M50 50H18l5-6M18 50l5 6M14 50v0") + dot(12, 20) + dot(52, 34),
  calculator: r(14, 6, 36, 52, 4, W) + r(20, 12, 24, 11, 2, M) + [22, 32, 42].map((x) => [32, 41, 50].map((y) => dot(x, y, 2.8)).join("")).join(""),
  percent: c(32, 32, 24, M) + c(24, 25, 5, W) + c(40, 40, 5, W) + p("M42 20L22 44"),
  calendar: r(8, 12, 48, 44, 4, W) + p("M8 26V16a4 4 0 0 1 4-4h40a4 4 0 0 1 4 4v10z", C) + p("M20 6v11M44 6v11") + p("M18 35h5M30 35h5M42 35h5M18 45h5") + p("M31 45l4 4 8-9"),
  clock: c(32, 32, 24, W) + c(32, 32, 24, S) + c(32, 32, 17, W) + p("M32 21v12l8 5"),
  phone: p("M14 9l9-2 6 14-6 5c3 7 8 12 15 15l5-6 14 6-2 9c-1 5-5 7-10 6C26 52 12 38 8 19c-1-5 1-9 6-10z", M) + p("M38 9c9 1 16 8 17 17M38 18c4 1 7 4 8 8"),
  smartphone: r(18, 5, 28, 54, 5, W) + r(18, 12, 28, 37, 0, S) + dot(32, 54) + p("M25 27l5 5 9-10"),
  computer: r(7, 10, 50, 34, 3, W) + r(12, 15, 40, 24, 1, S) + p("M25 44l-3 11h20l-3-11", M) + p("M20 23h16M20 30h24"),
  tools: p("M37 20a11 11 0 0 1 14-11l-7 7 5 5 7-7a11 11 0 0 1-15 13L22 46a5.500 5.500 0 0 1-8-8z", M) + p("M9 12l6-4 7 8-2 5 26 26 7 1 4 7-5 5-7-4-1-7-26-26-5 1z", Y),
  helmet: p("M10 42a22 22 0 0 1 44 0z", Y) + p("M26 21v14M38 21v14") + p("M27 20c0-6 10-6 10 0") + r(6, 42, 52, 8, 4, W),
  water: p("M8 18h22v-6h-7V7h20v5h-7v6h5a14 14 0 0 1 14 14v6H43v-4a4 4 0 0 0-4-4H8z", M) + p("M49 43c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z", S),
  drop: p("M32 6c10 14 18 23 18 34a18 18 0 0 1-36 0C14 29 22 20 32 6z", S) + p("M22 41a10 10 0 0 0 9 9"),
  well: p("M7 20L32 7l25 13z", C) + p("M15 20v18M49 20v18M32 20v8") + r(27, 28, 10, 8, 1, S) + p("M9 38h46v18H9z", W) + p("M9 47h46M21 38v9M40 38v9M30 47v9M48 47v9M14 47v9"),
  bulb: p("M22 43c0-6-9-9-9-20a19 19 0 0 1 38 0c0 11-9 14-9 20z", Y) + p("M23 49h18M26 55h12") + p("M34 15l-7 11h10l-6 10"),
  trash: p("M22 19c-14 11-15 37-4 37h28c11 0 10-26-4-37z", M) + p("M22 19l-6-11 9 3 7-4 7 4 9-3-6 11z", W) + p("M25 32l3 13M39 32l-3 13"),
  speech: p("M6 9h38v25H22l-9 8v-8H6z", M) + p("M50 22h8v24h-6v8l-9-8H27v-6", W) + p("M15 18h20M15 25h13"),
  question: p("M8 9h48v36H32L20 56V45H8z", S) + p("M25 22c0-9 14-9 14 0 0 6-7 5-7 11") + dot(32, 38.500, 2.200),
  search: c(27, 27, 18, W) + c(27, 27, 12, S) + p("M40 40l15 15") + p("M37 43l6-6 14 14a4 4 0 0 1-6 6z", Y),
  pin: p("M32 58C20 42 13 34 13 25a19 19 0 0 1 38 0c0 9-7 17-19 33z", C) + c(32, 25, 8, W),
  map: p("M6 15l17-6 18 6 17-6v40l-17 6-18-6-17 6z", W) + p("M23 9v40l-17 6V15zM41 15v40l17-6V9z", M) + p("M32 39c-5-7-7-9-7-13a7 7 0 0 1 14 0c0 4-2 6-7 13z", C) + dot(32, 26),
  book: p("M32 16C24 9 14 9 6 11v40c9-2 18-1 26 5 8-6 17-7 26-5V11c-8-2-18-2-26 5z", W) + p("M32 16v40") + p("M13 21c5-1 9 0 13 2M13 30c5-1 9 0 13 2") + p("M40 23c4-2 8-3 12-2v14l-6-4-6 5z", Y),
  mail: r(6, 14, 52, 38, 3, W) + p("M7 16l25 21 25-21", M) + p("M8 50l17-18M56 50L39 32"),
  heart: p("M32 55C12 41 6 31 6 22a13 13 0 0 1 26-4 13 13 0 0 1 26 4c0 9-6 19-26 33z", C) + p("M15 22a5 5 0 0 1 5-6"),
  care: p("M32 33C20 25 17 19 17 14a7.500 7.500 0 0 1 15-2 7.500 7.500 0 0 1 15 2c0 5-3 11-15 19z", C) + p("M4 41h10l7-3h12a4 4 0 0 1 0 8H24M34 45l16-9a4.500 4.500 0 0 1 5 7L37 56H14l-3-2H4z", M),
  handshake: p("M4 18l12-3 9 4 7-3 8-1 8 3 12-2v23l-8 2-15 12a4 4 0 0 1-5 0L14 41H4z", Y) + p("M32 16L22 27c2 5 8 5 12 0l4-1 14 15M42 46l-6-6M36 51l-6-6"),
  medical: r(6, 19, 52, 36, 4, W) + p("M22 19v-8h20v8", M) + c(32, 37, 12, C) + p("M32 30v14M25 37h14"),
  bath: p("M6 34h52v6a15 15 0 0 1-15 15H21A15 15 0 0 1 6 40z", S) + p("M21 27c-5-6 5-9 0-16M33 27c-5-6 5-9 0-16M45 27c-5-6 5-9 0-16"),
  food: p("M7 32h50c0 13-9 22-18 23H25C16 54 7 45 7 32z", C) + p("M13 32c0-15 38-15 38 0z", W) + p("M24 25l3 1M34 23l3 1M41 27l2 1") + p("M22 14c-3-4 3-5 0-9M34 13c-3-4 3-5 0-9"),
  car: p("M10 32l6-15h32l6 15z", S) + r(5, 32, 54, 16, 4, C) + p("M32 17v15") + r(10, 48, 9, 7, 2, W) + r(45, 48, 9, 7, 2, W) + dot(14, 40, 3) + dot(50, 40, 3),
  bus: r(9, 8, 46, 42, 5, Y) + r(14, 17, 36, 16, 2, S) + p("M32 17v16") + dot(18, 42, 2.800) + dot(46, 42, 2.800) + r(14, 50, 8, 6, 1, W) + r(42, 50, 8, 6, 1, W),
  bed: p("M6 14v40M6 44h52v10M58 44v-8a6 6 0 0 0-6-6H26v14", M) + c(16, 34, 6, Y) + p("M36 20h9l-9 0M40 8h9l-9 10h9"),
  tractor: p("M16 34V12h20l6 18h13v14H22z", C) + p("M22 18h10l4 12H22z", S) + c(20, 43, 13, W) + c(20, 43, 5, Y) + c(50, 47, 8, W) + p("M49 30V20"),
  crop: p("M32 57V28") + p("M32 32C32 18 21 12 8 13c0 14 10 21 24 19z", M) + p("M32 26c0-12 10-18 24-17 0 13-10 20-24 17z", Y) + p("M12 57h40"),
  fish: p("M5 33c12-18 32-18 42-2l12-10v24L47 35C37 51 17 50 5 33z", S) + dot(17, 30, 2.500) + p("M28 22c5 7 5 16 0 22"),
  chart: r(9, 34, 11, 21, 2, M) + r(26, 23, 11, 32, 2, Y) + r(43, 12, 11, 43, 2, C) + p("M4 56h56"),
  trend: p("M7 8v48h51") + p("M14 18l13 13 10-5 16 18", "none") + c(14, 18, 4, Y) + c(27, 31, 4, M) + c(37, 26, 4, S) + c(53, 44, 4, C),
  megaphone: p("M10 26h13l25-14v40L23 38H10a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z", Y) + p("M23 26v12") + p("M14 38l4 17h9l-4-17", W) + p("M54 25c4 4 4 10 0 14"),
  shield: p("M32 6l22 8v16c0 14-9 23-22 28C19 53 10 44 10 30V14z", M) + p("M21 31l8 8 15-16"),
  warning: p("M32 8l27 47H5z", Y) + p("M32 25v15") + dot(32, 47.500, 2.400),
  scale: p("M32 8v44M18 55h28M12 17l40-4") + c(32, 11, 4, Y) + p("M12 17L4 37h16z", W) + p("M52 13l-8 20h16z", W) + p("M4 37a8 8 0 0 0 16 0z", M) + p("M44 33a8 8 0 0 0 16 0z", C),
  flag: p("M14 5v54M8 59h13") + p("M14 9c12-6 20 7 36 0v24c-16 7-24-6-36 0z", C),
  road: p("M24 8h16l18 48H6z", M) + p("M32 14v7M32 28v9M32 45v11"),
  stairs: p("M5 56V45h14V34h14V23h14V12h12v44z", M) + p("M10 28L36 6M36 6h-9M36 6v8"),
  newspaper: r(8, 10, 40, 46, 2, W) + p("M48 22h8v29a5 5 0 0 1-8 0z", M) + r(15, 17, 26, 11, 1, S) + p("M15 35h26M15 42h26M15 49h16"),
  bag: r(8, 21, 48, 34, 4, Y) + p("M22 21v-6a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v6") + p("M8 35h48") + r(28, 31, 8, 9, 1, W),
  shovel: p("M44 6l14 14M51 13L30 34") + p("M22 28l14 14-7 11c-6 6-17 5-22 4-1-5-1-16 4-22z", S) + p("M17 47l9-9"),
  pet: p("M32 33c9 0 15 9 15 15 0 7-8 7-15 5-7 2-15 2-15-5 0-6 6-15 15-15z", C) + `<ellipse cx="12" cy="30" rx="5" ry="7" fill="${W}"/><ellipse cx="25" cy="17" rx="5.500" ry="8" fill="${W}"/><ellipse cx="40" cy="17" rx="5.500" ry="8" fill="${W}"/><ellipse cx="52" cy="30" rx="5" ry="7" fill="${W}"/>`,
  rain: p("M18 33a11 11 0 0 1 0-22 15 15 0 0 1 28 3 10 10 0 0 1 1 19z", W) + p("M20 39l-3 6M32 39l-3 6M44 39l-3 6") + p("M4 55c5-5 9-5 14 0s9 5 14 0 9-5 14 0 9 5 14 0"),
  livecam: r(8, 12, 36, 20, 4, W) + c(18, 22, 5, S) + p("M44 17l12-5v20l-12-5") + p("M24 32v8") + p("M4 48c5-5 9-5 14 0s9 5 14 0 9-5 14 0 9 5 14 0M4 57c5-5 9-5 14 0s9 5 14 0 9-5 14 0 9 5 14 0"),
  lock: r(12, 28, 40, 29, 4, Y) + p("M20 28v-8a12 12 0 0 1 24 0v8") + c(32, 41, 4, W) + p("M32 45v5"),
  link: p("M27 37l10-10") + p("M29 20l8-8a10.600 10.600 0 0 1 15 15l-8 8") + p("M35 44l-8 8a10.600 10.600 0 0 1-15-15l8-8"),
  table: r(6, 11, 52, 42, 3, W) + p("M6 24V14a3 3 0 0 1 3-3h46a3 3 0 0 1 3 3v10z", M) + p("M6 38h52M23 11v42M41 11v42"),
  meeting: person(17, 18, .95, M) + person(47, 18, .95, S) + person(32, 12, .95, C) + p("M5 42h54l-4 14H9z", Y),
  accessible: c(32, 32, 25, M) + c(32, 17, 4.500, W) + p("M17 26c10 3 20 3 30 0M27 28v8l-5 14M37 28v8l5 14M27 37h10"),
  sign: p("M29 28h6v30h-6z", W) + p("M9 9h38l9 8-9 8H9z", Y) + p("M55 32H20l-8 6 8 6h35z", M),
};

const body = Object.entries(pictograms)
  .map(([id, art]) => `<symbol id="${id}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${art}</symbol>`)
  .join("\n");
const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<!-- 自動生成: tools/build-pictograms.mjs。直接編集しない。 -->\n<svg xmlns="http://www.w3.org/2000/svg">\n${body}\n</svg>\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(output) || fs.readFileSync(output, "utf8") !== svg) {
      console.error("assets/icons/pictograms.svg が古くなっています。node tools/build-pictograms.mjs を実行してください。");
      process.exit(1);
    }
    console.log(`ピクトグラム ${Object.keys(pictograms).length} 種は最新です。`);
  } else {
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, svg);
    console.log(`ピクトグラム ${Object.keys(pictograms).length} 種を生成しました。`);
  }
}
