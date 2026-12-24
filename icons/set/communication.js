// Communication. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Communication";
export default {
  chat: {
    also: "message talk",
    d: {
      bubble: "M17.3 5.5a3 3 0 0 1 .2 1V11a3 3 0 0 1-3 3H9.5L6 17v-3h-.5a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3h8.7",
      one: "M6.5 8.75v.01",
      two: "M10 8.75v.01",
      three: "M13.5 8.75v.01",
    },
    move: {
      bubble: { use: "draw" },
      one: { use: "nudge", y: -2 },
      two: { use: "nudge", y: -2, delay: 80 },
      three: { use: "nudge", y: -2, delay: 160 },
    },
  },
  send: {
    d: "M15.6 6.8l-3.8 10.4-3.3-5.7-5.7-3.3L17 3l-8.5 8.5",
    move: { all: { use: "fly" } },
  },
  phone: {
    also: "call",
    d: "M5.52 12.02A12.5 12.5 0 0 1 3 4.5 1.5 1.5 0 0 1 4.5 3h2a1.5 1.5 0 0 1 1.45 1.1l.6 2.2a1.5 1.5 0 0 1-.4 1.45L7 8.9a11 11 0 0 0 4.1 4.1l1.15-1.15a1.5 1.5 0 0 1 1.45-.4l2.2.6A1.5 1.5 0 0 1 17 13.5v2a1.5 1.5 0 0 1-1.5 1.5 12.5 12.5 0 0 1-7.52-2.52",
    move: { all: { use: "ring" } },
  },
  at: {
    also: "mention email",
    d: "M13 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0v1.25a2 2 0 0 0 4 0V10a7 7 0 1 0-2.9 5.7",
    move: { all: { use: "draw" } },
  },
  megaphone: {
    also: "announce",
    d: {
      horn: "M13 8V4L7.25 7H5.5a2.75 2.75 0 0 0 0 5.5h1.75L13 15.5v-4M6.25 12.5v2.75a1.75 1.75 0 0 0 3.5 0V14",
      sound: "M15.75 7a4 4 0 0 1 0 5.5",
    },
    move: { horn: { use: "swing", turn: -8, origin: "5.5px 9.75px" }, sound: { use: "draw" } },
  },
  comment: {
    also: "message",
    d: {
      bubble: "M13.6 3.9A6.75 6.75 0 0 0 4.2 12.7L3 17l4.5-1.1A6.75 6.75 0 0 0 16.2 6.5",
      one: "M7.5 8.25H13",
      two: "M7.5 11.5h3",
    },
    move: { bubble: { use: "draw" }, one: { use: "draw-late", delay: 180 }, two: { use: "draw-late", delay: 260 } },
  },
  reply: {
    d: "M7.5 4.5L3 9l4.5 4.5M3 9h8a6 6 0 0 1 6 6v1",
    move: { all: { use: "nudge", x: -2 } },
  },
  "mail-open": {
    d: {
      box: "M17 8.75V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8.5l5.9-4.9a1.7 1.7 0 0 1 2.2 0l3.3 2.75",
      flap: "M6 10.5l4 2.9 4-2.9",
    },
    move: { box: { use: "draw" }, flap: { use: "draw-late", delay: 180 } },
  },
  "bell-off": {
    d: {
      body: "M3.5 14h13M5 14V9a5 5 0 0 1 7.27-4.46M14.64 7.13A5 5 0 0 1 15 9v5",
      clapper: "M8.25 16.75a2 2 0 0 0 3.5 0",
      slash: "M4 17L16 3.5",
    },
    offset: [0, 0.9],
    move: { slash: { use: "draw" } },
  },
  "thumbs-up": {
    also: "like good",
    d: "M6.5 9l3.2-5.6a1.9 1.9 0 0 1 2.1 2.3L11.4 8h3.4a2 2 0 0 1 1.9 1.4M16.5 12.4l-.45 2.4A2 2 0 0 1 14 16.5H6.5V9M3.5 9v7.5",
    move: { all: { use: "swing", turn: -14, origin: "5px 15px" } },
  },
  "thumbs-down": {
    also: "dislike bad",
    d: "M6.5 11l3.2 5.6a1.9 1.9 0 0 0 2.1-2.3l-.4-2.3h3.4a2 2 0 0 0 1.9-1.4M16.5 7.6l-.45-2.4A2 2 0 0 0 14 3.5H6.5V11M3.5 11V3.5",
    move: { all: { use: "swing", turn: 14, origin: "5px 5px" } },
  },
  smile: {
    also: "happy emoji face",
    d: {
      ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94",
      eyes: "M7.6 8v.01M12.4 8v.01",
      mouth: "M6.9 11.6a3.3 3.3 0 0 0 6.2 0",
    },
    move: {
      ring: { use: "draw" },
      eyes: { use: "blink", origin: "10px 8px" },
      mouth: { use: "draw-late", delay: 180 },
    },
  },
  language: {
    also: "translate",
    d: {
      one: "M3 5.5h7.5M6.75 3.5v2M9 5.5c-.5 3-2.5 5.5-5.25 6.5M5 7.75c.8 1.75 2 3 3.75 3.9",
      two: "M10 17l3.5-8 3.5 8M11.2 14.25h4.6",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 150 } },
  },
  support: {
    also: "help headset",
    d: "M13.7 4.06A7 7 0 1 1 11.2 3.1M7.25 10a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0M5.05 5.05l3 3M11.95 11.95l3 3M5.05 14.95l3-3M11.95 8.05l3-3",
    move: { all: { use: "turn", turn: 360 } },
  },
  forward: {
    also: "send on share",
    d: "M12.5 4.5L17 9l-4.5 4.5M17 9H9a6 6 0 0 0-6 6v1",
    move: { all: { use: "nudge", x: 1.75 } },
  },
  "reply-all": {
    also: "respond everyone",
    d: { one: "M6.75 4.5L2.5 9l4.25 4.5", two: "M11 4.5L6.75 9 11 13.5M6.75 9H11.5a5.5 5.5 0 0 1 5.5 5.5V16" },
    move: { one: { use: "nudge", x: -1.75, delay: 60 }, two: { use: "nudge", x: -1.75 } },
  },
  contacts: {
    also: "address book people directory",
    d: {
      book: "M17 6v9.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h6.5M2.75 7H5M2.75 13H5",
      head: "M9 7.25a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
      body: "M8 14.75a3 2.5 0 0 1 6 0",
    },
    move: { book: { use: "draw" }, head: { use: "nudge", y: -0.75 } },
  },
  headset: {
    also: "headphones audio call centre agent",
    d: {
      band: "M3.5 11.5V9.75a6.5 6.5 0 0 1 13 0v1.75",
      left: "M3.5 10.75H5A1.25 1.25 0 0 1 6.25 12v1.75A1.25 1.25 0 0 1 5 15h-.25a1.25 1.25 0 0 1-1.25-1.25z",
      right: "M16.5 10.75H15A1.25 1.25 0 0 0 13.75 12v1.75A1.25 1.25 0 0 0 15 15h.25a1.25 1.25 0 0 0 1.25-1.25z",
      mic: "M16.5 13.75a3.5 3.5 0 0 1-3.5 3.5h-2",
    },
    move: { left: { use: "nudge", x: 1.25 }, right: { use: "nudge", x: -1.25 }, mic: { use: "draw" } },
  },
  broadcast: {
    also: "live signal radio sensor stream",
    d: {
      dot: "M9.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      near: "M7 12.75a4 4 0 0 1 0-5.5M13 7.25a4 4 0 0 1 0 5.5",
      far: "M4.75 15.25a7.4 7.4 0 0 1 0-10.5M15.25 4.75a7.4 7.4 0 0 1 0 10.5",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  neutral: {
    also: "meh face emoji feedback",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", eyes: "M7.6 8v.01M12.4 8v.01", mouth: "M7.25 12.5h5.5" },
    move: { ring: { use: "draw" }, eyes: { use: "blink", origin: "10px 8px" }, mouth: { use: "draw" } },
  },
  sad: {
    also: "unhappy face emoji feedback bad",
    d: {
      ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94",
      eyes: "M7.6 8v.01M12.4 8v.01",
      mouth: "M6.9 13.5a3.3 3.3 0 0 1 6.2 0",
    },
    move: {
      ring: { use: "draw" },
      eyes: { use: "blink", origin: "10px 8px" },
      mouth: { use: "draw-late", delay: 180 },
    },
  },
  hash: {
    also: "number channel tag topic",
    d: "M8 3.5L6.5 16.5M13.5 3.5L12 16.5M4 7.5h12.5M3.5 12.5H16",
    move: { all: { use: "draw" } },
  },
  "phone-incoming": {
    also: "call receive",
    d: {
      phone: "M5.52 12.02A12.5 12.5 0 0 1 3 4.5 1.5 1.5 0 0 1 4.5 3h2a1.5 1.5 0 0 1 1.45 1.1l.6 2.2a1.5 1.5 0 0 1-.4 1.45L7 8.9a11 11 0 0 0 4.1 4.1l1.15-1.15a1.5 1.5 0 0 1 1.45-.4l2.2.6A1.5 1.5 0 0 1 17 13.5v2a1.5 1.5 0 0 1-1.5 1.5 12.5 12.5 0 0 1-7.52-2.52",
      arrow: "M16.75 3.25l-4 4M12.75 4v3.25H16",
    },
    move: { arrow: { use: "nudge", x: -1, y: 1 } },
  },
  "phone-outgoing": {
    also: "call dial",
    d: {
      phone: "M5.52 12.02A12.5 12.5 0 0 1 3 4.5 1.5 1.5 0 0 1 4.5 3h2a1.5 1.5 0 0 1 1.45 1.1l.6 2.2a1.5 1.5 0 0 1-.4 1.45L7 8.9a11 11 0 0 0 4.1 4.1l1.15-1.15a1.5 1.5 0 0 1 1.45-.4l2.2.6A1.5 1.5 0 0 1 17 13.5v2a1.5 1.5 0 0 1-1.5 1.5 12.5 12.5 0 0 1-7.52-2.52",
      arrow: "M12.5 7.5L16.75 3.25M13.5 3.25h3.25V6.5",
    },
    move: { phone: { use: "draw" }, arrow: { use: "nudge", x: 0.75, y: -0.75 } },
  },
  "phone-missed": {
    also: "call declined ended",
    d: {
      phone: "M5.52 12.02A12.5 12.5 0 0 1 3 4.5 1.5 1.5 0 0 1 4.5 3h2a1.5 1.5 0 0 1 1.45 1.1l.6 2.2a1.5 1.5 0 0 1-.4 1.45L7 8.9a11 11 0 0 0 4.1 4.1l1.15-1.15a1.5 1.5 0 0 1 1.45-.4l2.2.6A1.5 1.5 0 0 1 17 13.5v2a1.5 1.5 0 0 1-1.5 1.5 12.5 12.5 0 0 1-7.52-2.52",
      cross: "M12.5 3.25l4 4M16.5 3.25l-4 4",
    },
    move: { cross: { use: "shake" } },
  },
  "chat-question": {
    also: "faq ask help",
    d: {
      bubble: "M17.3 5.5a3 3 0 0 1 .2 1V11a3 3 0 0 1-3 3H9.5L6 17v-3h-.5a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3h8.7",
      mark: "M8.4 7a1.6 1.6 0 1 1 2.4 1.45c-.6.3-.8.6-.8 1.1M10 11.5v.01",
    },
    move: { bubble: { use: "draw" }, mark: { use: "draw-late", delay: 180 } },
  },
  chats: {
    also: "conversation discussion messages forum",
    d: {
      one: "M13.5 9V6A2.5 2.5 0 0 0 11 3.5H5A2.5 2.5 0 0 0 2.5 6v3A2.5 2.5 0 0 0 5 11.5v2.25L7.5 11.5",
      two: "M16 8.5a2.5 2.5 0 0 1 1.5 2.3v1.7a2.5 2.5 0 0 1-2.25 2.5v2.25L12.75 15h-.75a2.5 2.5 0 0 1-2.4-1.8",
    },
    move: { one: { use: "nudge", x: -0.75, y: -0.75 }, two: { use: "nudge", x: 0.75, y: 0.75, delay: 80 } },
  },
  rss: {
    also: "feed subscribe news",
    d: {
      dot: "M4.1 15a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 1 0 -1.8 0",
      near: "M4 9.5a6.5 6.5 0 0 1 6.5 6.5",
      far: "M4 4a12 12 0 0 1 12 12",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  podcast: {
    also: "audio show listen",
    d: {
      dot: "M9.4 9.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      stem: "M10 13v4.25",
      near: "M6.75 11.1a3.75 3.75 0 1 1 6.5 0",
      far: "M5.23 14.02a6.75 6.75 0 1 1 9.54 0",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  voicemail: {
    also: "message recording answerphone missed call",
    d: {
      left: "M2.75 10a3 3 0 1 0 6 0 3 3 0 1 0 -6 0",
      right: "M11.25 10a3 3 0 1 0 6 0 3 3 0 1 0 -6 0",
      tape: "M5.75 13h8.5",
    },
    move: {
      left: { use: "scale", scale: 0.82, origin: "5.75px 13px" },
      right: { use: "scale", scale: 0.82, origin: "14.25px 13px", delay: 120 },
      tape: { use: "draw" },
    },
  },
  "chat-off": {
    also: "muted conversation disabled no messages",
    d: {
      bubble: "M17.3 5.5a3 3 0 0 1 .2 1V11a3 3 0 0 1-3 3H14v3l-3.5-3h-5a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3h8.7",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  mailbox: {
    also: "post letterbox inbox delivery",
    d: {
      box: "M8.5 6.75h5a3.25 3.25 0 0 1 3.25 3.25v3.5H3.25V10a3.25 3.25 0 0 1 6.5 0v3.5",
      post: "M10 13.5v4",
      flag: "M13.25 6.700V3h3",
    },
    move: { flag: { use: "swing", turn: 45, origin: "13.25px 6.75px" } },
  },
  poll: {
    also: "survey vote results question chat",
    d: {
      bubble: "M17 7.5V12a2.5 2.5 0 0 1-2.5 2.5H8L4 17.5v-3.2A2.5 2.5 0 0 1 3 12.300V6a2.500 2.500 0 0 1 2.500-2.500h8",
      one: "M7 11.5V9.5",
      two: "M10 11.5v-5",
      three: "M13 11.5v-3",
    },
    move: {
      one: { use: "grow-poll", origin: "10px 11.5px" },
      two: { use: "grow-poll", origin: "10px 11.5px", delay: 100 },
      three: { use: "grow-poll", origin: "10px 11.5px", delay: 200 },
    },
  },
  reaction: {
    also: "like love emoji response message",
    d: {
      bubble: "M17 7.5V12a3 3 0 0 1-3 3H8l-4.500 2.500V6a3 3 0 0 1 3-3h7",
      heart: "M10 12L7.400 9.500a1.750 1.750 0 0 1 2.600-2.300 1.750 1.750 0 0 1 2.600 2.300z",
    },
    move: { heart: { use: "thump", origin: "10px 9.5px" } },
  },
  "walkie-talkie": {
    also: "two way radio push to talk handset",
    d: {
      body: "M11 7h-4.500a2 2 0 0 0-2 2v6.500a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9",
      aerial: "M6.500 7V2.500",
      screen: "M7.750 10.500h1.500",
      waves: "M15.500 4.500a5 5 0 0 1 0 6",
    },
    move: { body: { use: "draw" }, waves: { use: "send", origin: "17px 7.500px" } },
  },
  "speech-to-text": {
    also: "transcribe dictation voice transcript captions",
    d: {
      wave: "M3 8.500v3M6 5.500v9M9 8.500v3",
      one: "M12.500 6.500h4.500",
      two: "M12.500 10H16",
      three: "M12.500 13.500h4.500",
    },
    move: { one: { use: "draw-late" }, two: { use: "draw-late", delay: 130 }, three: { use: "draw-late", delay: 250 } },
  },
  vibrate: {
    also: "silent mode buzz ringer phone haptic alert",
    d: {
      phone: "M13.500 6.500v8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H11",
      bar: "M9.250 13.500h1.500",
      left: "M3.500 7.500v5",
      right: "M16.500 7.500v5",
    },
    move: {
      phone: { use: "shake" },
      bar: { use: "shake" },
      left: { use: "nudge", x: -0.75 },
      right: { use: "nudge", x: 0.75 },
    },
  },
};
