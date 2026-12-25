// Design and drawing. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Design and drawing";
export default {
  gradient: {
    also: "blend fade ramp fill colour transition",
    d: { half: "M6 6L3.5 3.5v13h13l-8-8", near: "M10 3.5v.01M13.25 6.75v.01M16.5 10v.01", far: "M16.5 3.5v.01" },
    move: {
      half: { use: "draw" },
      near: { use: "dot-in", delay: 200, origin: "13.25px 6.75px" },
      far: { use: "dot-in", delay: 250, origin: "16.5px 3.5px" },
    },
  },
  opacity: {
    also: "transparency alpha see through fade",
    d: {
      half: "M10 3.5a6.5 6.5 0 0 0 0 13z",
      one: "M13.64 4.61v.01",
      two: "M16.15 7.88v.01",
      three: "M16.15 12.12v.01",
      four: "M13.64 15.39v.01",
    },
    move: {
      half: { use: "light" },
      one: { use: "light", delay: 100 },
      two: { use: "light", delay: 170 },
      three: { use: "light", delay: 240 },
      four: { use: "light", delay: 310 },
    },
  },
  "drop-shadow": {
    also: "elevation depth effect lift layer style",
    d: {
      card: "M10 3.5H5a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 5 13.5h7a1.5 1.5 0 0 0 1.5-1.5V7",
      shadow: "M16.5 7.5V15a1.5 1.5 0 0 1-1.5 1.5H7.5",
    },
    move: { card: { use: "nudge", x: -0.75, y: -0.75 }, shadow: { use: "nudge", x: 0.5, y: 0.5 } },
  },
  "corner-radius": {
    also: "rounded border round corners curve",
    d: { edge: "M4 16.5v-5A7.5 7.5 0 0 1 11.5 4h5", radius: "M11.5 11.5L8.5 8.5M11.5 11.5v.01" },
    offset: [0.25, 0.25],
    move: { edge: { use: "draw" }, radius: { use: "swing", turn: -35, origin: "11.5px 11.5px" } },
  },
  padding: {
    also: "inset margin spacing inner space box model",
    d: {
      frame: "M13 3.5H5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7",
      one: "M7 8.5V7h1.5",
      two: "M11.5 7H13v1.5",
      three: "M13 11.5V13h-1.5",
      four: "M8.5 13H7v-1.5",
    },
    move: {
      one: { use: "nudge", x: 0.5, y: 0.5 },
      two: { use: "nudge", x: -0.5, y: 0.5 },
      three: { use: "nudge", x: -0.5, y: -0.5 },
      four: { use: "nudge", x: 0.5, y: -0.5 },
    },
  },
  "border-style": {
    also: "line dashed dotted solid stroke outline",
    d: {
      solid: "M3.5 4.5h13",
      dashed: "M3.5 10h2.5M8.75 10h2.5M14 10h2.5",
      dotted: "M3.5 15.5v.01M7.83 15.5v.01M12.17 15.5v.01M16.5 15.5v.01",
    },
    move: { solid: { use: "draw" }, dashed: { use: "even", x: 1 }, dotted: { use: "even", x: -1 } },
  },
  swatches: {
    also: "colour samples chips fan deck paint palette",
    d: {
      strip: "M3.5 4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v9a3 3 0 0 1-6 0z",
      rivet: "M6.5 13.5v.01",
      fan: "M9.5 6.25l.9-.9a1 1 0 0 1 1.4 0l2.85 2.85a1 1 0 0 1 0 1.4L8.62 15.62",
    },
    offset: [-0.3, 0],
    move: { fan: { use: "draw" }, rivet: { use: "dot-in", origin: "6.5px 13.5px" } },
  },
  "shape-union": {
    also: "combine merge add boolean shapes join",
    d: "M11.5 7V4.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h4v4a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1h-1.5",
    move: { all: { use: "beat" } },
  },
  "shape-subtract": {
    also: "cut out minus boolean shapes difference",
    d: {
      kept: "M13 6V4.5a1 1 0 0 0-1-1H4.5a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1h4V9.5a1 1 0 0 1 1-1H13",
      cutter: "M15.5 8.5h1v1M16.5 12.5v1M16.5 15.5v1h-1M13.5 16.5h-1M9.5 16.5h-1v-1",
    },
    move: { cutter: { use: "nudge", x: 0.9, y: 0.9 } },
  },
  guides: {
    also: "alignment ruler lines layout helper snap",
    d: {
      upright: "M6 2.75v14.5",
      level: "M2.75 14h14.5",
      object: "M13.5 5H10a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V7.5",
    },
    move: { object: { use: "nudge", x: -1, y: 1 } },
  },
  "rotate-3d": {
    also: "three dimensions turn space perspective orbit",
    d: { card: "M6.5 3.5l7 1.5v6.5l-7 1.5z", orbit: "M3.5 14c2 4 11 4 13 0", head: "M13.75 14.25l2.75-.25.5 2.75" },
    move: { card: { use: "fold", origin: "10px 8px" }, orbit: { use: "draw" }, head: { use: "draw-late", delay: 300 } },
  },
  compare: {
    also: "before after slider difference versus split",
    d: {
      frame: "M14 4.5H4.5A1.5 1.5 0 0 0 3 6v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 17 14V7.5",
      line: "M10 3v4.75M10 12.25V17",
      handle: "M10 7.75a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 1 1 0-4.5z",
    },
    move: { line: { use: "even", x: 2 }, handle: { use: "even", x: 2 } },
  },
  perspective: {
    also: "vanishing point grid plane depth distort",
    d: { plane: "M11 4.5H7L3 15.5h14l-2.9-8", upright: "M10 4.5v11", level: "M5 10h10" },
    move: {
      plane: { use: "lay", origin: "10px 15.5px" },
      upright: { use: "lay", origin: "10px 15.5px" },
      level: { use: "lay", origin: "10px 15.5px" },
    },
  },
  angle: {
    also: "degrees rotation measure geometry protractor",
    d: { rays: "M13 3.5L3.5 16.5h13", arc: "M11 16.5a7.5 7.5 0 0 0-3.08-6.05" },
    move: { arc: { use: "draw" }, rays: { use: "open", origin: "3.5px 16.5px" } },
  },
  "aspect-ratio": {
    also: "size proportion scale image dimensions",
    d: {
      large: "M3 7.5V5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 17 5v10a1.5 1.5 0 0 1-1.5 1.5H13",
      small: "M3 11.5h5a1.5 1.5 0 0 1 1.5 1.5v3.5h-5A1.5 1.5 0 0 1 3 15z",
      way: "M11.75 9.25L14 7",
    },
    move: { small: { use: "scale", scale: 0.8, origin: "3px 16.5px" }, way: { use: "nudge", x: -1.25, y: 1.25 } },
  },
  blur: {
    also: "soften focus image filter out of focus",
    d: {
      half: "M10 3a7 7 0 0 0 0 14",
      near: "M11 6.5v.01M11 10v.01M11 13.5v.01",
      far: "M13.75 4.7v.01M14.5 8.25v.01M14.5 11.75v.01M13.75 15.3v.01",
    },
    move: { half: { use: "bend", origin: "10px 10px" }, near: { use: "even", x: 0.8 }, far: { use: "light" } },
  },
  straighten: {
    also: "level rotate horizon crop image tilt",
    d: {
      frame: "M8 4.3l6.4-1.7 2 7.7-12 3.2-2-7.7 2.5-.7",
      level: "M3 17.25h14",
    },
    move: { frame: { use: "swing", turn: 14.8, origin: "9.5px 8px" }, level: { use: "light" } },
  },
};
