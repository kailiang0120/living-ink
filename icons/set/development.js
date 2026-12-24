// Development. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Development";
export default {
  terminal: {
    also: "console command",
    d: {
      frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      prompt: "M6.5 7.5L9 10l-2.5 2.5",
      cursor: "M11 12.5h2.75",
    },
    move: { frame: { use: "draw" }, prompt: { use: "draw-late", delay: 100 }, cursor: { use: "light", delay: 250 } },
  },
  branch: {
    also: "git",
    d: {
      trunk: "M4.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M4.25 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M6 6.75v6.5",
      limb: "M6 11.5h5a3 3 0 0 0 3-3V6.75",
      tip: "M12.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
    },
    move: { trunk: { use: "draw" }, limb: { use: "draw-late", delay: 180 } },
  },
  bug: {
    also: "error insect",
    d: {
      body: "M11.75 8.25H6V12.5a4 4.5 0 0 0 8 0V9.5M7.25 8.25a2.75 2.75 0 0 1 5.5 0",
      left: "M6 11.75H3M6 9L3.75 7M6.5 14.5L4.25 16.5",
      right: "M14 11.75h3M14 9l2.25-2M13.5 14.5l2.25 2",
    },
    offset: [0, 1],
    move: { left: { use: "crawl", origin: "6px 11.75px" }, right: { use: "crawl", origin: "14px 11.75px" } },
  },
  plugin: {
    also: "extension puzzle",
    d: "M6.75 16.5H5A1.5 1.5 0 0 1 3.5 15V6.25h3.4a1.9 1.9 0 1 1 3.4 0h3.45v3.4a1.9 1.9 0 1 1 0 3.4v3.45H10",
    move: { all: { use: "draw" } },
  },
  bot: {
    also: "robot ai",
    d: {
      head: "M15.4 7.75q.6.7.6 1.75v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3h5.25",
      antenna: "M10 6.5V3",
      eyes: "M7.75 10.75v1.5M12.25 10.75v1.5",
    },
    move: {
      head: { use: "wobble", origin: "10px 16.5px" },
      antenna: { use: "wobble", origin: "10px 16.5px" },
      eyes: { use: "wobble", origin: "10px 16.5px" },
    },
  },
  workflow: {
    also: "automation process steps",
    d: {
      start: "M2.750 5.250a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0",
      wire: "M7.75 5.25H12a2 2 0 0 1 2 2v4.5",
      end: "M12.250 11.750H16a1 1 0 0 1 1 1v3.750a1 1 0 0 1-1 1h-3.750a1 1 0 0 1-1-1v-3.750a1 1 0 0 1 1-1z",
    },
    move: { wire: { use: "draw-late", delay: 180 }, end: { use: "draw" } },
  },
  rocket: {
    also: "launch deploy release start",
    d: {
      ship: "M12.15 5.2C11.6 4.25 10.9 3.4 10 2.75c-2.25 1.75-3.25 4.25-3.25 7v3.5h6.5v-3.5q0-1-.15-1.9M6.75 9.25L4 12v3l2.75-1.75M13.25 9.25L16 12v3l-2.75-1.75M10 8.25v.01",
      flame: "M10 15.5v2",
    },
    move: { ship: { use: "lift-off" }, flame: { use: "lift-off" } },
  },
  network: {
    also: "nodes connections graph",
    d: {
      nodes: "M8 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M3 14.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 14.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
      wires: "M9 6.75L6 12.75M11 6.75l3 6M7 14.5h6",
    },
    offset: [0, -0.25],
    move: { wires: { use: "draw" } },
  },
  merge: {
    also: "git join combine",
    d: {
      trunk: "M4.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M4.25 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M6 6.75v6.5",
      limb: "M6 6.75c0 3 2.25 4.75 6.25 4.75",
      tip: "M12.25 11.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
    },
    move: { limb: { use: "draw" }, tip: { use: "pop", origin: "14px 11.5px", delay: 200 } },
  },
  braces: {
    also: "json data curly brackets api",
    d: {
      left: "M7.5 3.5H7a2 2 0 0 0-2 2V8a2 2 0 0 1-2 2 2 2 0 0 1 2 2v2.5a2 2 0 0 0 2 2h.5",
      right: "M12.5 3.5h.5a2 2 0 0 1 2 2V8a2 2 0 0 0 2 2 2 2 0 0 0-2 2v2.5a2 2 0 0 1-2 2h-.5",
    },
    move: { left: { use: "nudge", x: -1.25 }, right: { use: "nudge", x: 1.25 } },
  },
  chip: {
    also: "processor cpu hardware computer",
    d: {
      body: "M15 8v5.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 13.5v-7A1.5 1.5 0 0 1 6.5 5H12M8 8h4v4H8z",
      across: "M5 8H2.500M5 12H2.500M17.500 8H15M17.500 12H15",
      along: "M8 5V2.500M12 5V2.500M8 17.500V15M12 17.500V15",
    },
    move: { across: { use: "light" }, along: { use: "light", delay: 150 } },
  },
  commit: {
    also: "git version change",
    d: { node: "M7 10a3 3 0 1 0 6 0 3 3 0 1 0 -6 0", line: "M2.75 10H7M13 10h4.25" },
    move: { node: { use: "scale", scale: 0.7 } },
  },
  "pull-request": {
    also: "git merge review code",
    d: {
      left: "M3.75 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0 -3.5 0M3.75 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0 -3.5 0M5.5 6.75v6.5",
      right: "M12.75 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0 -3.5 0M14.5 13.25V8a3 3 0 0 0-3-3H9.75M11.25 3.25L9.5 5l1.75 1.75",
    },
    move: { right: { use: "draw" } },
  },
  variable: {
    also: "value parameter formula",
    d: {
      sides: "M6.5 3.5c-2 2-3 4-3 6.5s1 4.5 3 6.5M13.5 3.5c2 2 3 4 3 6.5s-1 4.5-3 6.5",
      x: "M7.75 7.75l4.5 4.5M12.25 7.75l-4.5 4.5",
    },
    move: { x: { use: "turn", turn: 90 } },
  },
  cookie: {
    also: "consent privacy biscuit",
    d: "M10.5 3A7 7 0 1 0 17 9.5a2.5 2.5 0 0 1-3.2-2.4A2.5 2.5 0 0 1 10.5 3zM7.25 8.25v.01M8 12.75v.01M12 12.25v.01",
    move: { all: { use: "swing", turn: 25 } },
  },
  brain: {
    also: "think ai mind memory learning",
    d: {
      halves: "M10 4.500C9 2.500 5.500 2.750 5.250 5.500 3 6 2.500 8.500 3.750 10 2.500 11.750 3.250 14.500 5.750 14.750 6.250 17.250 9 17.750 10 15.750 11 17.750 13.750 17.250 14.250 14.750 16.750 14.500 17.500 11.750 16.250 10 17.500 8.500 17 6 14.750 5.500 14.500 2.750 11 2.500 10 4.500V15.750",
      folds: "M3.750 10c1.750-.500 3 0 3.250 1.250M16.250 10c-1.750-.500-3 0-3.250 1.250",
    },
    move: { halves: { use: "thump" }, folds: { use: "thump" } },
  },
  "cloud-upload": {
    also: "backup send to server sync deploy",
    d: {
      cloud: "M14.6 8.55A3.5 3.5 0 0 1 14 15.5H6.05a3.5 3.5 0 0 1-.66-6.94A4.7 4.7 0 0 1 12.7 5.35",
      arrow: "M10 13V8.75M8 10.75l2-2 2 2",
    },
    move: { cloud: { use: "draw" }, arrow: { use: "nudge", y: -1.25 } },
  },
  "cloud-off": {
    also: "offline disconnected no sync server down",
    d: {
      cloud: "M14.6 8.55A3.5 3.5 0 0 1 14 15.5H6.05a3.5 3.5 0 0 1-.66-6.94A4.7 4.7 0 0 1 12.7 5.35",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  fork: {
    also: "git repository split copy branch off",
    d: {
      ends: "M3.5 5a2 2 0 1 0 4 0 2 2 0 1 0 -4 0M12.5 5a2 2 0 1 0 4 0 2 2 0 1 0 -4 0M8 15a2 2 0 1 0 4 0 2 2 0 1 0 -4 0",
      lines: "M10 13v-3M10 10H7.5a2 2 0 0 1-2-2V7M10 10h2.5a2 2 0 0 0 2-2V7",
    },
    move: { ends: { use: "draw" }, lines: { use: "draw-late", delay: 180 } },
  },
  regex: {
    also: "regular expression pattern wildcard match search",
    d: { slashes: "M5 3.5l-2.5 13M17.5 3.5L15 16.5", star: "M10 7v6M7.4 8.5l5.2 3M7.4 11.5l5.2-3" },
    move: { star: { use: "turn", turn: 180 } },
  },
  function: {
    also: "fx formula method lambda maths code",
    d: {
      f: "M10.5 3.75C8.5 3 7.5 4 7.25 6L6 14c-.3 2-1.25 3-3 2.5M4.5 9h5.5",
      x: "M11.75 10.5l5 6M16.75 10.5l-5 6",
    },
    move: { x: { use: "turn", turn: 180, origin: "14.25px 13.5px" } },
  },
  firewall: {
    also: "network security protect block brick wall",
    d: {
      flame: "M10.5 2.5C10.75 4.75 14 5.25 14 7.75a3.75 3 0 0 1-7.5 0c0-1.25.25-2.25.75-3 .25 1.25 1 1.75 1.75 1.75-.25-1.75.25-3 1.5-4z",
      wall: "M3 13.75h14v3.5H3zM7.75 13.75v3.5M12.25 13.75v3.5",
    },
    move: { flame: { use: "flicker", origin: "10px 10.75px" } },
  },
  virus: {
    also: "malware infection germ threat antivirus",
    d: {
      cell: "M6.25 10a3.75 3.75 0 1 0 7.5 0a3.75 3.75 0 1 0 -7.5 0",
      dot: "M10 10v.01",
      spikes: "M10 6.25L10 3.5M9.4 3.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.25 8.13L15.63 6.75M15.03 6.75a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.25 11.88L15.63 13.25M15.03 13.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M10 13.75L10 16.5M9.4 16.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M6.75 11.88L4.37 13.25M3.77 13.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M6.75 8.13L4.37 6.75M3.77 6.75a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0",
    },
    move: { cell: { use: "turn", turn: 60 }, spikes: { use: "turn", turn: 60 } },
  },
  container: {
    also: "docker shipping freight box isolate image runtime",
    d: {
      shell: "M13.5 5H4a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 4 15h12a1.5 1.5 0 0 0 1.5-1.5V8",
      ribs: "M6.25 8v4M10 8v4M13.75 8v4",
    },
    move: { shell: { use: "settle", y: 1 }, ribs: { use: "settle", y: 1 } },
  },
  tokens: {
    also: "ai words pieces chunk split text language model",
    d: { one: "M3 4h7v4H3z", two: "M13.500 4H17v4h-3.500z", three: "M3 12h3.500v4H3z", four: "M10 12h7v4h-7z" },
    move: {
      one: { use: "nudge", x: -0.5 },
      two: { use: "nudge", x: 0.5 },
      three: { use: "nudge", x: -0.5 },
      four: { use: "nudge", x: 0.5 },
    },
  },
  "context-window": {
    also: "ai memory length scope tokens limit",
    d: { left: "M6 3.500H3.500v13H6", right: "M14 3.500h2.500v13H14", text: "M7 7h6M7 10h6M7 13h3.500" },
    move: { left: { use: "nudge", x: 1 }, right: { use: "nudge", x: -1 } },
  },
  log: {
    also: "logs events history record output scroll trace",
    d: {
      sheet: "M11.500 3H6.500A1.500 1.500 0 0 0 5 4.500V14M15 6.500V15.500a1.500 1.500 0 0 1-3 0V14H3v1.500A1.500 1.500 0 0 0 4.500 17h9",
      lines: "M8 7h4M8 10.500h4",
    },
    offset: [-1, 0],
    move: { sheet: { use: "draw" }, lines: { use: "draw-late", delay: 200 } },
  },
  "step-over": {
    also: "debug debugger next line skip execute",
    d: {
      arc: "M3.500 11a6.500 6.500 0 0 1 12.500-2.500",
      head: "M16.500 4.500 16 8.500l-4-.5",
      dot: "M8 14.500a2 2 0 1 0 4 0a2 2 0 1 0-4 0z",
    },
    move: { arc: { use: "draw" }, head: { use: "draw-late", delay: 250 } },
  },
  "ab-test": {
    also: "experiment split variant compare feature flag",
    d: {
      a: "M2.500 15 6 5l3.500 10M3.550 12h4.900",
      b: "M12 5v10h2.750a2.500 2.500 0 0 0 0-5H12h2.250a2.500 2.500 0 0 0 0-5z",
    },
    move: { a: { use: "nudge", y: -1.25 }, b: { use: "nudge", y: 1.25 } },
  },
  "code-inspect": {
    also: "review search source audit find",
    d: {
      glass: "M12.750 4.250a6 6 0 1 1-2.200-1.450",
      handle: "M12.750 12.750 17 17",
      code: "M7 6.750 5.500 8.500 7 10.250M10 6.750l1.500 1.750L10 10.250",
    },
    move: {
      glass: { use: "nudge", x: -1, y: -0.75 },
      handle: { use: "nudge", x: -1, y: -0.75 },
      code: { use: "nudge", x: -1, y: -0.75 },
    },
  },
  conveyor: {
    also: "queue belt packets jobs pipeline throughput",
    d: {
      belt: "M4.750 12.500h10.500a2.250 2.250 0 0 1 0 4.500H4.750a2.250 2.250 0 0 1 0-4.500z",
      first: "M3.500 8.500h4v4h-4z",
      second: "M11.500 8.500h4v4h-4z",
    },
    offset: [0, 2.75],
    move: { first: { use: "even", x: 1 }, second: { use: "even", x: 1 } },
  },
};
