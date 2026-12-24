// Documents. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Documents";
export default {
  clipboard: {
    d: {
      board: "M15.5 5.35A3 3 0 0 1 16 7v7.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h.5M7.5 2.5h5v3h-5z",
      one: "M7.5 9.5h5",
      two: "M7.5 13h3",
    },
    move: { board: { use: "draw" }, one: { use: "draw-late", delay: 180 }, two: { use: "draw-late", delay: 260 } },
  },
  note: {
    also: "memo",
    d: {
      page: "M16.5 4.35A3 3 0 0 1 17 6v5.5L11.5 17H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h7M17 11.5h-2.5a3 3 0 0 0-3 3V17",
      one: "M6.5 7h6",
      two: "M6.5 10.5h3",
    },
    move: { page: { use: "draw" }, one: { use: "draw-late", delay: 180 }, two: { use: "draw-late", delay: 260 } },
  },
  signature: {
    also: "sign",
    d: { name: "M3 12L7.5 4 9 11.5c1-2.75 2.75-3.75 3.5-2s2.25 1.75 4.5 0", line: "M3 16h14" },
    move: { name: { use: "draw" } },
  },
  book: {
    d: {
      cover: "M10 5.75C8 4.25 5.5 3.75 3 4v11c2.5-.25 5 0 7 1.5M10 5.75c1-.75 2.1-1.25 3.25-1.5M17 7v8c-2.5-.25-5 0-7 1.5V5.75",
      page: "M10 5.75c1-.75 2.1-1.25 3.25-1.5M17 7v8c-2.5-.25-5 0-7 1.5",
    },
    move: { cover: { use: "draw" }, page: { use: "mirror" } },
  },
  bookmark: {
    also: "save",
    d: "M14.95 5q.05.25.05.5V17l-5-3.5L5 17V5.5A2.5 2.5 0 0 1 7.5 3h4.6",
    move: { all: { use: "nudge", y: 2 } },
  },
  archive: {
    d: { lid: "M3 3.5h14v4H3z", box: "M4 7.5V14a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-3M8.25 11h3.5" },
    move: { lid: { use: "nudge", y: -1.75 } },
  },
  print: {
    d: {
      body: "M6.5 7V3h7v4M6.5 14H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1.5",
      paper: "M6.5 11h7v6h-7z",
    },
    move: { paper: { use: "nudge", y: 2 } },
  },
  scan: {
    also: "read",
    d: {
      corners: "M3 7V6a3 3 0 0 1 3-3h1M13 3h1a3 3 0 0 1 3 3v1M17 13v1a3 3 0 0 1-3 3h-1M7 17H6a3 3 0 0 1-3-3v-1",
      beam: "M5.5 10h9",
    },
    move: { beam: { use: "sweep" } },
  },
  "file-add": {
    d: { page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5", sign: "M10 10.75v4M8 12.75h4" },
    move: { page: { use: "draw" }, sign: { use: "turn", turn: 90, origin: "10px 12.75px" } },
  },
  "folder-open": {
    d: {
      back: "M3.2 15V6.5a3 3 0 0 1 3-3h1.4a2 2 0 0 1 1.5.7L10.5 6",
      front: "M13 6a2.5 2.5 0 0 1 2.4 1.8M3.2 15.2l1.9-4.9A1.9 1.9 0 0 1 6.9 9h9.2a1.3 1.3 0 0 1 1.25 1.75l-1.6 4.5A1.9 1.9 0 0 1 14 16.5H4.5a1.5 1.5 0 0 1-1.3-1.3",
    },
    move: { front: { use: "lean", skew: -10, origin: "10px 16.5px" } },
  },
  "folder-add": {
    d: {
      folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
      sign: "M10 9v4.5M7.75 11.25h4.5",
    },
    move: { folder: { use: "draw" }, sign: { use: "turn", turn: 90, origin: "10px 11.25px" } },
  },
  inbox: {
    d: "M3 11.5V14a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-2.5h-3.6l-1.2 2H7.8l-1.2-2H3l1.7-6.2A3 3 0 0 1 7.6 3h4.8a3 3 0 0 1 2.3 1.1M16.1 8.2l.9 3.3",
    move: { all: { use: "draw" } },
  },
  checklist: {
    also: "tasks to do tick list audit",
    d: {
      one: "M3 5.25L4.25 6.5 6.5 3.75",
      two: "M3 10.25l1.25 1.25L6.5 8.75",
      three: "M3 15.25l1.25 1.25 2.25-2.75",
      lines: "M10 5.25h7M10 10.25h7M10 15.25h7",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 60 }, three: { use: "draw-late", delay: 120 } },
  },
  "file-check": {
    also: "approved document signed off",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      sign: "M7.25 12.75L9.1 14.6l3.65-4.1",
    },
    move: { page: { use: "draw" }, sign: { use: "draw" } },
  },
  "file-search": {
    also: "review inspect audit document",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      glass: "M9.25 13a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13.6 14.85l2.9 2.65",
    },
    move: { glass: { use: "nudge", x: -2, y: -1.5 } },
  },
  spreadsheet: {
    also: "excel table csv",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      line: "M4 10.5h12M4 14h12M8.5 10.5v7",
    },
    move: { page: { use: "draw" }, line: { use: "draw-late", delay: 180 } },
  },
  contract: {
    also: "agreement signed legal document",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      line: "M6.75 14.25c.6-2 1.2-3.5 1.9-3.5.9 0 .2 3.5 1.2 3.5.8 0 .8-1.9 1.6-1.9.6 0 .5 1.9 1.8 1.9",
    },
    move: { page: { use: "draw" }, line: { use: "draw-late", delay: 180 } },
  },
  certificate: {
    also: "award diploma licence license",
    d: {
      paper: "M8 13.5H4.5A1.5 1.5 0 0 1 3 12V4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5V7M6 7h4",
      seal: "M10.75 12a2.75 2.75 0 1 0 5.5 0a2.75 2.75 0 1 0 -5.5 0M12 14.35L11.25 17.5M15 14.35l.75 3.15",
    },
    offset: [0, 0.25],
    move: { seal: { use: "scale", scale: 1.1, origin: "13.5px 12px" } },
  },
  stamp: {
    also: "approve seal official",
    d: {
      stamp: "M8.5 10.5c0-1.75-1.25-2.75-1.25-4.75a2.75 2.75 0 0 1 5.5 0c0 2-1.25 3-1.25 4.75M10 10.5H6a2 2 0 0 0-2 2V14h12v-1.5a2 2 0 0 0-2-2h-1",
      line: "M4 17h12",
    },
    move: { stamp: { use: "press" }, line: { use: "draw-late", delay: 240 } },
  },
  newspaper: {
    also: "news article press",
    d: {
      paper: "M17 10v4.5a2 2 0 0 1-2 2H4.5A1.5 1.5 0 0 1 3 15V8.5h3M17 7V5a1.5 1.5 0 0 0-1.5-1.5h-8A1.5 1.5 0 0 0 6 5v10a1.5 1.5 0 0 1-1.5 1.5",
      one: "M9 7h5",
      two: "M9 10h5",
      three: "M9 13h2.5",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 60 }, three: { use: "draw-late", delay: 120 } },
  },
  presentation: {
    also: "slides board training lecture",
    d: {
      board: "M3 3.5h14M4.25 3.5V11a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2V9.25M15.75 6.5v-3M10 13v1.75M7.25 17.25l2.75-2.5 2.75 2.5",
      line: "M7.25 10l2-2 1.5 1.25L13 6.75",
    },
    move: { board: { use: "draw" }, line: { use: "draw-late", delay: 180 } },
  },
  files: {
    also: "documents copy several",
    d: {
      front: "M16.5 10.5v1A2.5 2.5 0 0 1 14 14H9a2.5 2.5 0 0 1-2.5-2.5V5A2.5 2.5 0 0 1 9 2.5h3l4.5 4.5",
      back: "M3.75 7v7.5a3 3 0 0 0 3 3h5.75",
    },
    move: { front: { use: "nudge", x: 0.75, y: -0.75 }, back: { use: "nudge", x: -0.75, y: 0.75 } },
  },
  "file-remove": {
    also: "delete document minus",
    d: { page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5", sign: "M8 12.75h4" },
    move: { page: { use: "draw" }, sign: { use: "draw" } },
  },
  "file-code": {
    also: "script source json",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      sign: "M8.25 11l-1.5 1.75 1.5 1.75M11.75 11l1.5 1.75-1.5 1.75",
    },
    move: { page: { use: "draw" }, sign: { use: "scale", scale: 1.2, origin: "10px 12.75px" } },
  },
  "file-image": {
    also: "picture photo jpg png",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      hill: "M6.5 15.25l2.25-2.5 1.75 1.75 1-1 2 1.75",
      sun: "M8 9.75v.01",
    },
    move: { page: { use: "draw" }, hill: { use: "draw-late", delay: 180 }, sun: { use: "nudge", y: -1 } },
  },
  "file-lock": {
    also: "private secret protected",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      sign: "M7.5 12h5v3.25h-5zM8.5 12v-1a1.5 1.5 0 0 1 3 0v1",
    },
    move: { page: { use: "draw" }, sign: { use: "shake" } },
  },
  "file-download": {
    also: "save get export",
    d: { page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5", sign: "M10 10v5M8 13l2 2 2-2" },
    move: { page: { use: "draw" }, sign: { use: "nudge", y: 1.25 } },
  },
  "file-upload": {
    also: "send import",
    d: { page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5", sign: "M10 15v-5M8 12l2-2 2 2" },
    move: { page: { use: "draw" }, sign: { use: "nudge", y: -1.25 } },
  },
  "folder-check": {
    also: "done saved complete",
    d: {
      folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
      sign: "M7.25 11.25l2 2 3.5-4",
    },
    move: { folder: { use: "draw" }, sign: { use: "draw-late", delay: 180 } },
  },
  invoice: {
    also: "bill billing payment due amount charge",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      sign: "M11.9 10.25H9.4a1.1 1.1 0 0 0 0 2.2h1.2a1.1 1.1 0 0 1 0 2.2H8.1M10 9.25v1M10 14.65v.85",
    },
    move: { page: { use: "draw" }, sign: { use: "draw-late", delay: 180 } },
  },
  tax: {
    also: "vat gst levy duty return filing revenue",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      one: "M7.75 10.5v.01",
      slash: "M12.25 10.25l-4.5 4.5",
      two: "M12.25 14.5v.01",
    },
    move: {
      page: { use: "draw" },
      one: { use: "pop", origin: "7.75px 10.5px", delay: 180 },
      slash: { use: "draw-late", delay: 280 },
      two: { use: "pop", origin: "12.25px 14.5px", delay: 380 },
    },
  },
  "folder-lock": {
    also: "private secure confidential restricted files",
    d: {
      folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
      body: "M7 11.5h6V13H7z",
      shackle: "M8 11.5V10a2 2 0 0 1 4 0v1.5",
    },
    move: {
      folder: { use: "draw" },
      body: { use: "thump", origin: "10px 11.5px" },
      shackle: { use: "thump", origin: "10px 11.5px" },
    },
  },
  "folder-search": {
    also: "find files browse records lookup",
    d: {
      folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
      glass: "M7 11a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M11.3 12.8L13.5 14.5",
    },
    move: { folder: { use: "draw" }, glass: { use: "look" } },
  },
  "file-edit": {
    also: "modify document draft amend write pencil",
    d: {
      page: "M15 6.75V5.5a3 3 0 0 0-3-3H6.5a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3",
      one: "M7 7h4.5",
      two: "M7 10.5h2.75",
      pencil: "M9.5 17.25l.6-3.1 4.6-4.6a1.77 1.77 0 0 1 2.5 2.5l-4.6 4.6z",
    },
    move: {
      page: { use: "draw" },
      one: { use: "draw-late", delay: 180 },
      two: { use: "draw-late", delay: 380 },
      pencil: { use: "nudge", x: 0.5, y: -0.5 },
    },
  },
  "file-zip": {
    also: "compressed archive zipped package extract",
    d: {
      page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5",
      teeth: "M7 5.5h1.25M8.25 7.5H9.5M7 9.5h1.25",
      pull: "M8.1 12v2.25",
    },
    move: { page: { use: "draw" }, teeth: { use: "draw" }, pull: { use: "nudge", y: 0.75 } },
  },
  shredder: {
    also: "destroy dispose confidential paper waste retention",
    d: {
      paper: "M6 9V4.5A1.5 1.5 0 0 1 7.5 3h5A1.5 1.5 0 0 1 14 4.5V9",
      body: "M4.5 9h11a1.5 1.5 0 0 1 1.5 1.5V13H3v-2.5A1.5 1.5 0 0 1 4.5 9z",
      strips: "M6 15v2M10 15v2M14 15v2",
    },
    move: { paper: { use: "feed", origin: "10px 9px" }, strips: { use: "draw" } },
  },
  ledger: {
    also: "account bookkeeping debit credit t-account journal",
    d: { rule: "M3 4.500h14M10 4.500v12", debit: "M3.500 9h3.500M3.500 13h3.500", credit: "M13 9h3.500" },
    move: { rule: { use: "draw" }, debit: { use: "draw-late", delay: 180 }, credit: { use: "draw-late", delay: 330 } },
  },
  "filing-cabinet": {
    also: "archive drawer records storage office",
    d: {
      top: "M4.500 10V3H13M15.500 5.500V10",
      grip: "M8.500 6.500h3",
      bottom: "M4.500 10h11v7h-11z",
      low: "M8.500 13.500h3",
    },
    move: {
      top: { use: "scale", scale: 1.1, origin: "10px 10px" },
      grip: { use: "scale", scale: 1.1, origin: "10px 10px" },
    },
  },
};
