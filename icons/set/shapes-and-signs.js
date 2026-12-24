// Shapes and signs. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Shapes and signs";
export default {
  circle: {
    also: "round shape",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94" },
    move: { ring: { use: "draw" } },
  },
  square: {
    also: "shape box",
    d: { box: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5" },
    move: { box: { use: "draw" } },
  },
  triangle: {
    also: "shape",
    d: "M12.1 5.9l-1-1.8a1.25 1.25 0 0 0-2.2 0L2.9 14.6A1.25 1.25 0 0 0 4 16.5h12a1.25 1.25 0 0 0 1.1-1.9l-3.2-5.6",
    move: { all: { use: "draw" } },
  },
  hexagon: {
    also: "shape polygon",
    d: "M13.9 5L10 2.75 3.75 6.4v7.2L10 17.25l6.25-3.65V8.25",
    move: { all: { use: "draw" } },
  },
  equals: {
    also: "same maths result",
    d: { one: "M4 7.5h12", two: "M4 12.5h12" },
    move: { one: { use: "draw" }, two: { use: "draw", delay: 80 } },
  },
  divide: {
    also: "maths split",
    d: {
      line: "M4 10h12",
      dots: "M9.4 5.5a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0 -1.2 0M9.4 14.5a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0 -1.2 0",
    },
    move: { line: { use: "draw" }, dots: { use: "scale", scale: 0.6 } },
  },
  "plus-minus": {
    also: "maths tolerance",
    d: { plus: "M10 3.5v8M6 7.5h8", minus: "M6 15.5h8" },
    move: { plus: { use: "turn", turn: 90, origin: "10px 7.5px" }, minus: { use: "draw" } },
  },
  sigma: {
    also: "sum total maths",
    d: "M14.5 6V4h-9l5 6-5 6h9v-2",
    move: { all: { use: "draw" } },
  },
  pi: {
    also: "maths constant",
    d: "M3.5 6.5C4.3 5.3 5 5 6.25 5H16.5M7.5 5v11M12.5 5v8.5a2 2 0 0 0 3 1.75",
    move: { all: { use: "draw" } },
  },
};
