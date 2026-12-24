// People and access. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "People and access";
export default {
  "user-add": {
    d: {
      head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37",
      body: "M2.5 17a5.5 5 0 0 1 11 0",
      sign: "M15 8v4.5M12.75 10.25h4.5",
    },
    move: { head: { use: "draw" }, sign: { use: "turn", turn: 90, origin: "15px 10.25px" } },
  },
  "user-remove": {
    d: { head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37", body: "M2.5 17a5.5 5 0 0 1 11 0", sign: "M12.75 10h4.5" },
    move: { head: { use: "nudge", y: -1 }, sign: { use: "draw" } },
  },
  "sign-in": {
    also: "login log in enter",
    d: { box: "M12 3h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-2", arrow: "M3 10h9M8 6l4 4-4 4" },
    move: { arrow: { use: "nudge", x: 2 } },
  },
  unlock: {
    also: "open",
    d: {
      shackle: "M6.5 8.5v-2a3.5 3.5 0 0 1 6.8-1.2",
      body: "M6.5 8.5h7A2.5 2.5 0 0 1 16 11M16 14.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 14.5V11a2.5 2.5 0 0 1 2.5-2.5",
    },
    move: { shackle: { use: "swing", turn: -14, origin: "6.5px 8.5px" } },
  },
  password: {
    also: "secret",
    d: {
      box: "M14.5 5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3H11",
      one: "M5.65 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      two: "M9.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      three: "M13.15 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
    },
    move: {
      box: { use: "draw" },
      one: { use: "light", delay: 180 },
      two: { use: "light", delay: 260 },
      three: { use: "light", delay: 340 },
    },
  },
  accessibility: {
    also: "a11y",
    d: {
      head: "M8.75 4.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0",
      left: "M4 8q3 .75 6 .75",
      right: "M16 8q-3 .75-6 .75",
      body: "M10 8.75v3.5L7 17M10 12.25L13 17",
    },
    move: {
      left: { use: "swing", turn: 40, origin: "10px 8.75px" },
      right: { use: "swing", turn: -40, origin: "10px 8.75px" },
    },
  },
  "user-check": {
    also: "approved verified member attendance",
    d: {
      head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37",
      body: "M2.5 17a5.5 5 0 0 1 11 0",
      sign: "M12.75 10l1.75 1.75 3-3.5",
    },
    move: { head: { use: "nudge", y: -1 }, sign: { use: "draw" } },
  },
  fingerprint: {
    also: "biometric identity touch",
    d: {
      one: "M3.75 13V9.5a6.25 6.25 0 0 1 10-5M15.75 7.1q.5 1.1.5 2.4V13",
      two: "M6.75 15.75c.15-1 .25-2.1.25-3.25v-3a3 3 0 0 1 6 0v3c0 1.4-.15 2.7-.5 3.9",
      three: "M10 9.75v2.75c0 1.8-.25 3.25-.75 4.5",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 60 }, three: { use: "draw-late", delay: 120 } },
  },
  crown: {
    also: "owner premium admin king",
    d: { crown: "M11.9 7.3L10 4 7 9 3 6.25l1.75 7.25h10.5L17 6.25 13.2 8.9", line: "M5 16.75h10" },
    move: { crown: { use: "nudge", y: -1.5 }, line: { use: "draw" } },
  },
  vote: {
    also: "ballot election poll",
    d: {
      box: "M12 11h5v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5V11h9",
      paper: "M5.5 11V3h9v8M8.25 6.75l1.25 1.25L12 5.5",
    },
    move: { paper: { use: "cast" } },
  },
  "user-circle": {
    also: "account profile avatar person",
    d: {
      ring: "M16.5 6.8A7.25 7.25 0 1 1 13.7 3.75",
      head: "M7.75 8a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0 -4.5 0",
      body: "M5.5 15.7c1.5-3.5 7.5-3.5 9 0",
    },
    move: { ring: { use: "draw" }, head: { use: "nudge", y: -0.75 } },
  },
  "user-search": {
    also: "find person people candidate",
    d: {
      head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37",
      body: "M2.5 17a5.5 5 0 0 1 11 0",
      glass: "M13.5 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16.91 11.41l.59.59",
    },
    move: { head: { use: "draw" }, glass: { use: "nudge", x: 0, y: -0.75 } },
  },
  "user-lock": {
    also: "blocked private account",
    d: {
      head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37",
      body: "M2.5 17a5.5 5 0 0 1 11 0",
      lock: "M13.4 10.25h4.1v1h-4.1zM13.8 10.25v-2a1.65 1.65 0 0 1 3.3 0v2",
    },
    move: { head: { use: "nudge", y: -1 }, lock: { use: "thump", origin: "15.45px 11.25px" } },
  },
  walk: {
    also: "person pedestrian foot steps",
    d: {
      head: "M9.1 4a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0 -2.8 0",
      trunk: "M10.25 7.5l-1 4.5",
      front: "M9.25 12l2.5 2 .75 3.25",
      back: "M9.25 12l-.75 2.5-2.25 2.75",
      left: "M10.25 7.5L7 9l-.5 2.5",
      right: "M10.25 7.5l1.5 2.25 2.5.75",
    },
    // Two steps: the legs change places and come back, and the arms swing clear of the body
    move: {
      head: { use: "step", turn: 0, time: 900, ease: "linear" },
      trunk: { use: "step", turn: 0, time: 900, ease: "linear" },
      front: { use: "step", turn: 58, origin: "9.25px 12px", time: 900, ease: "linear" },
      back: { use: "step", turn: -58, origin: "9.25px 12px", time: 900, ease: "linear" },
      left: { use: "step", turn: 16, origin: "10.25px 7.5px", time: 900, ease: "linear" },
      right: { use: "step", turn: 32, origin: "10.25px 7.5px", time: 900, ease: "linear" },
    },
  },
  wheelchair: {
    also: "access disabled mobility",
    d: {
      person: "M7.1 4a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0 -2.8 0M8.5 7v5h4.75l2 4H17M8.5 9.25H12",
      wheel: "M6.5 9.3a4.1 4.1 0 1 0 5.6 5.6",
    },
    move: { person: { use: "nudge", x: 1.5 }, wheel: { use: "nudge", x: 1.5 } },
  },
  baby: {
    also: "child infant family",
    d: {
      face: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0 -14 0M10 3c-1.2 1-1 2.75.4 2.75",
      eyes: "M7.5 9.5v.01M12.5 9.5v.01",
      mouth: "M8 12.5a2.6 2.6 0 0 0 4 0",
    },
    move: { face: { use: "hop" }, eyes: { use: "hop" }, mouth: { use: "hop" } },
  },
  "face-scan": {
    also: "face id recognition biometric unlock camera",
    d: {
      frame: "M3 6.5V5a2 2 0 0 1 2-2h1.5M13.5 3H15a2 2 0 0 1 2 2v1.5M17 13.5V15a2 2 0 0 1-2 2h-1.5M6.5 17H5a2 2 0 0 1-2-2v-1.5",
      face: "M7.5 7.75v1.5M12.5 7.75v1.5M7.25 12.25q2.75 2.25 5.5 0",
    },
    move: { frame: { use: "scale", scale: 0.86 } },
  },
  incognito: {
    also: "private browsing anonymous spy disguise hidden",
    d: {
      hat: "M3 9h14M5.25 9l1.3-4.6a1.2 1.2 0 0 1 1.6-.75L10 4.4l1.85-.75a1.2 1.2 0 0 1 1.6.75L14.75 9",
      glasses: "M3.75 14a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0 -5 0M11.25 14a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0 -5 0M8.75 14q1.25-1 2.5 0",
    },
    move: { hat: { use: "nudge", y: -1.25 } },
  },
  keypad: {
    also: "passcode pin dial number buttons phone",
    d: {
      body: "M12 2.500H6A1.500 1.500 0 0 0 4.500 4v12A1.500 1.500 0 0 0 6 17.500h8a1.500 1.500 0 0 0 1.500-1.500V6",
      one: "M7.250 6.500h1.250M11.500 6.500h1.250",
      two: "M7.250 10h1.250M11.500 10h1.250",
      three: "M7.250 13.500h1.250M11.500 13.500h1.250",
    },
    move: { one: { use: "light" }, two: { use: "light", delay: 100 }, three: { use: "light", delay: 200 } },
  },
  "security-key": {
    also: "passkey hardware two factor usb token sign in touch",
    d: {
      body: "M11.500 7.500H7A2 2 0 0 0 5 9.500V15a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-4",
      plug: "M7.500 7.500V3h5v4.500",
      touch: "M8 12.250a2 2 0 1 0 4 0a2 2 0 1 0-4 0z",
    },
    move: { body: { use: "press" }, plug: { use: "press" }, touch: { use: "press" } },
  },
  "access-badge": {
    also: "lanyard pass visitor staff entry identity card",
    d: "M4.500 2.500 10 6.500l5.500-4M10 6.500v2M11.500 8.500H7.500A1.500 1.500 0 0 0 6 10v6a1.500 1.500 0 0 0 1.500 1.500h5A1.500 1.500 0 0 0 14 16v-5M9 13h2",
    move: { all: { use: "swing", turn: 7, origin: "10px 2.500px" } },
  },
  phishing: {
    also: "scam fish hook bait fraud email attack",
    d: {
      top: "M13 2.5V5",
      bend: "M13 10.75V13a4.25 4.25 0 0 1-8.5 0v-2L6 12.5",
      mail: "M8.5 5h9v5.75h-9zM8.5 5L13 8l4.5-3",
    },
    offset: [1, 0],
    move: { top: { use: "nudge", y: -1.5 }, bend: { use: "nudge", y: -1.5 }, mail: { use: "nudge", y: -1.5 } },
  },
  "two-step-code": {
    also: "verification otp 2fa authenticator sign in phone",
    d: {
      body: "M12 2.500H6A1.500 1.500 0 0 0 4.500 4v12A1.500 1.500 0 0 0 6 17.500h8a1.500 1.500 0 0 0 1.500-1.500V6",
      one: "M7.250 7v.01",
      two: "M10 7v.01",
      three: "M12.750 7v.01",
      tick: "M7.250 12.500l2 2 3.500-3.500",
    },
    move: {
      one: { use: "dot-in", origin: "7.250px 7px" },
      two: { use: "dot-in", origin: "10px 7px", delay: 100 },
      three: { use: "dot-in", origin: "12.750px 7px", delay: 200 },
      tick: { use: "draw-late", delay: 250 },
    },
  },
  honeypot: {
    also: "honey trap decoy lure security jar",
    d: {
      rim: "M5.500 3.500h9",
      pot: "M13 3.500V6c2.500 1 4 3 4 5.500 0 3-2 5.500-4 5.500H7c-2 0-4-2.500-4-5.500C3 9 4.500 7 7 6V3.500",
      drip: "M3 10.500h5v2a2 2 0 0 0 4 0v-2h5",
    },
    move: { drip: { use: "draw" } },
  },
  reading: {
    also: "reader study learn pupil book literacy",
    d: {
      head: "M7.500 5.500a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0",
      book: "M10 12c-2-1.500-4.500-2-7-1.500V16c2.500-.500 5 0 7 1.500 2-1.500 4.500-2 7-1.500v-5.500c-2.500-.500-5 0-7 1.500v5.500",
    },
    move: { head: { use: "even", x: 1.25 } },
  },
  "raised-hand": {
    also: "question ask volunteer class participate",
    d: {
      head: "M10.130 4.630A2.750 2.750 0 1 1 8.370 3.860",
      body: "M3.250 17a5 5 0 0 1 10 0",
      arm: "M14 12c2-1 2.750-3 2.750-5.500V3",
    },
    move: { arm: { use: "swing", turn: 18, origin: "14px 12px" } },
  },
  family: {
    also: "parent child guardian household kid",
    d: {
      adult: "M4.250 5.750a2.750 2.750 0 1 0 5.500 0 2.750 2.750 0 1 0-5.500 0",
      body: "M3 17v-1.500a4 4 0 0 1 8 0V17",
      child: "M12.500 9.500a2.250 2.250 0 1 0 4.500 0 2.250 2.250 0 1 0-4.500 0",
      small: "M13.500 17v-1a1.750 1.750 0 0 1 3.500 0v1",
    },
    move: { child: { use: "nudge", y: -1.25 }, small: { use: "nudge", y: -1.25 } },
  },
  presenter: {
    also: "speaker talk teacher lecture training slides",
    d: {
      head: "M2.750 7a2.250 2.250 0 1 0 4.500 0 2.250 2.250 0 1 0-4.500 0",
      body: "M2.500 17v-1.500a2.750 2.750 0 0 1 5.500 0V17",
      board: "M14 3h3.500v8.500h-7V3h1.500",
      line: "M13 8.750l2-3",
    },
    move: { board: { use: "draw" }, line: { use: "draw-late", delay: 200 } },
  },
  lectern: {
    also: "podium speech keynote rostrum conference speaker",
    d: {
      head: "M5.500 5a2.250 2.250 0 1 0 4.500 0 2.250 2.250 0 1 0-4.500 0",
      top: "M3 11h14",
      stand: "M5 11l1 6.500h7l1-6.500",
      mic: "M14 11l-1.500-4",
    },
    move: { head: { use: "nudge", y: 1 } },
  },
};
