// Objects. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Objects";
export default {
  user: {
    also: "person profile account",
    d: { head: "M13.13 5.63A3.25 3.25 0 1 1 10.87 3.37", body: "M3.75 17a6.25 5 0 0 1 12.5 0" },
    move: { head: { use: "nudge", y: -1.25 } },
  },
  users: {
    also: "people team group members",
    d: {
      one: "M4.75 7a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0M2.5 16.5a5 4.5 0 0 1 10 0",
      two: "M13 4.5a2.75 2.75 0 0 1 0 5M15 12.4a5 4.5 0 0 1 2.5 4.1",
    },
    offset: [0, 0.4],
    move: { two: { use: "nudge", x: 1.5 } },
  },
  calendar: {
    also: "date day",
    d: {
      page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z",
      pegs: "M7 2.5v4M13 2.5v4",
      line: "M3 9.5h10.5",
    },
    move: { page: { use: "draw" }, pegs: { use: "nudge", y: -1.75 }, line: { use: "draw-late", delay: 180 } },
  },
  hourglass: {
    also: "wait",
    d: {
      glass: "M9.75 3H6.5a1 1 0 0 0-1 1v.6a3.5 3.5 0 0 0 1.1 2.55l6.8 5.7a3.5 3.5 0 0 1 1.1 2.55V16a1 1 0 0 1-1 1h-3.25M12 3h1.5a1 1 0 0 1 1 1v.6a3.5 3.5 0 0 1-1.1 2.55l-6.8 5.7a3.5 3.5 0 0 0-1.1 2.55V16a1 1 0 0 0 1 1H8",
      sand: "M8.5 14.25h3",
    },
    move: { glass: { use: "turn-over" }, sand: { use: "sand" } },
  },
  clock: {
    also: "time hour",
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", minute: "M10 6v4", hour: "M10 10l2.5 2" },
    move: { minute: { use: "turn", turn: 360 }, hour: { use: "swing", turn: 30 } },
  },
  bell: {
    also: "notification alert",
    d: {
      body: "M3.5 14h13M5 14V9a5 5 0 0 1 7.27-4.46M14.64 7.13A5 5 0 0 1 15 9v5",
      clapper: "M8.25 16.75a2 2 0 0 0 3.5 0",
    },
    offset: [0, 0.9],
    move: { body: { use: "ring", origin: "10px 3px" }, clapper: { use: "ring", origin: "10px -4px" } },
  },
  mail: {
    also: "email envelope letter",
    d: {
      box: "M14.5 4.5a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3H11",
      flap: "M5.5 8l4.5 3.25L14.5 8",
    },
    move: { box: { use: "draw" }, flap: { use: "draw-late", delay: 180 } },
  },
  file: {
    d: { page: "M16 11v3.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4l5 5", line: "M7.5 13.5h5" },
    move: { page: { use: "draw" }, line: { use: "draw" } },
  },
  folder: {
    d: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
    move: { all: { use: "draw" } },
  },
  image: {
    also: "photo picture",
    d: {
      frame: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      hill: "M3.2 14.5l3.6-3.6a1.5 1.5 0 0 1 2.1 0l5.9 5.9",
      sun: "M11.9 7.6a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0",
    },
    move: { hill: { use: "draw" }, sun: { use: "rise", rise: 2.4 } },
  },
  lock: {
    also: "secure private",
    d: {
      shackle: "M6.5 8.5v-2a3.5 3.5 0 0 1 7 0v2",
      body: "M6.5 8.5h7A2.5 2.5 0 0 1 16 11M16 14.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 14.5V11a2.5 2.5 0 0 1 2.5-2.5",
    },
    move: { shackle: { use: "nudge", y: -1.75 } },
  },
  "eye-off": {
    also: "hide hidden",
    d: {
      eye: "M12.7 5.4c-.8-.4-1.7-.65-2.7-.65C5.5 4.75 2.5 10 2.5 10s3 5.25 7.5 5.25S17.5 10 17.5 10s-.6-1.4-1.9-2.8",
      slash: "M4 16.5l12-13",
    },
    move: { slash: { use: "draw" } },
  },
  eye: {
    also: "view show see",
    d: "M12.7 5.4c-.8-.4-1.7-.65-2.7-.65C5.5 4.75 2.5 10 2.5 10s3 5.25 7.5 5.25S17.5 10 17.5 10s-.6-1.4-1.9-2.8M7.75 10a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0",
    move: { all: { use: "blink" } },
  },
  key: {
    also: "access",
    d: "M3 13.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M9 11L17 3M12 8l2.25 2.25M15 5l2 2",
    move: { all: { use: "swing", turn: 45 } },
  },
  shield: {
    also: "security safe protect",
    d: { body: "M16 6.4v3.1c0 3.8-2.5 6.5-6 8-3.5-1.5-6-4.2-6-8V5.1l6-2.4 3.3 1.3", check: "M7.25 10l2 2 3.5-4" },
    move: { body: { use: "draw" }, check: { use: "draw-late", delay: 180 } },
  },
  bulb: {
    also: "idea tip light",
    d: {
      glass: "M8 14.25v-.5c0-.9-.5-1.4-1-2a3.9 3.9 0 1 1 6 0c-.5.6-1 1.1-1 2v.5M8.5 17h3",
      one: "M4.25 9.25H2.75",
      two: "M5.9 5.15L4.85 4.1",
      three: "M10 3.5V2",
      four: "M14.1 5.15l1.05-1.05",
      five: "M15.75 9.25h1.5",
    },
    move: {
      glass: { use: "light" },
      one: { use: "draw" },
      two: { use: "draw" },
      three: { use: "draw" },
      four: { use: "draw" },
      five: { use: "draw" },
    },
  },
  bolt: {
    also: "fast lightning energy",
    d: "M10 8.5h5.5l-6.5 9 1-6H4.5L11 2.5l-.4 2.5",
    move: { all: { use: "draw" } },
  },
  target: {
    also: "goal aim",
    d: {
      ring: "M16.58 7.61A7 7 0 1 1 12.39 3.42",
      inner: "M6.5 10a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0",
      eye: "M10 10v.01",
    },
    move: { inner: { use: "scale", scale: 0.72 } },
  },
  wrench: {
    also: "tool repair fix",
    d: "M15.1 3.3L12.6 5.8v1.6h1.6l2.5-2.5a4.4 4.4 0 0 1-5.6 5.7l-5.2 5.2a1.9 1.9 0 0 1-2.7-2.7l5.2-5.2a4.4 4.4 0 0 1 3.4-5.6",
    move: { all: { use: "swing", turn: -28, origin: "13px 7px" } },
  },
  box: {
    also: "package parcel",
    d: {
      body: "M16.5 6.35v7.3L10 17.25l-6.5-3.6v-7.3L10 2.75l3.4 1.9",
      seam: "M3.5 6.35L10 10l6.5-3.65",
      edge: "M10 10v7.25",
    },
    move: { seam: { use: "draw" }, edge: { use: "draw-late", delay: 200 } },
  },
  gift: {
    also: "present reward",
    d: {
      lid: "M3 7.5h14M10 7.5C7 7.5 5 6.5 5.25 4.75 5.75 2.25 9 3 10 7.5c1-4.5 4.25-5.25 4.75-2.75C15 6.5 13 7.5 10 7.5",
      box: "M4.5 7.5v8A1.5 1.5 0 0 0 6 17h8a1.5 1.5 0 0 0 1.5-1.5v-8M10 7.5V17",
    },
    move: { lid: { use: "nudge", y: -1.25 } },
  },
  cart: {
    also: "shopping basket",
    d: "M2.5 3.5h1.3a1.5 1.5 0 0 1 1.47 1.2L6.6 11.6a1.5 1.5 0 0 0 1.47 1.2h6.2a1.5 1.5 0 0 0 1.45-1.1L17 6.75H5.7M7.4 16.1a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M13.4 16.1a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  truck: {
    also: "delivery shipping",
    d: "M5 14.5H4A1.5 1.5 0 0 1 2.5 13V6.5A1.5 1.5 0 0 1 4 5h6.5a1 1 0 0 1 1 1v8.5H9M11.5 8h2.6a1.5 1.5 0 0 1 1.3.75l1.9 3.1a1.5 1.5 0 0 1 .2.75v.4a1.5 1.5 0 0 1-1.5 1.5M5.25 14.75a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M12.25 14.75a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  door: {
    d: { frame: "M3 17h14M5 17V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12", leaf: "M15 17V5M12 10.5v.01" },
    move: { frame: { use: "draw" }, leaf: { use: "fold", origin: "5px 10px" } },
  },
  hammer: {
    also: "tool build",
    d: "M9.25 3.5H3.75v4h8.5c1.5-.6 2.75-.5 4.25.35-.5-2.75-2.1-4.35-4.5-4.35M7 7.5v7.75a1.5 1.5 0 0 0 3 0V7.5",
    move: { all: { use: "swing", turn: -18, origin: "8.5px 16.75px" } },
  },
  nib: {
    also: "pen ink fountain write author",
    d: {
      pen: "M12.7 6.2C11.9 5 10.9 3.75 10 2.75 8 4.95 6 7.35 6 10l1.75 4h4.5L14 10",
      slit: "M10 5.25V9",
      hole: "M9 10a1 1 0 1 0 2 0 1 1 0 1 0 -2 0",
      foot: "M7.5 17h5",
    },
    move: {
      pen: { use: "nudge", y: 1.25 },
      slit: { use: "nudge", y: 1.25 },
      hole: { use: "nudge", y: 1.25 },
      foot: { use: "draw" },
    },
  },
  lamp: {
    also: "light desk",
    d: { shade: "M7 3h6l2.5 6h-11z", pole: "M10 9v8M6.5 17h7" },
    move: { shade: { use: "swing", turn: 8, origin: "10px 9px" } },
  },
  magnet: {
    also: "attract snap pull",
    d: { body: "M16 4.500v6a6 6 0 0 1-12 0V3h4v7.500a2 2 0 0 0 4 0V3h2.500", poles: "M4 7h4M12 7h4" },
    offset: [0, -0.25],
    move: { body: { use: "shake" }, poles: { use: "shake" } },
  },
  bucket: {
    also: "pail fill clean",
    d: {
      body: "M4 7h12l-1.3 7.8A2.5 2.5 0 0 1 12.2 17H7.8a2.5 2.5 0 0 1-2.5-2.2z",
      handle: "M4.75 7a5.25 4 0 0 1 10.5 0",
    },
    move: { body: { use: "draw" }, handle: { use: "lean", skew: 22, origin: "10px 7px" } },
  },
  "paint-roller": {
    also: "decorate wall theme",
    d: {
      roller: "M13 4.75V6.5A1.5 1.5 0 0 1 11.5 8h-7A1.5 1.5 0 0 1 3 6.5v-2A1.5 1.5 0 0 1 4.5 3h5",
      arm: "M13 5.5h3.5V11H10v6",
    },
    offset: [-0.25, 0],
    move: { roller: { use: "nudge", y: 1 }, arm: { use: "nudge", y: 1 } },
  },
  screwdriver: {
    also: "tool repair fix",
    d: "M3.25 16.75l5.5-5.5M7.5 10l5.9-6.1a1.9 1.9 0 0 1 2.7 2.7L10 12.5z",
    move: { all: { use: "swing", turn: 12 } },
  },
  shirt: {
    also: "clothes wear fashion tee",
    d: "M7 3.25L2.75 5.5l1.5 3.75L6 8.5V15a1.75 1.75 0 0 0 1.75 1.75h4.5A1.75 1.75 0 0 0 14 15V8.5l1.75.75 1.5-3.75L13 3.25a3 3 0 0 1-6 0z",
    move: { all: { use: "swing", turn: 7, origin: "10px 3px" } },
  },
  hanger: {
    also: "clothes wardrobe laundry",
    d: "M10 8.25L3 13.5a1 1 0 0 0 .6 1.75h12.8a1 1 0 0 0 .6-1.75zM10 8.25V7.5c1.2-.3 2-1 2-2a2 2 0 0 0-4 0",
    move: { all: { use: "ring", origin: "10px 4px" } },
  },
  backpack: {
    also: "school travel bag",
    d: {
      body: "M15.500 10.500v5a1.750 1.750 0 0 1-1.750 1.750h-7.500a1.750 1.750 0 0 1-1.750-1.750V12a5.500 5.500 0 0 1 9-4.250",
      handle: "M7.500 7V5a2.500 2.500 0 0 1 5 0v2",
      pocket: "M7.5 17.2v-4.7h5v4.7",
    },
    move: {
      body: { use: "swing", turn: 9, origin: "10px 3px" },
      handle: { use: "swing", turn: 9, origin: "10px 3px" },
      pocket: { use: "swing", turn: 9, origin: "10px 3px" },
    },
  },
  glasses: {
    also: "spectacles read view",
    d: "M2.75 11.75a3 3 0 1 0 6 0 3 3 0 1 0-6 0M11.25 11.75a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8.75 11.5q1.25-1.25 2.5 0M2.75 11.75V7.5a2 2 0 0 1 2-2M17.25 11.75V7.5a2 2 0 0 0-2-2",
    offset: [0, 0.1],
    move: { all: { use: "nudge", y: 2 } },
  },
  lifebuoy: {
    also: "help support rescue",
    d: {
      ring: "M2.750 10a7.250 7.250 0 1 0 14.500 0 7.250 7.250 0 1 0-14.500 0",
      hole: "M6.750 10a3.250 3.250 0 1 0 6.500 0 3.250 3.250 0 1 0-6.500 0",
      ropes: "M12.3 12.3L15.13 15.13M7.7 12.3L4.87 15.13M7.7 7.7L4.87 4.87M12.3 7.7L15.13 4.87",
    },
    move: { ring: { use: "turn", turn: 90 }, ropes: { use: "turn", turn: 90 } },
  },
  extinguisher: {
    also: "fire safety",
    d: {
      can: "M14 11v5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-5a3.5 3.5 0 0 1 5.6-2.8",
      band: "M7 12.5h7",
      top: "M14.5 4h-4M10.5 4.3v3.2",
      hose: "M10.5 4C6.5 4 4 6.5 4 11.5",
    },
    offset: [-0.75, 0.5],
    move: { hose: { use: "swing", turn: 10, origin: "10.5px 4px" } },
  },
  cone: {
    also: "traffic road works careful",
    d: {
      cone: "M5 16.500L8.500 4.250a1.560 1.560 0 0 1 3 0L15 16.500",
      stripes: "M7.450 8h5.100M6.250 12.250h7.500",
      base: "M3 16.500h14",
    },
    move: {
      cone: { use: "swing", turn: 8, origin: "10px 16.5px" },
      stripes: { use: "swing", turn: 8, origin: "10px 16.5px" },
      base: { use: "swing", turn: 8, origin: "10px 16.5px" },
    },
  },
  "test-tube": {
    also: "science lab experiment sample chemistry biology",
    d: {
      tube: "M12.26 3.41L5.19 11.84A2.5 2.5 0 0 0 9.02 15.05L16.09 6.63M11.42 2.71L16.94 7.33",
      level: "M6.32 10.5h6.52",
      bubble: "M7.75 13v.01",
    },
    offset: [0.5, -0.7],
    move: {
      tube: { use: "swing", turn: -14, origin: "14px 5px" },
      level: { use: "swing", turn: -14, origin: "14px 5px" },
      bubble: { use: "swing", turn: -14, origin: "14px 5px" },
    },
  },
  sneaker: {
    also: "trainers shoe running footwear fashion sport",
    d: {
      upper: "M3 6.5c1.5 1 3.25.9 4.5-.25C9 9 11 10.25 13.75 11c2.25.6 3.25 1.6 3.25 2.75a1.25 1.25 0 0 1-1.25 1.25H4.25A1.25 1.25 0 0 1 3 13.75z",
      sole: "M3 12h7.5",
      lace: "M9.6 8.9L8 10.25",
    },
    offset: [0, 0.6],
    move: {
      upper: { use: "swing", turn: 13, origin: "16px 15px" },
      sole: { use: "swing", turn: 13, origin: "16px 15px" },
      lace: { use: "swing", turn: 13, origin: "16px 15px" },
    },
  },
  dress: {
    also: "clothes fashion gown skirt wear apparel boutique",
    d: {
      top: "M7 3v3c1.5 1.5 4.5 1.5 6 0V3M7 6l.75 4.5M13 6l-.75 4.5",
      skirt: "M7.75 10.5h4.5l3.25 6c-3 1-8 1-11 0z",
    },
    move: { skirt: { use: "sway", origin: "10px 10.5px" } },
  },
  lipstick: {
    also: "makeup cosmetics beauty lip salon",
    d: {
      bullet: "M7.75 9V5.75L12.25 3v6",
      collar: "M7 13V9h6v4",
      case: "M5.75 13h8.5v3a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1z",
    },
    move: { bullet: { use: "unroll", origin: "10px 9px" } },
  },
  boot: {
    also: "wellington shoe footwear rain hike",
    d: { boot: "M11.500 5V11l3.500 1.200c1.300.500 2 1.400 2 2.800v2H5V3h5M5 13.750h12M5 6h6.500" },
    offset: [1, 0],
    move: { boot: { use: "stomp", origin: "17px 17px" } },
  },
  sock: {
    also: "clothes foot laundry wear",
    d: { sock: "M14.500 5v6.200L9.200 16.300a3.300 3.300 0 0 1-4.600-4.700L8 8.300V3h4.500M8 6h6.500" },
    offset: [-0.65, 0],
    move: { sock: { use: "swing", turn: 16, origin: "11px 3px" } },
  },
  cap: {
    also: "hat baseball headwear merch team",
    d: { cap: "M3 13.500C3 8 5.500 6 8.500 6s5.500 2 5.500 6v1.500H3M14 13.500q2.200 0 3.500 1M8.500 6V5" },
    offset: [0.25, -0.25],
    move: { cap: { use: "doff", origin: "3.5px 13.5px" } },
  },
  "top-hat": {
    also: "magic formal gentleman show magician",
    d: { hat: "M14.200 5.800L13.700 15H6.300L5.700 4h6M6 11.500h8M3 13.500q.3 1.500 2 1.500h10q1.700 0 2-1.500" },
    offset: [0, -0.5],
    move: { hat: { use: "hat", origin: "10px 15px" } },
  },
  tie: {
    also: "necktie suit formal dress code business",
    d: { tie: "M12.300 4.500L11.750 6.500h-3.500L7.250 3H11M8.250 6.500L5.750 13.500 10 17.500l4.250-4-2.500-7" },
    move: { tie: { use: "swing", turn: 11, origin: "10px 3px" } },
  },
  ring: {
    also: "jewellery wedding engagement diamond gift",
    d: { band: "M8.250 7.750a4.750 4.750 0 1 0 3.500 0", gem: "M6.500 6L8.500 3.500h3l2 2.500L10 9z" },
    move: {
      band: { use: "swing", turn: 18, origin: "10px 16.8px" },
      gem: { use: "swing", turn: 18, origin: "10px 16.8px" },
    },
  },
  "sewing-button": {
    also: "clothes haberdashery tailor mend fasten",
    d: {
      rim: "M16.300 8.200A6.500 6.500 0 1 1 13 4.200",
      holes: "M8.250 8.250v.01M11.750 8.250v.01M8.250 11.750v.01M11.750 11.750v.01",
    },
    move: { rim: { use: "turn", turn: 360 }, holes: { use: "turn", turn: 90 } },
  },
  perfume: {
    also: "scent fragrance cologne beauty spray bottle",
    d: {
      bottle: "M11.500 9.500a2 2 0 0 1 1 1.700V15a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2H9",
      nozzle: "M8.500 9V4M6 4h5",
      spray: "M13.500 3.500v.01M16.500 2.750v.01M16 6v.01",
    },
    offset: [0, -0.1],
    move: {
      bottle: { use: "squeeze", origin: "8px 17px" },
      nozzle: { use: "nudge", y: 1.25 },
      spray: { use: "puff-perfume", origin: "11px 3.5px" },
    },
  },
  trousers: {
    also: "pants jeans clothes legs",
    d: { legs: "M15 7l1 10h-4.500L10 9l-1.500 8H4L5.500 3h8", belt: "M5.200 6h9" },
    move: { legs: { use: "stride", origin: "10px 3px" }, belt: { use: "stride", origin: "10px 3px" } },
  },
  bow: {
    also: "ribbon gift present tie wrap decoration",
    d: {
      loops: "M14.750 6.400C13 6.300 11.400 7.400 10 9.500 7 5 3 4.500 3 8.750S7 12.500 10 9.500c3 3 7 3 7-.750 0-.600-.100-1.100-.300-1.500",
      tails: "M7.500 16.500l2.500-7 2.500 7",
    },
    offset: [0, 0.75],
    move: { loops: { use: "tug", origin: "10px 9.5px" }, tails: { use: "swing", turn: 9, origin: "10px 9.5px" } },
  },
  "image-add": {
    also: "photo picture new upload insert",
    d: {
      frame: "M10 3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4",
      hill: "M3.2 14.5l3.6-3.6a1.5 1.5 0 0 1 2.1 0l5.9 5.9",
      plus: "M15 2.5v5M12.5 5h5",
    },
    move: { hill: { use: "draw" }, plus: { use: "turn", turn: 90, origin: "15px 5px" } },
  },
  "image-broken": {
    also: "photo picture failed missing did not load error",
    d: {
      left: "M8.5 3.5h-3A2.5 2.5 0 0 0 3 6v8a2.5 2.5 0 0 0 2.5 2.5h2.25L6.5 13l2.25-2.75L7 7z",
      right: "M12.25 3.5h2.25A2.5 2.5 0 0 1 17 6v8a2.5 2.5 0 0 1-2.5 2.5h-3L10.25 13l2.25-2.75L10.75 7z",
    },
    move: { left: { use: "swing", turn: -5, origin: "6px 16.5px" }, right: { use: "swing", turn: 6, origin: "14px 16.5px" } },
  },
};
