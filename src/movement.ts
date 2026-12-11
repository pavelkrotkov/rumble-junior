// Original joint keyframes in side or three-quarter view, on a 240 x 180 stage.
// Each pose locates head, shoulders, hips, two elbows/hands and two knees/feet.
type Point = [number, number];
const pose = (coordinates: string): Point[] =>
  coordinates.split(" ").map((p) => p.split(",").map(Number) as Point);
const poses: Record<string, Point[]> = {};
function define(name: string, coords: string) {
  poses[name] = pose(coords);
}
define(
  "stand",
  "119,38 119,58 118,99 96,77 90,98 142,78 149,99 102,128 98,153 134,128 140,153",
);
define(
  "guard",
  "123,40 120,60 115,99 137,81 145,53 107,82 127,55 135,124 145,152 98,125 88,152",
);
define(
  "squat",
  "124,66 118,85 100,116 140,91 162,84 132,95 151,91 131,126 141,153 107,129 90,153",
);
define(
  "crouch",
  "120,96 116,108 108,132 126,125 129,140 104,124 103,139 132,134 143,153 93,135 86,153",
);
define(
  "hinge",
  "153,68 140,80 106,98 145,100 151,119 129,104 132,123 126,123 139,153 99,124 91,153",
);
define(
  "reach",
  "119,38 119,58 118,99 135,38 144,15 99,80 94,101 102,128 98,153 134,128 140,153",
);
define(
  "tall",
  "119,31 119,51 118,92 99,35 89,15 138,35 148,15 102,121 98,148 134,121 140,148",
);
define(
  "knee",
  "119,39 119,59 117,99 98,83 118,90 148,68 151,47 89,102 85,128 127,127 136,153",
);
define(
  "balance",
  "119,39 119,59 117,99 89,65 70,56 145,65 165,56 89,112 105,131 124,128 129,153",
);
define(
  "star",
  "119,38 119,58 118,99 91,53 66,44 147,53 171,44 94,124 76,153 141,125 161,153",
);
define(
  "clap",
  "121,40 120,60 118,99 137,80 147,62 131,79 147,62 102,128 98,153 134,128 140,153",
);
define(
  "touch",
  "116,46 118,64 118,100 125,85 137,103 146,79 154,60 105,128 101,153 139,103 147,128",
);
define(
  "all4",
  "150,85 137,98 93,99 144,120 146,151 129,122 131,151 102,145 80,151 87,143 65,150",
);
define(
  "crawl",
  "155,83 142,96 99,99 157,116 165,147 137,119 132,151 116,140 97,149 83,140 64,147",
);
define(
  "sitback",
  "139,92 126,105 90,127 137,128 151,151 115,129 132,151 109,148 76,151 95,146 66,150",
);
define(
  "bird",
  "150,85 137,98 93,99 144,120 146,151 129,122 131,151 102,145 80,151 63,101 33,102",
);
define(
  "sit",
  "121,82 119,101 109,145 96,126 88,151 137,125 143,151 131,121 149,151 110,121 124,150",
);
define(
  "seattap",
  "121,82 119,101 109,145 96,126 88,151 137,125 143,151 131,121 150,139 110,121 124,150",
);
define(
  "wallout",
  "134,51 130,69 117,103 152,72 176,70 150,78 176,78 106,129 97,152 119,128 108,151",
);
define(
  "wallin",
  "153,57 148,76 126,106 153,98 176,70 150,103 176,78 110,130 97,152 123,131 108,151",
);
function modify(name: string, base: string, points: Record<number, Point>) {
  poses[name] = poses[base].map((p, i) => points[i] || p);
}
modify("jab", "guard", { 3: [155, 57], 4: [182, 55] });
modify("cross", "guard", {
  0: [129, 40],
  1: [126, 60],
  5: [159, 60],
  6: [185, 56],
});
modify("hook", "guard", { 3: [143, 60], 4: [153, 43] });
modify("rearhook", "guard", { 5: [146, 64], 6: [157, 45] });
modify("low", "guard", { 3: [136, 91], 4: [144, 80] });
modify("up", "guard", { 3: [144, 75], 4: [152, 44] });
modify("rearlow", "guard", { 5: [120, 92], 6: [135, 82] });
modify("rearup", "guard", { 5: [139, 77], 6: [149, 45] });
modify("slip", "guard", {
  0: [108, 43],
  1: [109, 62],
  3: [126, 83],
  4: [132, 56],
  5: [95, 84],
  6: [113, 58],
});
modify("leadstep", "guard", { 7: [151, 122], 8: [163, 150] });
modify("backstep", "guard", { 9: [82, 123], 10: [67, 151] });
modify("toe", "stand", { 7: [87, 127], 8: [68, 151] });
modify("toefront", "stand", { 7: [105, 119], 8: [114, 139] });
modify("toeback", "stand", { 7: [90, 130], 8: [82, 158] });
modify(
  "rise",
  "stand",
  Object.fromEntries(
    poses.stand.map(([x, y], i) => [i, [x, y - (i === 8 || i === 10 ? 3 : 8)]]),
  ),
);
modify("shrug", "stand", {
  1: [119, 51],
  3: [94, 69],
  4: [85, 90],
  5: [144, 69],
  6: [154, 90],
});
modify("sway", "stand", { 0: [103, 39], 1: [104, 59], 2: [109, 99] });
modify("footAhead", "stand", { 7: [126, 116], 8: [141, 141] });
modify("trackBase", "stand", {
  7: [129, 121],
  8: [145, 146],
  9: [100, 128],
  10: [93, 155],
});
modify("cheeks", "trackBase", {
  3: [99, 72],
  4: [108, 49],
  5: [141, 72],
  6: [130, 49],
});
type Frame = { pose: string; dx: number; caption: string };
function frame(token: string): Frame {
  const [id, dx = "0"] = token.split("@");
  return { pose: id, dx: Number(dx), caption: "" };
}
// Each beat moves to the named pose, then holds it before advancing.
const patterns: Record<string, string> = {
  home: "stand footAhead trackBase trackBase trackBase stand",
  mirror: "trackBase cheeks cheeks cheeks trackBase",
  one: "guard jab guard guard",
  echo: "guard guard jab guard",
  two: "guard cross guard guard",
  pair: "guard jab guard cross guard",
  split: "guard jab guard guard cross guard",
  double: "guard jab guard jab guard",
  three: "guard jab guard jab guard cross guard",
  walk: "guard leadstep guard@18 jab@18 guard@18",
  edge: "guard backstep guard@-18 jab@-18 guard@-18",
  arc: "guard hook guard guard",
  trio: "guard jab guard cross guard hook guard",
  reararc: "guard rearhook guard guard",
  blend: "guard hook guard rearhook guard",
  tilt: "guard slip guard guard",
  exit: "guard jab guard cross guard backstep guard@-20",
  scoop: "guard low up guard",
  rearscoop: "guard rearlow rearup guard",
  signal: "guard guard jab guard guard",
  route: "guard jab guard leadstep guard@18",
  coach: "guard jab guard guard",
  rails: "stand knee stand knee~ guard guard",
  stamps: "stand knee stand stand knee~ stand",
  clock: "stand toefront stand toe stand toeback stand",
  bridge: "stand knee stand@12 knee~@12 stand@24 stand@24",
  lanes: "guard leadstep guard@18 guard@18",
  reverse: "guard backstep guard@-20 guard@-20",
  compass: "stand toe star@-10 stand@-20 toe~@-20 stand",
  gate: "guard guard leadstep guard@20 guard@20",
  corner: "guard leadstep guard@14 toe@14 star stand@-10",
  islands: "stand knee balance@12 stand@12 knee~@12 balance~@24",
  switchback: "stand toe star@-12 guard@-20 backstep@-20 guard@-32",
  pendulum: "stand sway stand sway~",
  shadow: "guard leadstep guard@18 guard@18 backstep@18 guard",
  frame: "stand sway stand sway~ stand",
  map: "guard leadstep guard@16 toe@16 star stand",
  march: "stand knee stand knee~",
  bear: "all4 crawl all4@12 crawl@12 sitback",
  squat: "stand squat squat stand",
  reach: "stand reach stand reach~",
  wall: "wallout wallin wallin wallout",
  bird: "all4 bird bird all4",
  heel: "stand rise rise stand",
  frog: "stand squat stand knee stand@16",
  crab: "sit seattap sit seattap~",
  star: "stand star stand star~",
  curl: "crouch squat stand tall stand",
  hinge: "stand hinge hinge stand",
  balance: "stand balance balance stand balance~ balance~",
  roll: "stand shrug reach stand knee stand",
  crossbody: "stand touch stand touch~",
  lights: "stand knee stand knee~ guard guard",
  statue: "stand knee stand@12 balance@12 balance@12",
  echoes: "star clap star clap stand stand",
  colours: "stand toe star@-12 stand@-20 stand@-20 toe~@-20 stand",
  dots: "guard jab guard guard jab guard",
  music: "stand knee stand knee~ star star",
  window: "guard slip guard slip~ guard",
  fork: "guard jab guard leadstep guard@18",
  radio: "guard guard jab guard guard cross guard",
  gallery: "stand balance balance stand reach reach",
  breathe: "stand knee reach stand knee~ reach~ stand",
  cool: "stand knee@8 shrug@12 knee~@8 stand",
};
export const motionIds = Object.keys(patterns);
const clips = Object.fromEntries(
  Object.entries(patterns).map(([id, s]) => [id, s.split(" ").map(frame)]),
);
const instructions: Record<string, string[]> = {
  home: ["Ready", "Step", "Freeze", "Freeze", "Freeze", "Reset"],
  mirror: ["Ready", "Hands to cheeks", "Hold", "Hold", "Relax"],
  signal: ["Listen", "Hold", "One", "Home", "Hold"],
  lights: ["Green", "Walk", "Walk", "Walk", "Red", "Freeze"],
  radio: ["Listen", "Hold", "One", "Home", "Listen", "Two", "Home"],
  music: ["Move", "Move", "Move", "Move", "Quiet", "Freeze"],
  echo: ["Listen", "One", "Echo", "Home"],
  coach: ["Show", "One", "Home", "Dad copies"],
  gallery: ["Choose", "Show", "Hold", "Reset", "Reach", "Dad copies"],
};
function coordinates(f: Frame) {
  const mirror = f.pose.endsWith("~"),
    ps = poses[f.pose.replace("~", "")];
  return ps.map(([x, y]) => [(mirror ? 240 - x : x) + f.dx, y] as Point);
}
const line = (points: Point[], ids: number[], color: string, width: number) =>
  '<polyline points="' +
  ids.map((i) => points[i].join(",")).join(" ") +
  '" fill="none" stroke="' +
  color +
  '" stroke-width="' +
  width +
  '" stroke-linecap="round" stroke-linejoin="round"/>';
