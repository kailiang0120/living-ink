// Actions. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Actions";
export default {
  add: {
    also: "plus new create",
    d: "M10 4v12M4 10h12",
    move: { all: { use: "turn", turn: 90 } },
  },
  minus: {
    also: "remove less",
    d: "M4 10h12",
    move: { all: { use: "draw" } },
  },
  close: {
    also: "cancel dismiss cross x",
    d: "M5 5l10 10M15 5L5 15",
    move: { all: { use: "turn", turn: 90 } },
  },
  check: {
    also: "tick done yes ok",
    d: "M4 10.5l4 4 8-9",
    move: { all: { use: "draw" } },
  },
  search: {
    also: "find magnifier",
    d: "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17",
    move: { all: { use: "draw" } },
  },
  edit: {
    also: "pencil write change",
    d: "M10 7.5L4.5 13l-1 3.5 3.5-1 8-8a1.77 1.77 0 0 0-2.5-2.5",
    offset: [-0.5, 0.5],
    move: { all: { use: "write" } },
  },
  delete: {
    also: "trash bin remove",
    d: {
      lid: "M3.5 5.5h13M8 5.5V4a1.5 1.5 0 0 1 1.5-1.5h1A1.5 1.5 0 0 1 12 4v1.5",
      bin: "M5 5.5l.7 9.2A2.5 2.5 0 0 0 8.2 17h3.6a2.5 2.5 0 0 0 2.5-2.3l.42-5.5",
    },
    move: { lid: { use: "lid", origin: "3.5px 5.5px" } },
  },
  encircle: {
    d: {
      ring: "M13 4.2C8.4 2.7 3 5.4 3 10.2c0 4.3 4.4 6.3 8.4 5.8 3.8-.5 5.9-3.1 5.6-6.1C16.6 6.2 12.4 4.1 7.6 5.6",
    },
    move: { ring: { use: "draw" } },
  },
  copy: {
    also: "duplicate",
    d: {
      back: "M4 12.2A3 3 0 0 1 3 10V6a3 3 0 0 1 3-3h4a3 3 0 0 1 2.2 1",
      front: "M10 7h4a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3z",
    },
    move: { back: { use: "nudge", x: -1, y: -1 }, front: { use: "nudge", x: 1, y: 1 } },
  },
  link: {
    also: "url chain",
    d: {
      one: "M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.54 3.54 0 0 0-5-5l-1 1",
      two: "M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.54 3.54 0 0 0 5 5l1-1",
    },
    move: { one: { use: "swing", turn: -16 }, two: { use: "swing", turn: -16 } },
  },
  download: {
    also: "save get",
    d: { arrow: "M10 3v9.5M6 8.5l4 4 4-4", tray: "M3.5 13.5v.5a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-.5" },
    move: { arrow: { use: "nudge", y: 2 } },
  },
  upload: {
    also: "send file",
    d: { arrow: "M10 12.5V3M6 7l4-4 4 4", tray: "M3.5 13.5v.5a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-.5" },
    move: { arrow: { use: "nudge", y: -2 } },
  },
  undo: {
    also: "back revert",
    d: "M7 3.5L3.5 7 7 10.5M3.5 7H12a4.75 4.75 0 0 1 0 9.5H7",
    move: { all: { use: "swing", turn: -30 } },
  },
  refresh: {
    also: "reload sync",
    d: "M16.5 10a6.5 6.5 0 1 1-2-4.7L16.5 7M16.5 3v4h-4",
    move: { all: { use: "turn", turn: 360 } },
  },
  filter: {
    also: "funnel",
    d: {
      funnel: "M8.5 3.5h-4a1 1 0 0 0-.77 1.64L8 10.25v6.25M11.5 3.5h4a1 1 0 0 1 .77 1.64L12 10.25v4.25",
      grain: "M10 1v.01",
      last: "M10 1v.01",
    },
    unseen: ["grain", "last"],
    move: {
      funnel: { use: "nudge", y: 1 },
      grain: { use: "grain", time: 450, ease: "ease-in" },
      last: { use: "grain", delay: 150, time: 450, ease: "ease-in" },
    },
  },
  sort: {
    also: "order",
    d: { down: "M6 4v12M3 13l3 3 3-3", up: "M14 16V4M11 7l3-3 3 3" },
    move: { down: { use: "nudge", y: 2 }, up: { use: "nudge", y: -2 } },
  },
  settings: {
    also: "gear cog options preferences",
    d: {
      one: "M3 6.5h6.25M13.75 6.5H17M9.25 6.5a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0",
      two: "M3 13.5h2.25M9.75 13.5H17M5.25 13.5a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0",
    },
    move: { one: { use: "nudge", x: -2 }, two: { use: "nudge", x: 2 } },
  },
  redo: {
    also: "forward",
    d: "M13 3.5L16.5 7 13 10.5M16.5 7H8a4.75 4.75 0 0 0 0 9.5h5",
    move: { all: { use: "swing", turn: 30 } },
  },
  cut: {
    also: "scissors",
    d: {
      one: "M3 6a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0M7 7.4L16.5 15",
      two: "M3 14a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0M7 12.6L16.5 5",
    },
    move: {
      one: { use: "snip", turn: -16, origin: "10.25px 10px" },
      two: { use: "snip", turn: 16, origin: "10.25px 10px" },
    },
  },
  save: {
    also: "disk floppy",
    d: {
      body: "M17 13.5V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h6.75a2 2 0 0 1 1.4.6l2.25 2.25a2 2 0 0 1 .6 1.4V10M6.5 17v-4.5h7V17",
      shutter: "M7 3v3.5h5V3",
    },
    move: { body: { use: "draw" }, shutter: { use: "nudge", x: 1.25 } },
  },
  share: {
    d: {
      nodes: "M3 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12.75 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12.75 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
      up: "M6.8 9.1L13 5.95",
      down: "M6.8 10.9L13 14.05",
    },
    move: { up: { use: "draw" }, down: { use: "draw" } },
  },
  attach: {
    also: "paperclip",
    d: "M9.65 6.11L4.34 11.41A3 3 0 0 0 8.59 15.66L16.72 7.53A1.5 1.5 0 0 0 14.6 5.4L7.17 12.83",
    offset: [0.35, 0.75],
    move: { all: { use: "draw" } },
  },
  pin: {
    d: { body: "M12 6.25V7.5l3 4.5H5l3-4.5V3M6.5 3h7", needle: "M10 12v5" },
    move: { body: { use: "press" }, needle: { use: "press" } },
  },
  star: {
    also: "favourite favorite rating",
    d: "M12.2 7.62L17.23 8.3L13.57 11.81L14.47 16.8L10 14.4L5.53 16.8L6.43 11.81L2.77 8.3L7.8 7.62L10 3.05L10.62 4.33",
    move: { all: { use: "draw" } },
  },
  heart: {
    also: "like love favourite favorite",
    d: "M13.3 3.97A3.7 3.7 0 0 0 10 6a3.7 3.7 0 0 0-7 1.7c0 3.2 3.2 6 7 8.8 3.8-2.8 7-5.6 7-8.8a3.7 3.7 0 0 0-.5-1.88",
    move: { all: { use: "beat" } },
  },
  flag: {
    d: { pole: "M4.5 17V3", cloth: "M4.5 4c3-1.5 5 .8 7.5.7M15.5 7v4.5c-5 1.5-7-1.5-11 0" },
    move: { cloth: { use: "wave", origin: "4.5px 8px" } },
  },
  tag: {
    also: "label price",
    d: "M9.6 3H5a2 2 0 0 0-2 2v4.6a2 2 0 0 0 .6 1.4l5.4 5.4a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8L13.6 6.2M11 3.6A2 2 0 0 0 9.6 3M6.75 6.75v.01",
    move: { all: { use: "ring", origin: "6.75px 6.75px" } },
  },
  "zoom-in": {
    d: "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17M9 6.75v4.5M6.75 9h4.5",
    move: { all: { use: "scale", scale: 1.18 } },
  },
  "zoom-out": {
    d: "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17M6.75 9h4.5",
    move: { all: { use: "scale", scale: 0.8 } },
  },
  expand: {
    also: "fullscreen maximise maximize",
    d: { one: "M12 3h5v5M17 3l-5.5 5.5", two: "M8 17H3v-5M3 17l5.5-5.5" },
    move: { one: { use: "nudge", x: 1.25, y: -1.25 }, two: { use: "nudge", x: -1.25, y: 1.25 } },
  },
  shrink: {
    also: "minimise minimize",
    d: { one: "M16.75 8H12V3.25M12 8l5-5", two: "M3.25 12H8v4.75M8 12l-5 5" },
    move: { one: { use: "nudge", x: -1, y: 1 }, two: { use: "nudge", x: 1, y: -1 } },
  },
  drag: {
    also: "move handle grip",
    d: {
      one: "M6.9 4.75a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 4.75a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      two: "M6.9 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      three: "M6.9 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
    },
    move: {
      one: { use: "nudge", y: -2 },
      two: { use: "nudge", y: -2, delay: 80 },
      three: { use: "nudge", y: -2, delay: 160 },
    },
  },
  "filter-off": {
    d: {
      funnel: "M12 10.25l4.27-5.11a1 1 0 0 0-.77-1.64h-11a1 1 0 0 0-.77 1.64L8 10.25v6.25",
      cross: "M12.75 13l4 4M16.75 13l-4 4",
    },
    move: { cross: { use: "turn", turn: 90, origin: "14.75px 15px" } },
  },
  repeat: {
    also: "loop",
    d: {
      one: "M4 9.5V8a2.5 2.5 0 0 1 2.5-2.5h10M13.75 2.75L16.5 5.5l-2.75 2.75",
      two: "M16 10.5V12a2.5 2.5 0 0 1-2.5 2.5h-10M6.25 17.25L3.5 14.5l2.75-2.75",
    },
    move: { one: { use: "nudge", x: 1.25 }, two: { use: "nudge", x: -1.25 } },
  },
  crop: {
    d: { one: "M6 2.75V12a2 2 0 0 0 2 2h9.25", two: "M2.75 6H12a2 2 0 0 1 2 2v9.25" },
    move: { one: { use: "nudge", x: -1.25, y: 1.25 }, two: { use: "nudge", x: 1.25, y: -1.25 } },
  },
  power: {
    also: "off on",
    d: { ring: "M13.5 5a6.5 6.5 0 1 1-7 0", line: "M10 3v6.5" },
    move: { ring: { use: "draw" }, line: { use: "nudge", y: 1.5 } },
  },
  paste: {
    also: "clipboard insert",
    d: {
      board: "M15.5 5.35A3 3 0 0 1 16 7v7.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h.5M7.5 2.5h5v3h-5z",
      arrow: "M10 8.5v5.5M7.5 11.5L10 14l2.5-2.5",
    },
    move: { arrow: { use: "nudge", y: 1.25 } },
  },
  swap: {
    also: "exchange switch transfer replace",
    d: { one: "M3.5 6.75h13M13.5 3.75l3 3-3 3", two: "M16.5 13.25h-13M6.5 10.25l-3 3 3 3" },
    move: { one: { use: "nudge", x: 1.25 }, two: { use: "nudge", x: -1.25 } },
  },
  move: {
    also: "drag arrows pan reposition",
    d: {
      up: "M10 10V2.75M7.75 5L10 2.75 12.25 5",
      right: "M10 10h7.25M15 7.75L17.25 10 15 12.25",
      down: "M10 10v7.25M7.75 15L10 17.25 12.25 15",
      left: "M10 10H2.75M5 7.75L2.75 10 5 12.25",
    },
    move: {
      up: { use: "nudge", y: -1.25 },
      right: { use: "nudge", x: 1.25 },
      down: { use: "nudge", y: 1.25 },
      left: { use: "nudge", x: -1.25 },
    },
  },
  unlink: {
    also: "disconnect broken detach",
    d: {
      one: "M9.5 5.5L11 4a3.54 3.54 0 0 1 5 5l-1.5 1.5",
      two: "M10.5 14.5L9 16a3.54 3.54 0 0 1-5-5l1.5-1.5",
      ticks: "M6.75 3.25V5M3.25 6.75H5M13.25 16.75V15M16.75 13.25H15",
    },
    move: { one: { use: "nudge", x: 1.25, y: -1.25 }, two: { use: "nudge", x: -1.25, y: 1.25 } },
  },
  eraser: {
    also: "rubber clear wipe",
    d: {
      block: "M14.3 5.8l1.8 1.8a1.5 1.5 0 0 1 0 2.1l-6.8 6.8H8l-4.1-4.1a1.5 1.5 0 0 1 0-2.1l6.4-6.4a1.5 1.5 0 0 1 2.1 0M6.9 7.3l5.8 5.8",
      line: "M12.25 16.5H17",
    },
    move: { block: { use: "shake" }, line: { use: "draw" } },
  },
  brush: {
    also: "paint format style",
    d: "M10.3 10.7l6.45-6.45M9 10a3 3 0 0 1 2 2c.4 2.8-1.6 4.8-4.4 4.8-1.6 0-2.9-.4-3.9-1 1.5-.4 1.8-1.2 2-2.5.3-2 2-3.6 4.3-3.3",
    move: { all: { use: "swing", turn: 14, origin: "16.5px 3.5px" } },
  },
  gear: {
    also: "cog settings machine engine",
    d: {
      teeth: "M13.58 6.16L15.47 5.24A7.25 7.25 0 0 1 16.86 7.64L15.12 8.82A5.25 5.25 0 0 1 15.12 11.18L15.12 11.18L16.86 12.36A7.25 7.25 0 0 1 15.47 14.76L13.58 13.84A5.25 5.25 0 0 1 11.53 15.02L11.53 15.02L11.38 17.12A7.25 7.25 0 0 1 8.62 17.12L8.47 15.02A5.25 5.25 0 0 1 6.42 13.84L6.42 13.84L4.53 14.76A7.25 7.25 0 0 1 3.14 12.36L4.88 11.18A5.25 5.25 0 0 1 4.88 8.82L4.88 8.82L3.14 7.64A7.25 7.25 0 0 1 4.53 5.24L6.42 6.16A5.25 5.25 0 0 1 8.47 4.98L8.47 4.98L8.62 2.88A7.25 7.25 0 0 1 11.38 2.88L11.53 4.98",
      hole: "M8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    move: { teeth: { use: "turn", turn: 360 }, hole: { use: "turn", turn: 360 } },
  },
  pointer: {
    also: "cursor mouse arrow",
    d: "M10.5 6.3L4 3.75l4.6 12.75 2.6-5.3 5.3-2.6-3-1.18",
    move: { all: { use: "nudge", x: -1.75, y: -1.75 } },
  },
  unfold: {
    also: "expand all open",
    d: { up: "M6.5 6.75L10 3.25l3.5 3.5", line: "M3 10h14", down: "M6.5 13.25l3.5 3.5 3.5-3.5" },
    move: { up: { use: "nudge", y: -1.25 }, down: { use: "nudge", y: 1.25 } },
  },
  fold: {
    also: "collapse all shut",
    d: { up: "M6.5 3.25l3.5 3.5 3.5-3.5", line: "M3 10h14", down: "M6.5 16.75l3.5-3.5 3.5 3.5" },
    move: { up: { use: "nudge", y: 1.25 }, down: { use: "nudge", y: -1.25 } },
  },
  "add-circle": {
    also: "plus new create",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", sign: "M10 7v6M7 10h6" },
    move: { sign: { use: "turn", turn: 90 } },
  },
  "minus-circle": {
    also: "remove less subtract",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", sign: "M7 10h6" },
    move: { ring: { use: "draw" }, sign: { use: "draw-late", delay: 250 } },
  },
  "close-circle": {
    also: "cancel clear dismiss x",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", sign: "M7.75 7.75l4.5 4.5M12.25 7.75l-4.5 4.5" },
    move: { sign: { use: "turn", turn: 90 } },
  },
  select: {
    also: "marquee selection dashed area all",
    d: {
      corners: "M3 6.5V6a3 3 0 0 1 3-3h.5M13.5 3h.5a3 3 0 0 1 3 3v.5M17 13.5v.5a3 3 0 0 1-3 3h-.5M6.5 17H6a3 3 0 0 1-3-3v-.5",
      sides: "M9 3h2M17 9v2M11 17H9M3 11V9",
    },
    move: { corners: { use: "scale", scale: 1.1 }, sides: { use: "light" } },
  },
  focus: {
    also: "frame viewfinder center target",
    d: {
      corners: "M3 7V5.5A2.5 2.5 0 0 1 5.5 3H7M13 3h1.5A2.5 2.5 0 0 1 17 5.5V7M17 13v1.5a2.5 2.5 0 0 1-2.5 2.5H13M7 17H5.5A2.5 2.5 0 0 1 3 14.5V13",
      dot: "M8 10a2 2 0 1 0 4 0 2 2 0 1 0 -4 0",
    },
    move: { corners: { use: "scale", scale: 0.82 } },
  },
  restart: {
    also: "replay rotate left again reset",
    d: "M3.5 10a6.5 6.5 0 1 0 2-4.7L3.5 7M3.5 3v4h4",
    move: { all: { use: "turn", turn: -360 } },
  },
  sync: {
    also: "update reload refresh exchange",
    d: {
      one: "M16.2 8.5A6.5 6.5 0 0 0 4.9 6L3.5 7.5M3.5 3.75V7.5h3.75",
      two: "M3.8 11.5A6.5 6.5 0 0 0 15.1 14l1.4-1.5M16.5 16.25V12.5h-3.75",
    },
    move: { one: { use: "turn", turn: -180 }, two: { use: "turn", turn: -180 } },
  },
  flip: {
    also: "mirror reflect horizontal",
    d: { axis: "M10 2.75v3M10 8.5v3M10 14.25v3", one: "M7 4.5v11H2.75V9.5z", two: "M13 4.5v11h4.25v-6z" },
    move: { one: { use: "nudge", x: -0.25, y: -1.5 }, two: { use: "nudge", x: 0.25, y: 1.5 } },
  },
  magic: {
    also: "wand auto automatic ai enhance",
    d: {
      wand: "M3.5 16.5l6.5-6.5",
      big: "M13.5 3v6M10.5 6h6",
      small: "M5 3.75v3.5M3.25 5.5h3.5",
      dot: "M15.5 13.5v.01",
    },
    offset: [0, -0.25],
    move: {
      wand: { use: "swing", turn: -10, origin: "3.5px 16.5px" },
      big: { use: "light" },
      small: { use: "light", delay: 120 },
      dot: { use: "light", delay: 220 },
    },
  },
  sparkles: {
    also: "ai generate new magic stars",
    d: {
      big: "M8.5 4.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.5z",
      small: "M14.75 2.75c.25 1.5.75 2 2.25 2.25-1.5.25-2 .75-2.25 2.25-.25-1.5-.75-2-2.25-2.25 1.5-.25 2-.75 2.25-2.25z",
      tiny: "M14.75 13.75v2.75M13.4 15.1h2.7",
    },
    move: {
      big: { use: "scale", scale: 0.7, origin: "8.5px 10px" },
      small: { use: "scale", scale: 1.5, origin: "14.75px 5px" },
      tiny: { use: "turn", turn: 90, origin: "14.75px 15.1px" },
    },
  },
  hand: {
    also: "stop raise wave hello pan grab",
    d: "M6.25 11V5.75a1.6 1.6 0 0 1 3.25 0V4.25a1.6 1.6 0 0 1 3.25 0V5.5a1.6 1.6 0 0 1 3.25 0V12a5.5 5.5 0 0 1-5.5 5.5c-2.3 0-3.7-1.1-4.8-2.9L3.2 11.8a1.6 1.6 0 0 1 2.7-1.7l.35.9M9.5 5.75V10M12.75 5.5V10",
    offset: [-0.3, 0],
    move: { all: { use: "ring", origin: "10px 17px" } },
  },
  rotate: {
    also: "turn clockwise right 90 degrees orientation",
    d: {
      box: "M8 10h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 8 10z",
      arc: "M3.75 7.75a7 7 0 0 1 12.5 0",
      head: "M17.15 4.9l-.9 2.85-2.85-.93",
    },
    move: {
      box: { use: "turn", turn: 90, origin: "10px 13.5px" },
      arc: { use: "draw" },
      head: { use: "draw-late", delay: 200 },
    },
  },
  "flip-vertical": {
    also: "mirror upside down reflect",
    d: { axis: "M2.75 10h3M8.5 10h3M14.25 10h3", one: "M4.5 7h11V2.75h-6z", two: "M4.5 13h11v4.25h-6z" },
    move: { one: { use: "nudge", x: -1.5, y: -0.25 }, two: { use: "nudge", x: 1.5, y: 0.25 } },
  },
  group: {
    also: "combine together objects selection",
    d: {
      corners: "M3 6V4.5A1.5 1.5 0 0 1 4.5 3H6M14 3h1.5A1.5 1.5 0 0 1 17 4.5V6M17 14v1.5a1.5 1.5 0 0 1-1.5 1.5H14M6 17H4.5A1.5 1.5 0 0 1 3 15.5V14",
      square: "M6.25 5.75h2.5a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 1-.5.5h-2.5a.5.5 0 0 1-.5-.5v-2.5a.5.5 0 0 1 .5-.5z",
      circle: "M10.25 12.25a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
    },
    move: { corners: { use: "scale", scale: 0.9 } },
  },
  ungroup: {
    also: "separate split apart objects release",
    d: {
      one: "M4 3h3.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z",
      two: "M12.5 11.5H16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1h-3.5a1 1 0 0 1-1-1v-3.5a1 1 0 0 1 1-1z",
      top: "M13 3h2.5A1.5 1.5 0 0 1 17 4.5V7",
      bottom: "M7 17H4.5A1.5 1.5 0 0 1 3 15.5V13",
    },
    move: { one: { use: "nudge", x: 1, y: 1 }, two: { use: "nudge", x: -1, y: -1 } },
  },
  "bring-forward": {
    also: "layer up raise order front arrange",
    d: { sheet: "M10 10l7 3.5-7 3.5-7-3.5z", arrow: "M10 7.5V3M7.25 5.75L10 3l2.75 2.75" },
    move: { arrow: { use: "nudge", y: -1.5 } },
  },
  "send-backward": {
    also: "layer down lower order back arrange",
    d: { sheet: "M10 3l7 3.5-7 3.5-7-3.5z", arrow: "M10 12.5V17M7.25 14.25L10 17l2.75-2.75" },
    move: { arrow: { use: "nudge", y: 1.5 } },
  },
  "align-objects-left": {
    also: "arrange edge layout shapes",
    d: {
      edge: "M3 3v14",
      long: "M7 4.5h9a1 1 0 0 1 1 1V7.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z",
      short: "M7 11.5h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z",
    },
    move: { long: { use: "settle", x: 0.5 }, short: { use: "settle", x: 4.5 } },
  },
  "align-objects-top": {
    also: "arrange edge layout shapes",
    d: {
      edge: "M3 3h14",
      long: "M4.5 7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z",
      short: "M11.5 7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z",
    },
    move: { long: { use: "settle", y: 0.5 }, short: { use: "settle", y: 4.5 } },
  },
  distribute: {
    also: "space evenly arrange spacing centre between",
    d: {
      left: "M3 3v14",
      right: "M17 3v14",
      box: "M8.5 5.5h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z",
    },
    move: { box: { use: "even", x: 1.5 } },
  },
  eyedropper: {
    also: "pipette colour picker sample dropper",
    d: {
      tube: "M10.5 7.24L4.49 13.25 3.5 16.5l3.25-.99 6.01-6.01",
      collar: "M9.51 6.25l4.24 4.24",
      bulb: "M10.08 6.81l2.68-2.68a2.2 2.2 0 0 1 3.11 3.11l-2.68 2.68",
    },
    move: {
      tube: { use: "nudge", x: -1, y: 1 },
      collar: { use: "nudge", x: -1, y: 1 },
      bulb: { use: "nudge", x: -1, y: 1 },
    },
  },
  lasso: {
    also: "freehand select selection loop",
    d: {
      loop: "M16.4 6.1c.4.6.6 1.2.6 1.9 0 2.6-3.1 4.75-7 4.75S3 10.6 3 8s3.1-4.75 7-4.75c1.2 0 2.4.2 3.4.6",
      tail: "M6.5 12.1c-1.25.9-1.5 2.4-.25 2.9s1.5 1 .75 2",
    },
    move: { loop: { use: "draw" }, tail: { use: "draw-late", delay: 200 } },
  },
  bezier: {
    also: "curve pen tool vector path anchor handle node",
    d: {
      anchor: "M8 4h4v4H8z",
      arms: "M8 6H4M12 6h4M2.75 6a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0M15.75 6a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0",
      curve: "M8.5 8C5.5 9.75 4 12.5 4 16.5M11.5 8c3 1.75 4.5 4.5 4.5 8.5",
    },
    offset: [0, 0.25],
    move: { curve: { use: "bend", origin: "10px 8px" } },
  },
  "insert-row": {
    also: "add table line below new",
    d: {
      row: "M4 3h12a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z",
      line: "M10 3v6",
      plus: "M10 12v5M7.5 14.5h5",
    },
    move: { plus: { use: "turn", turn: 90, origin: "10px 14.5px" } },
  },
  "insert-column": {
    also: "add table right new",
    d: {
      column: "M4 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z",
      line: "M3 10h6",
      plus: "M14.5 7.5v5M12 10h5",
    },
    move: { plus: { use: "turn", turn: 90, origin: "14.5px 10px" } },
  },
  "merge-cells": {
    also: "join table combine span",
    d: {
      frame: "M17.5 7v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 15V5A1.5 1.5 0 0 1 4 3.5h10.5",
      stubs: "M10 3.5v3M10 13.5v3",
      left: "M5.5 10h3M6.75 8.25L8.5 10l-1.75 1.75",
      right: "M14.5 10h-3M13.25 8.25L11.5 10l1.75 1.75",
    },
    move: { frame: { use: "draw" }, left: { use: "settle", x: -0.5 }, right: { use: "settle", x: 0.5 } },
  },
  "sort-ascending": {
    also: "order smallest first a to z low high",
    d: { arrow: "M5.5 16.5v-13M3 6l2.5-2.5L8 6", one: "M11 5h2", two: "M11 10h4", three: "M11 15h6" },
    move: {
      arrow: { use: "nudge", y: -1 },
      one: { use: "draw" },
      two: { use: "draw-late", delay: 100 },
      three: { use: "draw-late", delay: 200 },
    },
  },
  "sort-descending": {
    also: "order largest first z to a high low",
    d: { arrow: "M5.5 3.5v13M3 14l2.5 2.5L8 14", one: "M11 5h6", two: "M11 10h4", three: "M11 15h2" },
    move: {
      arrow: { use: "nudge", y: 1 },
      one: { use: "draw" },
      two: { use: "draw-late", delay: 100 },
      three: { use: "draw-late", delay: 200 },
    },
  },
  "pin-off": {
    also: "unpin unstick release",
    d: { body: "M6 3h8M7.5 3v4.5L4.5 12h11l-3-4.5V3", needle: "M10 12v5", slash: "M3 17L17 3" },
    move: { slash: { use: "draw" } },
  },
  "heart-off": {
    also: "unlike unfavourite dislike remove",
    d: {
      heart: "M13.3 3.97A3.7 3.7 0 0 0 10 6a3.7 3.7 0 0 0-7 1.7c0 3.2 3.2 6 7 8.8 3.8-2.8 7-5.6 7-8.8a3.7 3.7 0 0 0-.5-1.88",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  "link-add": {
    also: "insert url hyperlink new chain",
    d: {
      one: "M7.43 9.98a2.98 2.98 0 0 0 4.25 0l2.13-2.13a3.01 3.01 0 0 0-4.25-4.25l-.85.85",
      two: "M9.98 7.43a2.98 2.98 0 0 0-4.25 0L3.6 9.55a3.01 3.01 0 0 0 4.25 4.25l.85-.85",
      plus: "M14.75 12.25v5M12.25 14.75h5",
    },
    move: { plus: { use: "turn", turn: 90, origin: "14.75px 14.75px" } },
  },
  swipe: {
    also: "gesture finger slide touch flick",
    d: { finger: "M17 12.5l-3.23-3.27a2.5 2.5 0 0 0-3.54 3.54L14.5 17", trail: "M3 5h7M3 8.75h4M3 12.5h3.5" },
    offset: [0, 1],
    move: { finger: { use: "even", x: 1 }, trail: { use: "draw" } },
  },
  resize: {
    also: "size handle drag scale corner stretch",
    d: {
      frame: "M12.5 14.5H5A1.5 1.5 0 0 1 3.5 13V5A1.5 1.5 0 0 1 5 3.5h8A1.5 1.5 0 0 1 14.5 5v7.5",
      handle: "M14.5 12.5a2 2 0 1 1 0 4 2 2 0 1 1 0-4z",
    },
    move: { frame: { use: "scale", scale: 1.08, origin: "3.5px 3.5px" }, handle: { use: "nudge", x: 0.9, y: 0.9 } },
  },
  "long-press": {
    also: "hold touch finger gesture wait context",
    d: { finger: "M8 17V9.5a2 2 0 0 1 4 0V17", ring: "M5.76 13.74A6 6 0 1 1 16 9.5" },
    offset: [0.1, 0.25],
    move: { ring: { use: "draw" }, finger: { use: "nudge", y: 0.5 } },
  },
  "find-replace": {
    also: "search and substitute swap text change",
    d: {
      lens: "M12 3.75a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 1 1 0-8.5z",
      grip: "M15 11l2 2",
      way: "M3.5 8.5V12a4 4 0 0 0 4 4h3.5",
      head: "M9.25 14l2 2-2 1.75",
    },
    offset: [0.25, 0.5],
    move: {
      lens: { use: "nudge", x: -0.75 },
      grip: { use: "nudge", x: -0.75 },
      way: { use: "draw" },
      head: { use: "draw-late", delay: 250 },
    },
  },
};
