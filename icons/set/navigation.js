// Navigation. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Navigation";
export default {
  menu: {
    also: "hamburger",
    d: { one: "M3 6h14", two: "M3 10h14", three: "M3 14h9" },
    move: { one: { use: "draw" }, two: { use: "draw", delay: 80 }, three: { use: "draw", delay: 160 } },
  },
  more: {
    also: "dots ellipsis",
    d: {
      one: "M4.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      two: "M9.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      three: "M14.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
    },
    move: {
      one: { use: "nudge", y: -2.5 },
      two: { use: "nudge", y: -2.5, delay: 80 },
      three: { use: "nudge", y: -2.5, delay: 160 },
    },
  },
  home: {
    also: "house",
    d: { house: "M12.5 5.08L10 2.9 3 9v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9l-1.8-1.6", door: "M8 17v-4h4v4" },
    move: { house: { use: "draw" }, door: { use: "draw-late", delay: 180 } },
  },
  "arrow-left": {
    d: "M16.5 10h-13M8.5 5l-5 5 5 5",
    move: { all: { use: "nudge", x: -2.5 } },
  },
  "arrow-right": {
    d: "M3.5 10h13M11.5 5l5 5-5 5",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  "arrow-up": {
    d: "M10 16.5v-13M5 8.5l5-5 5 5",
    move: { all: { use: "nudge", y: -2 } },
  },
  "arrow-down": {
    d: "M10 3.5v13M5 11.5l5 5 5-5",
    move: { all: { use: "nudge", y: 2 } },
  },
  "chevron-left": {
    d: "M12.5 5l-5 5 5 5",
    move: { all: { use: "nudge", x: -2.5 } },
  },
  "chevron-right": {
    d: "M7.5 5l5 5-5 5",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  "chevron-up": {
    d: "M5 12.5l5-5 5 5",
    move: { all: { use: "nudge", y: -2 } },
  },
  "chevron-down": {
    d: "M5 7.5l5 5 5-5",
    move: { all: { use: "nudge", y: 2 } },
  },
  external: {
    also: "open new tab",
    d: { box: "M15.5 11.5V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3h2.5", arrow: "M12 3h5v5M17 3l-7 7" },
    move: { arrow: { use: "nudge", x: 1.75, y: -1.75 } },
  },
  "sign-out": {
    also: "logout log out exit leave",
    d: { box: "M8 3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h2", arrow: "M8 10h9M13 6l4 4-4 4" },
    move: { arrow: { use: "nudge", x: 2.5 } },
  },
  first: {
    also: "start beginning page",
    d: { arrow: "M14.5 5l-5 5 5 5", line: "M5.5 5v10" },
    move: { arrow: { use: "nudge", x: -1.75 } },
  },
  last: {
    also: "end final page",
    d: { arrow: "M5.5 5l5 5-5 5", line: "M14.5 5v10" },
    move: { arrow: { use: "nudge", x: 1.75 } },
  },
  "arrow-up-right": {
    also: "diagonal north east open",
    d: "M4.5 15.5l11-11M7 4.5h8.5V13",
    move: { all: { use: "nudge", x: 1.75, y: -1.75 } },
  },
  "arrow-up-left": {
    also: "diagonal north west",
    d: "M15.5 15.5l-11-11M13 4.5H4.5V13",
    move: { all: { use: "nudge", x: -1.75, y: -1.75 } },
  },
  "arrow-down-right": {
    also: "diagonal south east",
    d: "M4.5 4.5l11 11M7 15.5h8.5V7",
    move: { all: { use: "nudge", x: 1.75, y: 1.75 } },
  },
  "arrow-down-left": {
    also: "diagonal south west",
    d: "M15.5 4.5l-11 11M13 15.5H4.5V7",
    move: { all: { use: "nudge", x: -1.75, y: 1.75 } },
  },
  "corner-down-right": {
    also: "nested child turn sub",
    d: "M4.5 4v5a3 3 0 0 0 3 3H16M12.5 8.5L16 12l-3.5 3.5",
    move: { all: { use: "nudge", x: 2 } },
  },
  "corner-down-left": {
    also: "enter return key line break",
    d: "M15.5 4v5a3 3 0 0 1-3 3H4M7.5 8.5L4 12l3.5 3.5",
    move: { all: { use: "nudge", x: -2 } },
  },
  "more-vertical": {
    also: "kebab dots menu options",
    d: {
      one: "M9.4 5a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0 -1.2 0",
      two: "M9.4 10a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0 -1.2 0",
      three: "M9.4 15a0.6 0.6 0 1 0 1.2 0 0.6 0.6 0 1 0 -1.2 0",
    },
    move: {
      one: { use: "nudge", x: 2.25 },
      two: { use: "nudge", x: 2.25, delay: 80 },
      three: { use: "nudge", x: 2.25, delay: 160 },
    },
  },
};
