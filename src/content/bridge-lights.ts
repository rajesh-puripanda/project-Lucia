// The bridge lights easter egg on the opening scene (src/features/bridge). Four lanterns are the bits 8, 4, 2
// and 1. They start at 0101 (five); toggle them until the bridge reads 1000 (eight) and the keeper strings the
// whole span with light. Answers are public by nature (this is a light switch), so the puzzle is the goal.

export const bridgeBits = [8, 4, 2, 1] as const;
export const bridgeStart = [false, true, false, true];
export const bridgeGoal = 8;

// The bridge's own rim, in % of the 2560x848 sprite: the top edge of the art, sampled per pixel column, smoothed
// to lose the truss teeth and nudged 0.9% down onto the lit lip. The garland hangs on this line, so the bulbs
// trace the bridge's curve exactly instead of floating over the truss.
export const bridgeGarland: [x: number, y: number][] = [
  [21, 8], [22, 10.3], [23, 12.7], [24, 14.9], [25, 17.2], [26, 19.3],
  [27, 21.3], [28, 23.4], [29, 25.3], [30, 27.3], [31, 29.2], [32, 31.1],
  [33, 32.8], [34, 34.7], [35, 36.5], [36, 38.3], [37, 39.9], [38, 41.3],
  [39, 42.7], [40, 44.1], [41, 45.4], [42, 46.6], [43, 47.6], [44, 48.6],
  [45, 49.5], [46, 50.4], [47, 51.1], [48, 51.3], [49, 51.6], [50, 51.7],
  [51, 51.9], [52, 52.1], [53, 52.3], [54, 52.5], [55, 52.8], [56, 53],
  [57, 53.2], [58, 53.4], [59, 53.6], [60, 53.8], [61, 54], [62, 54.2],
  [63, 54.4], [64, 54.6], [65, 54.8], [66, 54.7], [67, 54.2], [68, 53.4],
  [69, 52.2], [70, 51.1], [71, 49.9], [72, 48.5], [73, 46.9], [74, 45.3],
  [75, 43.5], [76, 41.5], [77, 39.3], [78, 37], [79, 34.6], [80, 32.3],
  [81, 29.8], [82, 27.2], [83, 24.4], [84, 22.7], [85, 22.5],
];

// Four pendant lanterns spaced along that curve; left to right they are bits 8, 4, 2, 1.
const lampX = [30, 44, 58, 72];
export const bridgeLamps = lampX.map((x) => {
  const i = bridgeGarland.findIndex(([cx], n) => cx >= x || n === bridgeGarland.length - 1);
  const [x0, y0] = bridgeGarland[i - 1] ?? bridgeGarland[0];
  const [x1, y1] = bridgeGarland[i];
  return { x, y: y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) };
});

export const bridgeCopy = {
  panelKicker: "BRIDGE KEEPER · BITS 8 4 2 1",
  panelGoal: "MAKE 8",
  solvedKicker: "THE SPAN IS LIT · 1000",
  eyebrow: "THE BRIDGE KEEPER · NIGHT SHIFT",
  title: "COUNT TO EIGHT",
  heading: "One lamp on, three off.",
  body: "The bridge counts in four lanterns: 8, 4, 2 and 1. Tonight the crossing must read 1000 — eight — and once the high bit carries the night, the keeper strings the rest of the span with light.",
  foot: "CROSSING CODE · 1000 // HN8",
};