export function movement(id: string, time: number) {
  const sequence = clips[id];
  if (!sequence) return "";
  const beat = time / 0.84,
    index = Math.floor(beat) % sequence.length,
    from = coordinates(sequence[index]),
    to = coordinates(sequence[(index + 1) % sequence.length]);
  const fraction = Math.min(1, (beat % 1) * 1.6),
    t = fraction * fraction * (3 - 2 * fraction);
  const p = from.map(
    ([x, y], i) => [x + (to[i][0] - x) * t, y + (to[i][1] - y) * t] as Point,
  );
  const circle = (i: number, r: number, color: string) =>
    '<circle cx="' +
    p[i][0] +
    '" cy="' +
    p[i][1] +
    '" r="' +
    r +
    '" fill="' +
    color +
    '"/>';
  const caption = instructions[id]?.[index] || "";
  return (
    '<svg role="img" aria-label="Movement demonstration" viewBox="0 0 240 180"><ellipse cx="120" cy="154" rx="65" ry="4" fill="#37484a"/>' +
    (["home", "mirror", "rails"].includes(id)
      ? '<g fill="none" stroke="#83aca5" stroke-width="2"><path d="M80 162l25-32m27 27l25-32"/><ellipse cx="93" cy="155" rx="10" ry="4"/><ellipse cx="145" cy="146" rx="10" ry="4"/></g>'
      : "") +
    (id === "wall"
      ? '<path d="M179 40v114" stroke="#c6d4d6" stroke-width="4"/>'
      : "") +
    line(p, [2, 9, 10], "#568788", 8) +
    line(p, [1, 5, 6], "#699c9b", 7) +
    line(p, [2, 7, 8], "#aadfb9", 9) +
    line(p, [2, 1], "#e7e9ca", 17) +
    line(p, [1, 3, 4], "#d9eac9", 8) +
    circle(0, 12, "#f9bd84") +
    circle(4, 5, "#c7f58d") +
    circle(6, 5, "#ffa871") +
    '<text x="120" y="177" text-anchor="middle" font-size="12" fill="#c7f58d">' +
    caption +
    "</text></svg>"
  );
}
