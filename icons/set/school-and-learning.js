// School and learning. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "School and learning";
export default {
  school: {
    also: "schoolhouse education campus class",
    d: {
      walls: "M11.750 7l1.750 1.500v2H17V17H3v-6.500h3.500v-2L10 5.500",
      door: "M8.500 17v-2.500a1.500 1.500 0 0 1 3 0V17",
      clock: "M10 10v.010",
      flag: "M10 5.500V2.750h3.500",
    },
    move: {
      walls: { use: "draw" },
      door: { use: "draw-late", delay: 250 },
      clock: { use: "dot-in", origin: "10px 10px" },
      flag: { use: "sway", origin: "10px 2.750px" },
    },
  },
  "ink-pot": {
    also: "quill feather pen calligraphy writing inkwell",
    d: {
      pot: "M9.500 13l1.500 4H2.750l1.500-4z",
      quill: "M7 13l5-6",
      feather: "M8.800 10.850C7.500 6 11 3 17 3c0 6-3.500 9-8.200 7.850",
    },
    move: { quill: { use: "nudge", x: 0.75, y: -1 }, feather: { use: "nudge", x: 0.75, y: -1 } },
  },
  "set-square": {
    also: "triangle ruler geometry drafting angle",
    d: { edge: "M4 8V3.500l13 13H4V11", ticks: "M7.500 16.500v-2.500M11 16.500v-2.500" },
    move: { edge: { use: "nudge", x: 1 }, ticks: { use: "nudge", x: 1 } },
  },
  "school-bell": {
    also: "class recess ring pull cord chime",
    d: {
      beam: "M3 3h12",
      bell: "M9 3v3M5 12.500V10a4 4 0 0 1 8 0v2.500l1.250 1.750H3.750L5 12.500",
      rope: "M9 14.300v3.250M7.750 17.500h2.500",
    },
    offset: [-1, 0.25],
    move: {
      bell: { use: "swing", turn: 11, origin: "9px 3px" },
      rope: { use: "swing", turn: 11, origin: "9px 3px" },
    },
  },
  grade: {
    also: "exam mark score result a plus",
    d: { a: "M3 16.500l4.750-12.500 4.750 12.500M5 12h5.500", plus: "M14.750 4.500v5M12.250 7h5" },
    move: { a: { use: "draw" }, plus: { use: "pop", origin: "14.750px 7px", delay: 180 } },
  },
  "drawing-compass": {
    also: "geometry compasses drafting circle maths",
    d: {
      hinge: "M7.750 6a2.250 2.250 0 1 0 4.500 0 2.250 2.250 0 1 0-4.500 0",
      knob: "M10 3.750V2.500",
      left: "M8.700 7.800L5.500 17",
      right: "M11.300 7.800L14.500 17",
    },
    move: {
      left: { use: "swing", turn: 12, origin: "10px 6px" },
      right: { use: "swing", turn: -12, origin: "10px 6px" },
    },
  },
  abacus: {
    also: "counting maths arithmetic beads",
    d: {
      frame: "M3.250 3v14h13.500V3",
      rods: "M3.250 7h13.500M3.250 12.500h13.500",
      one: "M6.500 5.500v3M9.500 5.500v3",
      two: "M10.500 11v3M13.500 11v3",
    },
    move: { one: { use: "nudge", x: 2.5 }, two: { use: "nudge", x: -2.5 } },
  },
  bookshelf: {
    also: "library books shelf collection catalogue",
    d: {
      shelf: "M2.500 16.500h15",
      tall: "M2.750 16.500v-13h4v13",
      short: "M6.750 6.500h4v10",
      lean: "M13.690 16.450L10.750 7.460l3.800-1.240 2.940 9.040z",
    },
    move: { lean: { use: "swing", turn: 10, origin: "13.69px 16.45px" } },
  },
  "book-stack": {
    also: "books pile study library textbooks",
    d: { low: "M3 12.500h12V17H3z", mid: "M5 8h12v4.500", left: "M5 8v4.500", top: "M12 3.500h2V8H3V3.500h5.500" },
    move: { top: { use: "nudge", y: -1 } },
  },
  "ring-binder": {
    also: "notebook folder file course notes study",
    d: {
      cover: "M16 8v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.500",
      rings: "M3.500 6.500h5M3.500 10h5M3.500 13.500h5",
      label: "M11.500 7.500h1.500",
    },
    offset: [-0.25, 0],
    move: { cover: { use: "draw" }, rings: { use: "draw-late", delay: 180 }, label: { use: "draw-late", delay: 180 } },
  },
  protractor: {
    also: "angle degrees geometry maths measure",
    d: { edge: "M13.500 6.900A7 7 0 0 1 17 13v2H3v-2a7 7 0 0 1 7-7", hole: "M7 12a3 3 0 0 1 6 0z" },
    offset: [0, 0.5],
    move: {
      edge: { use: "swing", turn: -12, origin: "10px 13px" },
      hole: { use: "swing", turn: -12, origin: "10px 13px" },
    },
  },
};
