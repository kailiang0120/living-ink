// Interface. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Interface";
export default {
  sidebar: {
    d: { frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5", line: "M7.5 3v14" },
    move: { line: { use: "nudge", x: -1.5 } },
  },
  ink: {
    d: {
      drop: "M10 2.8c1.6 1.8 3.4 4 3.4 6.2a3.4 3.4 0 0 1-6.8 0c0-1.3.6-2.6 1.4-3.8",
      pool: "M3.5 16.3c2.1-1.5 4.2 1 6.5 0s4.4 1 6.5-.4",
    },
    move: { drop: { use: "nudge", y: 2.5 }, pool: { use: "draw" } },
  },
  colour: {
    d: {
      drop: "M10 2.8c2.2 2.4 5 5.7 5 8.9a5 5 0 0 1-10 0c0-1.9 1-3.9 2.2-5.7",
      shine: "M10 13.5a1.75 1.75 0 0 0 1.75-1.75",
    },
    move: { drop: { use: "nudge", y: 1.5 }, shine: { use: "draw" } },
  },
  type: {
    d: "M4.5 6.5v-2h11v2M10 4.5v11M7.5 15.5h5",
    move: { all: { use: "draw" } },
  },
  space: {
    d: { left: "M3 4v12M8 8l-2 2 2 2M6 10h4", right: "M17 4v12M12 8l2 2-2 2M14 10h-4" },
    move: { left: { use: "nudge", x: -1.5 }, right: { use: "nudge", x: 1.5 } },
  },
  shapes: {
    d: {
      one: "M3.5 6.25a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0",
      two: "M12 3.75h4.5v4.5H12z",
      three: "M6.25 11.5l3 5.25h-6z",
      four: "M14.25 11.75v5M11.75 14.25h5",
    },
    move: {
      one: { use: "nudge", y: -1 },
      two: { use: "nudge", y: -1, delay: 60 },
      three: { use: "nudge", y: -1, delay: 120 },
      four: { use: "nudge", y: -1, delay: 180 },
    },
  },
  button: {
    d: {
      box: "M14 5h.5a3 3 0 0 1 3 3v1M9 14H5.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h5",
      pointer: "M11 10.5l6.5 2.4-2.8 1.1-1.1 2.8z",
    },
    move: { pointer: { use: "nudge", x: -1.75, y: -1.75 } },
  },
  "text-field": {
    d: { box: "M14.5 5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3H11", caret: "M6 8v4" },
    move: { box: { use: "draw" }, caret: { use: "nudge", x: 7 } },
  },
  dropdown: {
    also: "select",
    d: {
      box: "M14.5 5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3H11",
      arrow: "M7.5 9l2.5 2.5L12.5 9",
    },
    move: { arrow: { use: "nudge", y: 1.5 } },
  },
  radio: {
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", dot: "M12.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0" },
    move: { dot: { use: "dot-in" } },
  },
  switch: {
    also: "toggle",
    d: {
      track: "M12 5h1a5 5 0 0 1 0 10H7A5 5 0 0 1 7 5h2",
      knob: "M14.75 10a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 1 1 3.5 0",
    },
    move: { knob: { use: "slide-in" } },
  },
  tabs: {
    d: {
      box: "M8.5 7.5H15a2 2 0 0 1 2 2V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5.5a2 2 0 0 1 2-2h1.5a2 2 0 0 1 2 2z",
      next: "M11.5 4.5H13A1.5 1.5 0 0 1 14.5 6",
    },
    move: { box: { use: "draw" }, next: { use: "nudge", x: 2 } },
  },
  checkbox: {
    d: {
      box: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      tick: "M6.5 10.25L9 12.75l4.5-5",
    },
    move: { box: { use: "draw" }, tick: { use: "draw-late", delay: 180 } },
  },
  status: {
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", dot: "M8.4 10a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0" },
    move: { dot: { use: "pulse" } },
  },
  mark: {
    also: "highlight",
    d: { lines: "M3 4.5h14M3 15.5h8", block: "M3.75 8h9.5v4h-9.5z" },
    move: { block: { use: "draw" } },
  },
  window: {
    d: { frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5", line: "M3 7.5h14" },
    move: { line: { use: "draw" } },
  },
  board: {
    also: "kanban columns cards tasks project",
    d: {
      frame: "M17 7v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15V5a1.5 1.5 0 0 1 1.5-1.5h9",
      one: "M6.5 7v6",
      two: "M10 7v2.5",
      three: "M13.5 7v4.5",
    },
    move: {
      frame: { use: "draw" },
      one: { use: "fill", origin: "10px 7px" },
      two: { use: "fill", origin: "10px 7px", delay: 90 },
      three: { use: "fill", origin: "10px 7px", delay: 180 },
    },
  },
  tiles: {
    d: {
      one: "M5 3h2.5A1.5 1.5 0 0 1 9 4.5v11A1.5 1.5 0 0 1 7.5 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      two: "M13.5 3H15a2 2 0 0 1 2 2v2a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 12 7V4.5A1.5 1.5 0 0 1 13.5 3z",
      three: "M13.5 11.5h2A1.5 1.5 0 0 1 17 13v2a2 2 0 0 1-2 2h-1.5a1.5 1.5 0 0 1-1.5-1.5V13a1.5 1.5 0 0 1 1.5-1.5z",
    },
    move: {
      one: { use: "nudge", x: -1.25 },
      two: { use: "nudge", x: 1.25, y: -1.25 },
      three: { use: "nudge", x: 1.25, y: 1.25 },
    },
  },
  rows: {
    d: { one: "M3.5 7h5v6h-5z", two: "M11.5 7h5v6h-5z", line: "M3 3.5h14M3 16.5h14" },
    move: { line: { use: "draw" } },
  },
  table: {
    d: {
      frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      line: "M3 7.75h14M3 12.25h14M8 7.75V17",
    },
    move: { line: { use: "draw" } },
  },
  grid: {
    also: "tiles",
    d: {
      one: "M4.5 3H7a1.5 1.5 0 0 1 1.5 1.5V7A1.5 1.5 0 0 1 7 8.5H4.5A1.5 1.5 0 0 1 3 7V4.5A1.5 1.5 0 0 1 4.5 3z",
      two: "M13 3h2.5A1.5 1.5 0 0 1 17 4.5V7a1.5 1.5 0 0 1-1.5 1.5H13A1.5 1.5 0 0 1 11.5 7V4.5A1.5 1.5 0 0 1 13 3z",
      three: "M4.5 11.5H7A1.5 1.5 0 0 1 8.5 13v2.5A1.5 1.5 0 0 1 7 17H4.5A1.5 1.5 0 0 1 3 15.5V13a1.5 1.5 0 0 1 1.5-1.5z",
      four: "M13 11.5h2.5A1.5 1.5 0 0 1 17 13v2.5a1.5 1.5 0 0 1-1.5 1.5H13a1.5 1.5 0 0 1-1.5-1.5V13a1.5 1.5 0 0 1 1.5-1.5z",
    },
    move: {
      one: { use: "draw" },
      two: { use: "draw-late", delay: 80 },
      three: { use: "draw-late", delay: 160 },
      four: { use: "draw-late", delay: 240 },
    },
  },
  list: {
    d: {
      dots: "M3.4 5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M3.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M3.4 15a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      one: "M8 5h9",
      two: "M8 10h9",
      three: "M8 15h9",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 80 }, three: { use: "draw-late", delay: 160 } },
  },
  layers: {
    also: "stack levels order sheets",
    d: {
      top: "M17 6.5l-7 3.25-7-3.25 7-3.25 3.9 1.8",
      middle: "M3 10l7 3.25L17 10",
      bottom: "M3 13.5l7 3.25 7-3.25",
    },
    move: { top: { use: "nudge", y: -1 }, bottom: { use: "nudge", y: 1 } },
  },
  columns: {
    also: "split layout",
    d: {
      frame: "M17 10v4a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v.75",
      line: "M7.75 3v14M12.25 3v14",
    },
    move: { line: { use: "draw" } },
  },
  palette: {
    also: "paint colour color theme art",
    d: {
      board: "M16.5 7.6c.3.8.5 1.6.5 2.5a2.3 2.3 0 0 1-2.3 2.4h-1.5c-1.5 0-2.2 1.3-1.8 2.6.3 1-.2 1.9-1.4 1.9a7 7 0 1 1 4.2-12.6",
      one: "M6.5 11v.01",
      two: "M7.75 7.25v.01",
      three: "M11.75 6.75v.01",
    },
    move: {
      board: { use: "swing", turn: -18 },
      one: { use: "swing", turn: -18 },
      two: { use: "swing", turn: -18 },
      three: { use: "swing", turn: -18 },
    },
  },
  split: {
    also: "columns panes side by side",
    d: { frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5", line: "M10 3v14" },
    move: { line: { use: "nudge", x: 2 } },
  },
  "picture-in-picture": {
    also: "pip floating window video",
    d: {
      screen: "M17 8V6.5A2.5 2.5 0 0 0 14.5 4h-9A2.5 2.5 0 0 0 3 6.5v7A2.5 2.5 0 0 0 5.5 16H8",
      inset: "M11 11h6v5h-6z",
    },
    move: { inset: { use: "nudge", x: -2, y: -2 } },
  },
  progress: {
    also: "loading bar percent",
    d: { bar: "M5.5 6.75h9a3.25 3.25 0 0 1 0 6.5h-9a3.25 3.25 0 0 1 0-6.5z", done: "M6 10h4.5" },
    move: { bar: { use: "draw" }, done: { use: "draw-late", delay: 250 } },
  },
  slider: {
    also: "range adjust",
    d: {
      line: "M2.75 10H7.5M13 10h4.25",
      knob: "M9.25 6h2A1.75 1.75 0 0 1 13 7.75v4.5A1.75 1.75 0 0 1 11.25 14h-2A1.75 1.75 0 0 1 7.5 12.25v-4.5A1.75 1.75 0 0 1 9.25 6z",
    },
    move: { line: { use: "nudge", x: 1.5 }, knob: { use: "nudge", x: 1.5 } },
  },
  "panel-right": {
    also: "sidebar inspector drawer dock side layout",
    d: { frame: "M9.5 3H14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3", line: "M12.5 3v14" },
    move: { line: { use: "nudge", x: 1.2 } },
  },
  "panel-bottom": {
    also: "drawer dock console terminal footer layout",
    d: { frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5", line: "M3 12.5h14" },
    move: { line: { use: "nudge", y: 1.2 } },
  },
  "chevrons-right": {
    also: "double arrow skip expand collapse fast",
    d: { one: "M4.75 5l5 5-5 5", two: "M10.25 5l5 5-5 5" },
    move: { one: { use: "nudge", x: 1.5 }, two: { use: "nudge", x: 1.5, delay: 120 } },
  },
  "chevrons-left": {
    also: "double arrow back collapse rewind",
    d: { one: "M15.25 5l-5 5 5 5", two: "M9.75 5l-5 5 5 5" },
    move: { one: { use: "nudge", x: -1.5 }, two: { use: "nudge", x: -1.5, delay: 120 } },
  },
  carousel: {
    also: "slideshow gallery slides rotate banner",
    d: {
      card: "M11 3H7.5A1 1 0 0 0 6.5 4v8a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V5.5",
      before: "M3 5v6",
      after: "M17 5v6",
      dots: "M7 16.75v.01M10 16.75v.01M13 16.75v.01",
    },
    move: { card: { use: "settle", x: -1.25 }, before: { use: "settle", x: -0.5 }, after: { use: "settle", x: -1.25 } },
  },
  tooltip: {
    also: "hint popover help bubble hover label",
    d: {
      bubble: "M13 3H5a1.5 1.5 0 0 0-1.5 1.5V7A1.5 1.5 0 0 0 5 8.5h3l2 2 2-2h3A1.5 1.5 0 0 0 16.5 7V5.5",
      button: "M8 13.25h4a1.875 1.875 0 0 1 0 3.75H8a1.875 1.875 0 0 1 0-3.75z",
    },
    move: { bubble: { use: "grow", origin: "10px 10.5px" }, button: { use: "nudge", y: 0.5 } },
  },
  badge: {
    also: "notification count unread dot alert app",
    d: {
      app: "M9 4.5H5.5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V11",
      dot: "M14.25 3.25a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5z",
    },
    offset: [0.1, -0.1],
    move: { dot: { use: "pop", origin: "14.25px 5.75px" } },
  },
  "tree-view": {
    also: "folders nested outline hierarchy explorer structure",
    d: {
      root: "M3.5 3h5.5v3.5H3.5z",
      trunk: "M5.5 6.5V15a1 1 0 0 0 1 1H10M5.5 10.5H10",
      one: "M13 10.5h4",
      two: "M13 16h4",
    },
    offset: [0.25, -0.5],
    move: { trunk: { use: "draw" }, one: { use: "draw-late", delay: 100 }, two: { use: "draw-late", delay: 200 } },
  },
  "row-drag": {
    also: "reorder table move handle sort list",
    d: {
      above: "M3 4h14",
      row: "M15.5 8H8.5a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1H16a1 1 0 0 0 1-1v-2",
      grip: "M3.5 8.5v.01M3.5 12v.01",
      below: "M3 16.5h14",
    },
    offset: [0, 0.25],
    move: { row: { use: "nudge", y: -1.5 }, grip: { use: "nudge", y: -1.5 } },
  },
};
