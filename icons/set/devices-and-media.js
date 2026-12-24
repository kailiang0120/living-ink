// Devices and media. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Devices and media";
export default {
  laptop: {
    also: "computer",
    d: { screen: "M15.8 5.55q.2.45.2.95V13H4V6.5A2.5 2.5 0 0 1 6.5 4h6.25", base: "M2.5 16h15" },
    move: { screen: { use: "blink", origin: "10px 14px" } },
  },
  mobile: {
    also: "phone",
    d: "M14.4 5.25q.1.25.1.75v9a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 15V5A2.5 2.5 0 0 1 8 2.5h3.4M9.25 14.75h1.5",
    move: { all: { use: "shake" } },
  },
  database: {
    also: "data storage",
    d: { drum: "M4 5.5a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0v9a6 2.5 0 0 0 12 0V9.25", ring: "M4 10a6 2.5 0 0 0 12 0" },
    move: { ring: { use: "draw" } },
  },
  server: {
    also: "rack host hosting backend data centre",
    d: {
      racks: "M17 5.5V7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 7V4.5A1.5 1.5 0 0 1 4.5 3h9M4.5 11.5h11A1.5 1.5 0 0 1 17 13v2.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5V13a1.5 1.5 0 0 1 1.5-1.5z",
      one: "M6.5 5.75v.01",
      two: "M6.5 14.25v.01",
    },
    move: { racks: { use: "draw" }, one: { use: "light", delay: 100 }, two: { use: "light", delay: 250 } },
  },
  cloud: {
    d: "M14.6 8.55A3.5 3.5 0 0 1 14 15.5H6a3.5 3.5 0 0 1-.66-6.94A4.7 4.7 0 0 1 12.7 5.35",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  code: {
    also: "developer",
    d: { left: "M6.5 5.5L2.5 10l4 4.5", right: "M13.5 5.5l4 4.5-4 4.5", slash: "M11.5 4l-3 12" },
    move: { left: { use: "nudge", x: -1.25 }, right: { use: "nudge", x: 1.25 }, slash: { use: "draw" } },
  },
  camera: {
    also: "photo",
    d: {
      body: "M17.3 7.4a3 3 0 0 1 .2 1.1V13a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8.5a3 3 0 0 1 3-3h.4a1.5 1.5 0 0 0 1.25-.67l.55-.83a1.5 1.5 0 0 1 1.25-.67h3.1a1.5 1.5 0 0 1 1.25.67l.9 1.36",
      lens: "M7.25 10.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0",
    },
    move: { lens: { use: "scale", scale: 0.35, origin: "10px 10.5px" } },
  },
  video: {
    d: {
      body: "M12.75 8.5V12a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4.25",
      lens: "M12.75 11.25l4.75 2.5v-7.5l-4.75 2.5",
    },
    move: { lens: { use: "nudge", x: 1.25 } },
  },
  microphone: {
    also: "voice record",
    d: {
      head: "M12.5 5.75V9a2.5 2.5 0 0 1-5 0V5.25a2.5 2.5 0 0 1 4-2",
      cup: "M4.25 9a5.75 5.75 0 0 0 11.5 0",
      stem: "M10 14.75v2.5",
    },
    move: { head: { use: "nudge", y: 1 } },
  },
  play: {
    d: "M12.9 7.75L16.5 10 6 16.5v-13l3.9 2.4",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  pause: {
    d: { left: "M7 4v12", right: "M13 4v12" },
    move: { left: { use: "nudge", x: 1.5 }, right: { use: "nudge", x: -1.5 } },
  },
  desktop: {
    also: "computer screen monitor",
    d: {
      screen: "M16.2 4.2q.8.7.8 1.8v5.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 11.5V6a2.5 2.5 0 0 1 2.5-2.5h7.25",
      stand: "M10 14v3M7 17h6",
    },
    move: { screen: { use: "draw" } },
  },
  volume: {
    also: "sound speaker",
    d: {
      speaker: "M10.5 6.7V4L6.25 7.25H4.5A1.5 1.5 0 0 0 3 8.75v2.5a1.5 1.5 0 0 0 1.5 1.5h1.75L10.5 16V9.8",
      near: "M13.25 7.75a3.4 3.4 0 0 1 0 4.5",
      far: "M15.5 5.5a6.5 6.5 0 0 1 0 9",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  "volume-off": {
    also: "mute silent",
    d: {
      speaker: "M10.5 6.7V4L6.25 7.25H4.5A1.5 1.5 0 0 0 3 8.75v2.5a1.5 1.5 0 0 0 1.5 1.5h1.75L10.5 16V9.8",
      cross: "M13.25 8l4 4M17.25 8l-4 4",
    },
    move: { cross: { use: "turn", turn: 90, origin: "15.25px 10px" } },
  },
  voice: {
    also: "talk speak wave sound ai",
    d: "M2.5 10.75c1.3 0 1.5-3.25 2.75-3.25S6.6 13 7.9 13s1.3-9.5 2.6-9.5 1.3 13 2.6 13 1.2-7.75 2.4-7.75c.9 0 .9 2 2 2",
    move: { all: { use: "draw" } },
  },
  "microphone-off": {
    also: "mute",
    d: {
      head: "M7.5 9V5.25a2.5 2.5 0 0 1 4-2M12.5 6.25V7.29M7.5 9A2.5 2.5 0 0 0 8.87 11.23",
      cup: "M4.25 9A5.75 5.75 0 0 0 6.63 13.66M15.75 9a5.75 5.75 0 0 1-5.75 5.75",
      stem: "M10 14.75v2.5",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  previous: {
    d: { arrow: "M10.4 7.45L7 10l8 6V4l-2.6 1.95", line: "M4 4v12" },
    move: { arrow: { use: "nudge", x: -1.25 } },
  },
  next: {
    d: { arrow: "M9.6 7.45L13 10l-8 6V4l2.6 1.95", line: "M16 4v12" },
    move: { arrow: { use: "nudge", x: 1.25 } },
  },
  stop: {
    d: "M15.6 5.2q.4.6.4 1.3v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 13.5v-7A2.5 2.5 0 0 1 6.5 4H12",
    move: { all: { use: "scale", scale: 0.86 } },
  },
  music: {
    d: "M7.5 14.75a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 1 1 4.5 0V5.25L16.5 3.5v9.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 1 1 4.5 0",
    move: { all: { use: "swing", turn: -10 } },
  },
  film: {
    also: "movie video",
    d: {
      board: "M3.5 10.25H17v5.25a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z",
      arm: "M3.5 10L2.54 6.64 15.51 2.91 16.48 6.28zM11.43 4.09L10.23 8.07",
    },
    offset: [0.25, 0],
    move: { arm: { use: "clap-film", origin: "3.5px 10px" } },
  },
  wifi: {
    also: "internet network",
    d: {
      dot: "M9.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      near: "M6.3 11.3a5.4 5.4 0 0 1 7.4 0",
      far: "M2.9 7.6a10.4 10.4 0 0 1 14.2 0",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  battery: {
    d: {
      body: "M14.6 7q.4.6.4 1.5v3a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 3 11.5v-3A2.5 2.5 0 0 1 5.5 6h5.75M17.25 9v2",
      one: "M6 9v2",
      two: "M9 9v2",
      three: "M12 9v2",
    },
    move: {
      body: { use: "draw" },
      one: { use: "light", delay: 180 },
      two: { use: "light", delay: 260 },
      three: { use: "light", delay: 340 },
    },
  },
  "qr-code": {
    d: {
      corners: "M3.5 3.5H8V8H3.5zM12 3.5h4.5V8H12zM3.5 12H8v4.5H3.5z",
      low: "M12 12v.01M16.5 12v.01M14.25 14.25v.01",
      high: "M12 16.5v.01M16.5 16.5v.01",
    },
    move: { corners: { use: "draw" }, low: { use: "light", delay: 150 }, high: { use: "light", delay: 300 } },
  },
  keyboard: {
    also: "typing shortcuts keys",
    d: {
      body: "M17.500 8v5a2.500 2.500 0 0 1-2.500 2.500H5A2.500 2.500 0 0 1 2.500 13V7A2.500 2.500 0 0 1 5 4.500h9",
      high: "M6 8.500v.010M10 8.500v.010M14 8.500v.010",
      low: "M7 12h6",
    },
    move: { body: { use: "draw" }, high: { use: "light", delay: 330 }, low: { use: "light", delay: 180 } },
  },
  "wifi-off": {
    also: "offline no internet network",
    d: {
      dot: "M9.4 15.25a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
      near: "M6.3 11.3a5.4 5.4 0 0 1 7.4 0",
      far: "M2.9 7.6a10.4 10.4 0 0 1 14.2 0",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  rewind: {
    also: "back faster",
    d: { one: "M9 6.75V5L3 10l6 5V9.5", two: "M16.5 6.75V5l-6 5 6 5V9.5" },
    move: { one: { use: "nudge", x: -1.75 }, two: { use: "nudge", x: -1.75 } },
  },
  "fast-forward": {
    also: "skip faster",
    d: { one: "M11 6.75V5l6 5-6 5V9.5", two: "M3.5 6.75V5l6 5-6 5V9.5" },
    move: { one: { use: "nudge", x: 1.75 }, two: { use: "nudge", x: 1.75 } },
  },
  shuffle: {
    also: "random mix",
    d: {
      one: "M2.75 5.5H5.5l7 9H17M14.5 12l2.5 2.5-2.5 2.5",
      two: "M2.75 14.5H5.5l1.2-1.5M11.3 7l1.2-1.5H17M14.5 3L17 5.5 14.5 8",
    },
    move: { one: { use: "draw" }, two: { use: "draw" } },
  },
  captions: {
    also: "subtitles cc",
    d: {
      box: "M12 4h2.5a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h3",
      one: "M8.75 8.3a2 2 0 1 0 0 3.4",
      two: "M14.5 8.3a2 2 0 1 0 0 3.4",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 120 } },
  },
  cctv: {
    also: "security camera surveillance",
    d: {
      camera: "M9.5 4.95L4.4 3.6 3.1 7.9l10.9 3 1.25-4.4-2.4-.65M15.1 7.5l2.4.65-.65 2.4-2.35-.65",
      arm: "M7 9.25v2.5a2 2 0 0 1-2 2H3M3 11v5.5",
    },
    move: { camera: { use: "swing", turn: 12, origin: "7px 6.5px" } },
  },
  tablet: {
    also: "ipad screen device",
    d: {
      frame: "M16 7v7.75A2.25 2.25 0 0 1 13.75 17h-7.5A2.25 2.25 0 0 1 4 14.75v-9.5A2.25 2.25 0 0 1 6.25 3H12.5",
      home: "M9 14.25h2",
    },
    move: { frame: { use: "swing", turn: 90 }, home: { use: "swing", turn: 90 } },
  },
  watch: {
    also: "wrist smartwatch time",
    d: {
      face: "M14.500 8.500V13a1.500 1.500 0 0 1-1.500 1.500H7A1.500 1.500 0 0 1 5.500 13V7A1.500 1.500 0 0 1 7 5.500h5.500",
      strap: "M7.500 5.500V2.500h5v3M7.500 14.500v3h5v-3",
      hand: "M10 8.500V10h1.500",
    },
    move: { face: { use: "wobble" }, strap: { use: "wobble" }, hand: { use: "wobble" } },
  },
  tv: {
    also: "television screen show",
    d: {
      frame: "M17 9.5v4a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 13.5V8a2.5 2.5 0 0 1 2.5-2.5h9",
      antenna: "M6.75 2.5l3.25 3 3.25-3",
    },
    move: { frame: { use: "draw" }, antenna: { use: "shake" } },
  },
  mouse: {
    also: "scroll click computer",
    d: { body: "M15 8v4.5a5 5 0 0 1-10 0v-5a5 5 0 0 1 8.5-3.55", wheel: "M10 6v2.5" },
    move: { body: { use: "roll" }, wheel: { use: "roll" } },
  },
  headphones: {
    also: "listen music audio",
    d: {
      band: "M3.5 12.25V10a6.5 6.5 0 0 1 13 0v2.25",
      cups: "M3.5 12.25h1.25a1.5 1.5 0 0 1 1.5 1.5v1.75a1.5 1.5 0 0 1-1.5 1.5 1.25 1.25 0 0 1-1.25-1.25zM16.5 12.25h-1.25a1.5 1.5 0 0 0-1.5 1.5v1.75a1.5 1.5 0 0 0 1.5 1.5 1.25 1.25 0 0 0 1.25-1.25z",
    },
    move: { cups: { use: "nudge", y: -1.25 } },
  },
  speaker: {
    also: "sound audio loud",
    d: {
      box: "M15.500 7v8.250a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V4.750a2 2 0 0 1 2-2H12",
      cone: "M7.500 12a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0",
      small: "M10 6v.010",
    },
    move: { box: { use: "draw" }, cone: { use: "beat", origin: "10px 12px" } },
  },
  gamepad: {
    also: "game controller play console",
    d: {
      body: "M13.5 5.75h-7A4 4 0 0 0 2.6 8.9l-.35 3.85a2 2 0 0 0 3.5 1.5L7 13h6l1.25 1.25a2 2 0 0 0 3.5-1.5L17.4 8.9a4 4 0 0 0-1.15-2.35",
      pad: "M7.25 7.75v3M5.75 9.25h3",
      keys: "M12.5 10.25v.01M14.25 8.25v.01",
    },
    move: { body: { use: "shake" }, pad: { use: "shake" }, keys: { use: "shake" } },
  },
  router: {
    also: "internet modem network",
    d: {
      box: "M5.5 11h9a2.5 2.5 0 0 1 0 5h-9a2.5 2.5 0 0 1 0-5zM14 11V7",
      lights: "M6 13.5v.01M8.5 13.5v.01",
      waves: "M11.75 4.75a3.2 3.2 0 0 1 4.5 0",
    },
    move: { box: { use: "draw" }, lights: { use: "light", delay: 330 }, waves: { use: "light", delay: 180 } },
  },
  usb: {
    also: "cable connect plug port",
    d: "M5.750 8.500v-6h8.500v6M4.500 8.500h11V12a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 12zM8.500 5.500v.010M11.500 5.500v.010M10 13.500v1.750a2.250 2.250 0 0 0 2.250 2.250h2",
    move: { all: { use: "nudge", y: -1.5 } },
  },
  bluetooth: {
    also: "wireless connect",
    d: "M5.5 6.25L14 13.75 10 17V3l4 3.25-8.5 7.5",
    move: { all: { use: "draw" } },
  },
  "hard-drive": {
    also: "disk storage ssd",
    d: {
      box: "M4.5 4h11l2 7v2.5A2.5 2.5 0 0 1 15 16H5a2.5 2.5 0 0 1-2.5-2.5V11zM2.5 11h15",
      lights: "M14 13.5v.01M11.5 13.5v.01",
    },
    move: { box: { use: "draw" }, lights: { use: "light", delay: 200 } },
  },
  remote: {
    also: "control tv",
    d: {
      body: "M13 7v8a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 7 15V5a2.5 2.5 0 0 1 2.5-2.5h1",
      keys: "M10 6v.01M10 9v.01M10 11.5v.01",
    },
    move: {
      body: { use: "swing", turn: -16, origin: "10px 17.5px" },
      keys: { use: "swing", turn: -16, origin: "10px 17.5px" },
    },
  },
  "battery-low": {
    also: "empty charge power",
    d: {
      body: "M14.6 7q.4.6.4 1.5v3a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 3 11.5v-3A2.5 2.5 0 0 1 5.5 6h5.75M17.25 9v2",
      one: "M6 9v2",
    },
    move: { body: { use: "shake" }, one: { use: "shake" } },
  },
  "battery-charging": {
    also: "charge power electric",
    d: {
      body: "M14.6 7q.4.6.4 1.5v3a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 3 11.5v-3A2.5 2.5 0 0 1 5.5 6h5.75M17.25 9v2",
      bolt: "M9.75 7.75l-2 2.5h3l-2 2.5",
    },
    move: { body: { use: "draw" }, bolt: { use: "light", delay: 180 } },
  },
  signal: {
    also: "reception mobile network bars",
    d: { one: "M4 16v-2.25", two: "M8 16v-5.25", three: "M12 16V7.5", four: "M16 16V4" },
    move: {
      one: { use: "draw" },
      two: { use: "draw", delay: 60 },
      three: { use: "draw", delay: 120 },
      four: { use: "draw", delay: 180 },
    },
  },
  cast: {
    also: "stream screen share airplay",
    d: {
      screen: "M3 7v-.5A2.5 2.5 0 0 1 5.5 4h9A2.5 2.5 0 0 1 17 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12",
      dot: "M3 16v.01",
      near: "M3 13a3 3 0 0 1 3 3",
      far: "M3 10a6 6 0 0 1 6 6",
    },
    move: { near: { use: "light" }, far: { use: "light", delay: 150 } },
  },
  "video-off": {
    also: "camera disabled meeting",
    d: {
      body: "M12.75 8.5V12a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4.25M12.75 11.25l4.75 2.5v-7.5l-4.75 2.5",
      slash: "M3.5 17L14.5 3",
    },
    move: { slash: { use: "draw" } },
  },
  fridge: {
    also: "kitchen cold food",
    d: {
      body: "M15.25 7v8.25a2 2 0 0 1-2 2h-6.5a2 2 0 0 1-2-2V4.75a2 2 0 0 1 2-2H12M4.750 9h10.500",
      handles: "M8 5.750v.250M8 12.250v2",
    },
    move: { body: { use: "draw" }, handles: { use: "nudge", x: 1.5 } },
  },
  "washing-machine": {
    also: "laundry clothes",
    d: {
      box: "M16.5 6.5v8.5a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 15V5A2.5 2.5 0 0 1 6 2.5h7",
      panel: "M3.5 6.5h13",
      drum: "M7.5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",
    },
    move: { box: { use: "shake" }, panel: { use: "shake" }, drum: { use: "shake" } },
  },
  record: {
    also: "recording capture live",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", dot: "M7 10a3 3 0 1 0 6 0 3 3 0 1 0 -6 0" },
    move: { dot: { use: "scale", scale: 0.6 } },
  },
  playlist: {
    also: "queue songs music",
    d: { lines: "M3 5h14M3 9.5h7.5M3 14h5", play: "M12.5 11v5.75l4.75-2.9z" },
    offset: [0, 0.9],
    move: { lines: { use: "draw" }, play: { use: "nudge", x: 1 } },
  },
  equaliser: {
    also: "equalizer sound levels audio",
    d: { one: "M5 13.5v-7", two: "M10 16V4", three: "M15 12.5v-5" },
    move: {
      one: { use: "scale", scale: "1, 1.5" },
      two: { use: "scale", scale: "1, 0.5" },
      three: { use: "scale", scale: "1, 1.8" },
    },
  },
  "repeat-one": {
    also: "loop again song",
    d: {
      one: "M4 9.5V8a2.5 2.5 0 0 1 2.5-2.5h10M13.75 2.75L16.5 5.5l-2.75 2.75",
      two: "M16 10.5V12a2.5 2.5 0 0 1-2.5 2.5h-10M6.25 17.25L3.5 14.5l2.75-2.75",
      digit: "M9.25 8.9l1-.75V12",
    },
    move: { one: { use: "nudge", x: 1.5 }, two: { use: "nudge", x: -1.5 } },
  },
  eject: {
    also: "remove disc",
    d: { arrow: "M10 4l6 7.5H4z", line: "M4 15.5h12" },
    move: { arrow: { use: "nudge", y: -1.5 } },
  },
  disc: {
    also: "vinyl album cd record",
    d: {
      ring: "M16.4 6.3A7.4 7.4 0 1 1 13.7 3.6",
      hole: "M10 10v.01",
      shine: "M5.75 10A4.25 4.25 0 0 1 10 5.75M14.25 10A4.25 4.25 0 0 1 10 14.25",
    },
    move: { ring: { use: "turn", turn: 360 }, shine: { use: "turn", turn: 360 } },
  },
  contrast: {
    also: "brightness display theme",
    d: { ring: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0 -14 0", half: "M10 3v14M10 6.5h5.75M10 10h6.75M10 13.5h5.75" },
    move: { half: { use: "mirror" } },
  },
  piano: {
    also: "keys music instrument",
    d: {
      case: "M4 13V3h3c2.75 0 3.75 1.5 3.75 3.75S12 9.5 13.5 9.75 16 11 16 13v4H4v-4h12",
      one: "M8 13v4",
      two: "M12 13v4",
    },
    move: { case: { use: "draw" }, one: { use: "light", delay: 150 }, two: { use: "light", delay: 300 } },
  },
  webcam: {
    also: "camera video call stream meeting",
    d: {
      head: "M15.2 6.75a5.5 5.5 0 1 1-2.45-3",
      lens: "M8 8.5a2 2 0 1 0 4 0 2 2 0 1 0 -4 0",
      stand: "M10 14v3M6 17h8",
    },
    move: { lens: { use: "scale", scale: 0.4, origin: "10px 8.5px" } },
  },
  "sim-card": {
    also: "mobile phone network carrier esim",
    d: {
      card: "M11.5 2.75H6A1.75 1.75 0 0 0 4.25 4.5v11A1.75 1.75 0 0 0 6 17.25h8a1.75 1.75 0 0 0 1.75-1.75V7z",
      chip: "M8.25 9h3.5a1 1 0 0 1 1 1v3.25a1 1 0 0 1-1 1h-3.5a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z",
    },
    move: { chip: { use: "draw" } },
  },
  "satellite-dish": {
    also: "antenna signal receiver space broadcast reception",
    d: { dish: "M4.75 6.25a6.36 6.36 0 0 0 9 9z", feed: "M9.25 10.75l3-3", wave: "M12.25 2.75a5 5 0 0 1 5 5" },
    move: { wave: { use: "nudge", x: -0.75, y: 0.75 } },
  },
  metronome: {
    also: "tempo beat rhythm practice music timing",
    d: { body: "M14.5 13l1 4h-11L7.25 3.5h4.25", arm: "M10 13.5L15.75 4.75M12.1 7.6l2.5 1.65" },
    move: { arm: { use: "tick", origin: "10px 13.5px" } },
  },
  cassette: {
    also: "tape audio retro recording mixtape",
    d: {
      shell: "M17.5 5.5v9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H14",
      left: "M6.1 9a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0",
      right: "M12.1 9a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0",
      tape: "M7.9 9h4.2",
      head: "M5.5 16.5l1.25-3h6.5l1.25 3",
    },
    move: { left: { use: "draw" }, tape: { use: "draw-late", delay: 100 }, right: { use: "draw-late", delay: 150 } },
  },
  joystick: {
    also: "arcade game controller play stick",
    d: {
      base: "M5.5 12.5h9a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-.5a2 2 0 0 1 2-2z",
      stick: "M10 12.45V8.25",
      ball: "M7.25 5.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0 -5.5 0",
    },
    move: { stick: { use: "tilt", origin: "10px 12.5px" }, ball: { use: "tilt", origin: "10px 12.5px" } },
  },
  gallery: {
    also: "photos album pictures collection images",
    d: {
      front: "M5 6h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
      hill: "M5.5 14l2.25-2.5 1.75 1.75 1-1 1.5 1.75",
      back: "M6.5 3h8A2.5 2.5 0 0 1 17 5.5v8",
    },
    move: { hill: { use: "draw" }, back: { use: "nudge", x: 0.6, y: -0.6 } },
  },
  "memory-card": {
    also: "sd storage flash camera",
    d: {
      card: "M11 3H6.500A1.500 1.500 0 0 0 5 4.500v11A1.500 1.500 0 0 0 6.500 17h7a1.500 1.500 0 0 0 1.500-1.500V10l-1-1.500V6.500",
      pins: "M8 6v2.500M11 6v2.500",
    },
    move: { card: { use: "settle", y: 1.25 }, pins: { use: "settle", y: 1.25 } },
  },
  "vr-headset": {
    also: "virtual reality goggles immersive mixed",
    d: {
      body: "M13 6H4.500a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2H7c1.200 0 1.500-2 3-2s1.800 2 3 2h2.500a2 2 0 0 0 2-2V9",
      lens: "M6.250 9.500v.01M13.750 9.500v.01",
    },
    move: { body: { use: "tilt" }, lens: { use: "tilt" } },
  },
  drone: {
    also: "quadcopter fly aerial uav camera",
    d: {
      left: "M2.500 5h5",
      right: "M12.500 5h5",
      arms: "M5 5v4.500h10V5",
      pod: "M7.500 9.500v1a2.500 2.500 0 0 0 5 0v-1",
    },
    offset: [0, -1],
    move: {
      left: { use: "mirror", origin: "5px 5px" },
      right: { use: "mirror", origin: "15px 5px" },
      pod: { use: "draw" },
    },
  },
  "robot-arm": {
    also: "industrial automation factory manufacturing",
    d: {
      base: "M3 17h8M7 17v-2.500",
      arm: "M7 14.500 4.500 8.500 9 3.500h5.500v3",
      claw: "M12 11V9a2.500 2.500 0 0 1 5 0v2",
    },
    move: {
      arm: { use: "swing", turn: 10, origin: "7px 14.5px" },
      claw: { use: "swing", turn: 10, origin: "7px 14.5px" },
    },
  },
  "smart-speaker": {
    also: "voice assistant home audio listen",
    d: {
      body: "M4 10c0-1.400 2.700-2.500 6-2.500s6 1.100 6 2.500v4c0 1.700-2.700 3-6 3s-6-1.300-6-3z",
      lip: "M4 10c0 1.400 2.700 2.500 6 2.500s6-1.100 6-2.500",
      waves: "M7.500 4.500q2.500-2 5 0",
    },
    move: {
      body: { use: "squeeze", origin: "10px 17px" },
      lip: { use: "squeeze", origin: "10px 17px" },
      waves: { use: "rise", rise: -1.5 },
    },
  },
  "printer-3d": {
    also: "maker additive fabrication print model",
    d: {
      frame: "M13 3H3.500v14h13V6.500",
      rail: "M3.500 6.500h13",
      nozzle: "M7.500 6.500V8l2.500 2.500L12.500 8V6.500",
      part: "M7.500 17v-3h5v3",
    },
    move: { nozzle: { use: "even", x: 1.25 } },
  },
  ethernet: {
    also: "network port lan cable rj45 wired socket",
    d: { port: "M13 4H3.500v9H7v3h6v-3h3.500V7.500", pins: "M7 4v3.500M10 4v3.500" },
    move: { port: { use: "nudge", y: -2 }, pins: { use: "nudge", y: -2 } },
  },
  "antenna-tower": {
    also: "mast radio cell signal transmitter 5g",
    d: {
      mast: "M6 17 10 7l4 10M7.150 14h5.700",
      tip: "M10 7v.01",
      left: "M6.500 10a4.500 4.500 0 0 1 0-6.500",
      right: "M13.500 10a4.500 4.500 0 0 0 0-6.500",
    },
    move: { left: { use: "beat", origin: "10px 7px" }, right: { use: "beat", origin: "10px 7px" } },
  },
  "power-bank": {
    also: "portable charger battery pack phone",
    d: {
      brick: "M7 6H4.500A1.500 1.500 0 0 0 3 7.500v8A1.500 1.500 0 0 0 4.500 17H9a1.500 1.500 0 0 0 1.500-1.500V9",
      bolt: "M7.500 9.500 6 12h1.500L6 14.500",
      cable: "M6.750 6v-.500a3 3 0 0 1 3-3h2.750a3 3 0 0 1 3 3V12",
      plug: "M13.500 12h4v2a2 2 0 0 1-4 0z",
    },
    offset: [0.25, -0.25],
    move: { cable: { use: "draw" }, plug: { use: "draw-late", delay: 250 } },
  },
  projector: {
    also: "beamer presentation cinema screen slides",
    d: {
      body: "M9.500 5H4a1.500 1.500 0 0 0-1.500 1.500v8A1.500 1.500 0 0 0 4 16h7a1.500 1.500 0 0 0 1.500-1.500V8",
      lens: "M5.250 10.500a2.250 2.250 0 1 0 4.500 0a2.250 2.250 0 1 0-4.500 0z",
      beam: "M15.250 8.500 17.500 6.500M15.250 12.500l2.250 2",
    },
    move: { beam: { use: "light" }, lens: { use: "beat", origin: "7.500px 10.500px" } },
  },
  cable: {
    also: "cord lead wire connector charging",
    d: {
      one: "M3 6h5M3.500 6V3M7.500 6V3",
      cord: "M5.500 6v7a2.250 2.250 0 0 0 4.500 0V7a2.250 2.250 0 0 1 4.500 0v7",
      two: "M12 14h5M12.500 14v3M16.500 14v3",
    },
    move: { cord: { use: "draw" }, two: { use: "draw-late", delay: 250 } },
  },
  "motion-sensor": {
    also: "detector pir presence alarm smart home",
    d: {
      mount: "M5 3h10",
      dome: "M6 3v1a4 4 0 0 0 8 0V3",
      inner: "M7 11.500q3 2 6 0",
      outer: "M4.500 14.500q5.500 4 11 0",
    },
    move: { inner: { use: "rise", rise: -2 }, outer: { use: "rise", rise: -2, delay: 120 } },
  },
  ram: {
    also: "memory module stick computer hardware dimm",
    d: {
      board: "M14 5H2.500v8h15V8.500",
      chips: "M6.500 8.500v1M10 8.500v1M13.500 8.500v1",
      pins: "M5 13v2.500M8 13v2.500M12 13v2.500M15 13v2.500",
    },
    move: { board: { use: "settle", y: 1.25 }, chips: { use: "settle", y: 1.25 }, pins: { use: "settle", y: 1.25 } },
  },
  "smart-bulb": {
    also: "light lamp home automation wireless",
    d: {
      glass: "M12.250 13.500v1h-4.500v-1a4 4 0 1 1 4.500 0z",
      base: "M8.500 17.500h3",
      wave: "M6.500 4q3.500-2.500 7 0",
    },
    move: { glass: { use: "draw" }, wave: { use: "rise", rise: 1 } },
  },
  "game-cartridge": {
    also: "video game retro console rom",
    d: { shell: "M13 3H5a1.500 1.500 0 0 0-1.500 1.500V14h2v3h9v-3h2V6.500", label: "M7 6.500h6V11H7z" },
    move: { shell: { use: "settle", y: 1.25 }, label: { use: "settle", y: 1.25 } },
  },
  "soldering-iron": {
    also: "solder repair electronics tool maker",
    d: {
      handle: "M17 6 14 3 9 8l3 3z",
      tip: "M10.500 9.500 5.500 14.500",
      smoke: "M4.500 10.500q-1.500-1.500 0-3t0-3",
      board: "M3 17.400h9",
    },
    move: {
      handle: { use: "nudge", x: -0.75, y: 0.75 },
      tip: { use: "nudge", x: -0.75, y: 0.75 },
      smoke: { use: "rise", rise: 2 },
    },
  },
  oscilloscope: {
    also: "signal wave measure electronics lab",
    d: {
      case: "M13.500 4H4a1.500 1.500 0 0 0-1.500 1.500v9A1.500 1.500 0 0 0 4 16h12a1.500 1.500 0 0 0 1.500-1.500V7.500",
      wave: "M5.500 10q1.500-4.500 3 0t3 0",
      knobs: "M14.500 8v.01M14.500 12v.01",
    },
    move: { case: { use: "draw" }, wave: { use: "draw-late", delay: 180 } },
  },
  "flatbed-scanner": {
    also: "scanning document copier digitise",
    d: {
      base: "M2.500 11h15v4.500a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z",
      lid: "M2.500 11V6L16.500 3.500",
      lamp: "M6 13.750h3",
    },
    move: { lid: { use: "swing", turn: 10, origin: "2.5px 11px" }, lamp: { use: "nudge", x: 5 } },
  },
  drum: {
    also: "music percussion beat snare band rhythm",
    d: {
      head: "M3.500 11c0-1.400 2.900-2.500 6.500-2.500s6.500 1.100 6.500 2.500-2.900 2.500-6.500 2.500-6.500-1.100-6.500-2.500",
      shell: "M3.500 11v4c0 1.400 2.900 2.500 6.500 2.500s6.500-1.100 6.500-2.500v-4",
      left: "M3.500 2.750L8 6",
      right: "M16.500 2.750L12 6",
    },
    move: {
      left: { use: "swing", turn: -22, origin: "3.500px 2.750px" },
      right: { use: "swing", turn: 22, origin: "16.500px 2.750px", delay: 150 },
    },
  },
  audiobook: {
    also: "listen narration story headphones book",
    d: {
      band: "M3.500 11V9.500a6.500 6.500 0 0 1 13 0V11",
      cups: "M3.500 11v4M16.500 11v4",
      book: "M10 11.500c-1-.800-2-1-3.250-1v5.500c1.250 0 2.250.200 3.250 1.200 1-1 2-1.200 3.250-1.200v-5.500c-1.250 0-2.250.200-3.250 1v5.700",
    },
    move: { book: { use: "thump", origin: "10px 13.500px" } },
  },
  guitar: {
    also: "music acoustic instrument strings band",
    d: {
      body: "M11.3 7.02C10.36 6.4 9.51 6.59 8.86 7.24C8.22 7.89 8.67 8.6 8.09 9.19C7.44 9.84 5.81 8.6 4.19 10.23C2.7 11.72 2.96 13.93 4.52 15.48C6.07 17.04 8.28 17.3 9.77 15.81C11.4 14.19 10.16 12.56 10.81 11.91C11.4 11.33 12.11 11.78 12.76 11.14C13.73 10.16 13.47 8.86 12.3 7.7",
      neck: "M12.3 7.7L16.2 3.8M15.09 2.7L17.3 4.91",
      hole: "M7.44 12.56L6.79 13.21",
    },
    move: {
      body: { use: "swing", turn: -9, origin: "8px 12px" },
      neck: { use: "swing", turn: -9, origin: "8px 12px" },
      hole: { use: "swing", turn: -9, origin: "8px 12px" },
    },
  },
  trumpet: {
    also: "music brass horn fanfare instrument jazz",
    d: {
      pipe: "M2.750 8H10c3 0 5-1 7-3.500v11c-2-3-3.500-4-6-4H7A1.750 1.750 0 0 1 7 8",
      valves: "M7.500 7.950V4.500M11 7.950V4.500",
      mouth: "M2.750 6.500v3",
    },
    move: {
      pipe: { use: "swing", turn: -10, origin: "2.750px 8px" },
      valves: { use: "swing", turn: -10, origin: "2.750px 8px" },
      mouth: { use: "swing", turn: -10, origin: "2.750px 8px" },
    },
  },
  "radio-set": {
    also: "transistor fm am broadcast station tuner music",
    d: {
      box: "M15 7H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4.500",
      aerial: "M6 7l8.500-4",
      speaker: "M6 12a2.250 2.250 0 1 0 4.500 0 2.250 2.250 0 1 0-4.500 0",
      knobs: "M13.750 10.500v.010M13.750 13.750v.010",
    },
    move: { box: { use: "draw" }, speaker: { use: "thump", origin: "8.250px 12px" } },
  },
  "tuning-fork": {
    also: "pitch music tone tune note orchestra",
    d: {
      fork: "M7.500 3v6.500a2.500 2.500 0 0 0 5 0V3",
      stem: "M10 12v5.500",
      left: "M4.500 4c-1 1.500-1 3.500 0 5",
      right: "M15.500 4c1 1.500 1 3.500 0 5",
    },
    move: {
      left: { use: "nudge", x: -1 },
      right: { use: "nudge", x: 1 },
      fork: { use: "pluck" },
      stem: { use: "pluck" },
    },
  },
};
