// Status. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Status";
export default {
  info: {
    also: "information about",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", mark: "M10 9.5v4M10 6.6v.01" },
    move: { ring: { use: "draw" }, mark: { use: "nudge", y: -2.5 } },
  },
  help: {
    also: "question support",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", mark: "M8 8a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.3M10 13.6v.01" },
    move: { ring: { use: "draw" }, mark: { use: "draw-late", delay: 180 } },
  },
  success: {
    also: "check done ok",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", check: "M6.75 10.25L9 12.5l4.25-4.75" },
    move: { ring: { use: "draw" }, check: { use: "draw-late", delay: 180 } },
  },
  warning: {
    also: "alert caution danger",
    d: {
      frame: "M12.2 5.3l-.7-1.2a1.75 1.75 0 0 0-3 0L2.9 14a1.75 1.75 0 0 0 1.5 2.6h11.2a1.75 1.75 0 0 0 1.5-2.6L14 8.6",
      mark: "M10 8v3.5M10 13.9v.01",
    },
    move: { frame: { use: "shake" }, mark: { use: "shake" } },
  },
  sun: {
    also: "light day",
    d: {
      core: "M6.75 10a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 1 0-6.5 0",
      rays: "M10 4V2.5M14.24 5.76l1.06-1.06M16 10h1.5M14.24 14.24l1.06 1.06M10 16v1.5M5.76 14.24L4.7 15.3M4 10H2.5M5.76 5.76L4.7 4.7",
    },
    move: { rays: { use: "turn", turn: 45 } },
  },
  moon: {
    also: "dark night",
    d: "M16.5 11.8A6.75 6.75 0 1 1 8.2 3.5a5.5 5.5 0 0 0 8.3 8.3z",
    move: { all: { use: "swing", turn: -20 } },
  },
  error: {
    also: "fail problem",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", cross: "M7.6 7.6l4.8 4.8M12.4 7.6l-4.8 4.8" },
    move: { cross: { use: "turn", turn: 90 } },
  },
  block: {
    also: "ban forbidden stop",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", slash: "M5.05 5.05l9.9 9.9" },
    move: { slash: { use: "draw" } },
  },
  verified: {
    also: "approved badge official trusted",
    d: {
      badge: "M15.64 7.67A2.7 2.7 0 0 1 15.64 12.33A2.7 2.7 0 0 1 12.33 15.64A2.7 2.7 0 0 1 7.67 15.64A2.7 2.7 0 0 1 4.36 12.33A2.7 2.7 0 0 1 4.36 7.67A2.7 2.7 0 0 1 7.67 4.36A2.7 2.7 0 0 1 12.33 4.36",
      check: "M7.25 10.25l2 2 3.5-4",
    },
    move: { badge: { use: "draw" }, check: { use: "draw-late", delay: 180 } },
  },
  siren: {
    also: "emergency urgent ambulance police alarm",
    d: {
      dome: "M5.5 14v-3.25a4.5 4.5 0 0 1 7.2-3.6M14.4 9.8q.1.45.1.95V14M4 14h12v3H4z",
      rays: "M10 3.75V2.5M4.75 5.5l-.9-.9M15.25 5.5l.9-.9",
    },
    move: { dome: { use: "draw" }, rays: { use: "light", delay: 150 } },
  },
  "shield-off": {
    also: "unsafe unprotected",
    d: {
      body: "M16 6.4v3.1c0 3.8-2.5 6.5-6 8-3.5-1.5-6-4.2-6-8V5.1l6-2.4 3.3 1.3",
      sign: "M7.75 7.75l4.5 4.5M12.25 7.75l-4.5 4.5",
    },
    move: { body: { use: "draw" }, sign: { use: "turn", turn: 90 } },
  },
  "shield-alert": {
    also: "security warning risk",
    d: {
      body: "M16 6.4v3.1c0 3.8-2.5 6.5-6 8-3.5-1.5-6-4.2-6-8V5.1l6-2.4 3.3 1.3",
      sign: "M10 6.75v3.75M10 13v.01",
    },
    move: { body: { use: "draw" }, sign: { use: "shake" } },
  },
  infinity: {
    also: "unlimited forever loop endless",
    d: "M10 10c-1.5-2-2.6-3.25-4.25-3.25a3.25 3.25 0 0 0 0 6.5C7.4 13.25 8.5 12 10 10s2.6-3.25 4.25-3.25a3.25 3.25 0 0 1 0 6.5C12.6 13.25 11.5 12 10 10",
    move: { all: { use: "draw" } },
  },
  loading: {
    also: "spinner wait busy progress processing",
    d: "M10 3a7 7 0 1 1-7 7",
    move: { all: { use: "turn", turn: 360 } },
  },
  "bell-snooze": {
    also: "sleep reminder later mute notification",
    d: {
      body: "M3.5 14h13M5 14V9a5 5 0 0 1 6-4.9M15 9.5V14",
      clapper: "M8.25 16.75a2 2 0 0 0 3.5 0",
      zed: "M13.5 3.5H17l-3.5 3.75H17",
    },
    offset: [0, 0.9],
    move: { body: { use: "draw" }, zed: { use: "draw-late", delay: 180 } },
  },
};
