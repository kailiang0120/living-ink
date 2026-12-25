// Places and time. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Places and time";
export default {
  "map-pin": {
    also: "location place marker",
    d: "M15.4 6.5a5.75 5.75 0 0 1 .35 2c0 3.1-2.75 6-5.75 9-3-3-5.75-5.9-5.75-9a5.75 5.75 0 0 1 8.6-5M8 8.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    move: { all: { use: "press" } },
  },
  globe: {
    also: "world web internet",
    d: {
      ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94",
      equator: "M3 10h14",
      meridian: "M10 3a3 7 0 0 1 0 14 3 7 0 0 1 0-14",
    },
    move: { meridian: { use: "mirror" } },
  },
  history: {
    also: "past recent",
    d: { ring: "M3.5 10a6.5 6.5 0 1 0 2-4.7L3.5 7M3.5 3v4h4", hands: "M10 6.5V10l2.5 1.5" },
    move: { ring: { use: "swing", turn: -40 } },
  },
  "calendar-check": {
    d: {
      page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z",
      pegs: "M7 2.5v4M13 2.5v4",
      sign: "M7 11.25l2.25 2.25 4-4.5",
    },
    move: { page: { use: "draw" }, sign: { use: "draw-late", delay: 180 } },
  },
  timer: {
    d: { ring: "M15.2 8A6 6 0 1 1 13 5.8", crown: "M8 2.75h4M10 2.75V5", hand: "M10 11V8" },
    move: { ring: { use: "draw" }, hand: { use: "turn", turn: 360, origin: "10px 11px" } },
  },
  alarm: {
    also: "clock",
    d: {
      ring: "M14.76 8A5.5 5.5 0 1 1 12.75 5.99",
      hands: "M10 8v2.75l1.75 1.25",
      ears: "M3 6l2.75-2.75M17 6l-2.75-2.75",
      feet: "M6 15.25l-1.25 1.5M14 15.25l1.25 1.5",
    },
    move: { ring: { use: "shake" }, hands: { use: "shake" }, ears: { use: "shake" }, feet: { use: "shake" } },
  },
  compass: {
    d: { ring: "M16.06 6.5A7 7 0 1 1 13.5 3.94", needle: "M13 7l-1.7 4.3L7 13l1.7-4.3z" },
    move: { needle: { use: "seek" } },
  },
  map: {
    d: "M12.5 5.5l-5-2-4.5 2v11l4.5-2 5 2 4.5-2V7.75M7.5 3.5v11M12.5 5.5v11M12.5 5.5L15 4.4",
    move: { all: { use: "fold" } },
  },
  route: {
    d: {
      ends: "M3.25 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M13.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
      line: "M6.75 15h6a2.5 2.5 0 0 0 0-5h-5.5a2.5 2.5 0 0 1 0-5h6",
    },
    move: { line: { use: "draw" } },
  },
  plane: {
    also: "flight travel",
    d: "M11.75 15.75l2 1.5M11.75 15.75v-3.25L17 14v-2.75L11.75 8V4.5c0-1-.75-1.75-1.75-1.75S8.25 3.5 8.25 4.5V8L3 11.25V14l5.25-1.5v3.25l-2 1.5",
    move: { all: { use: "take-off" } },
  },
  car: {
    also: "drive vehicle",
    d: "M5 14H3.75a1.25 1.25 0 0 1-1.25-1.25V11a2 2 0 0 1 1.6-1.95l.9-.3 1.6-2.9A2 2 0 0 1 8.35 4.8h3.2a2 2 0 0 1 1.65.85l2.1 3.1 1 .3a1.75 1.75 0 0 1 1.2 1.65v2.05A1.25 1.25 0 0 1 16.25 14h-.75M8.75 14h2.75M5 8.75h7M5.25 14.25a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M11.75 14.25a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
    move: { all: { use: "nudge", x: 1.5 } },
  },
  bed: {
    also: "sleep hotel",
    d: {
      frame: "M3 4.5V16M3 13.5h14V16",
      blanket: "M17 13.5V11a2.5 2.5 0 0 0-2.5-2.5H9.5v5",
      pillow: "M5 10.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0",
    },
    move: { blanket: { use: "draw" } },
  },
  "calendar-add": {
    also: "new event booking appointment",
    d: {
      page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z",
      pegs: "M7 2.5v4M13 2.5v4",
      sign: "M10 9.25v4.5M7.75 11.5h4.5",
    },
    move: { page: { use: "draw" }, sign: { use: "turn", turn: 90, origin: "10px 11.5px" } },
  },
  locate: {
    also: "gps crosshair my position",
    d: {
      ring: "M14.3 7.45A5 5 0 1 1 12.1 5.5",
      ticks: "M10 5V2.5M10 17.5V15M2.5 10H5M15 10h2.5",
      dot: "M8.75 10a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0",
    },
    move: { ring: { use: "scale", scale: 0.82 }, ticks: { use: "scale", scale: 0.82 } },
  },
  navigate: {
    also: "directions arrow gps north",
    d: "M12 7.7L10 2.75 4.5 16.5l5.5-2.75 5.5 2.75-2-4.9",
    move: { all: { use: "seek" } },
  },
  bus: {
    also: "transport public",
    d: "M4.75 14.25H4a1.5 1.5 0 0 1-1.5-1.5V6.5A2.5 2.5 0 0 1 5 4h7.5M15.3 4a2.5 2.5 0 0 1 2.2 2.5v6.25a1.5 1.5 0 0 1-1.5 1.5h-.75M8.75 14.25h2.5M2.5 9.25h15M7.5 4v5.25M12.5 4v5.25M5 14.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M11.5 14.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
    move: { all: { use: "nudge", x: 1.75 } },
  },
  train: {
    also: "rail metro transport",
    d: {
      body: "M11 3H7.5a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V6a3 3 0 0 0-1.75-2.75M4.5 8.5h11",
      lamps: "M7.5 11.25v.01M12.5 11.25v.01",
      track: "M7.25 14L5 17M12.75 14L15 17",
    },
    move: { body: { use: "shake" }, lamps: { use: "shake" } },
  },
  ship: {
    also: "boat sea freight port vessel",
    d: {
      boat: "M3 10.5h14L15 14H5zM6.5 10.5V7h7v3.5M10.5 7V3.5",
      wave: "M3 17.25q1.75-.75 3.5 0t3.5 0 3.5 0 3.5 0",
    },
    offset: [0, 0.4],
    move: { boat: { use: "nudge", y: -1 } },
  },
  bicycle: {
    also: "bike cycle",
    d: {
      back: "M5 10.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5",
      front: "M15 10.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5",
      frame: "M6.1 10.75L8 7h5l1.2 3.6",
      saddle: "M8 7V5M6.5 5h3",
      bars: "M13 7l-.75-2.75h2.25",
    },
    offset: [0, -0.1],
    move: {
      back: { use: "nudge", x: 1.5 },
      front: { use: "nudge", x: 1.5 },
      frame: { use: "nudge", x: 1.5 },
      saddle: { use: "nudge", x: 1.5 },
      bars: { use: "nudge", x: 1.5 },
    },
  },
  luggage: {
    also: "suitcase travel baggage trip",
    d: {
      case: "M12.500 6.500H6a1.750 1.750 0 0 0-1.750 1.750v5.500A1.750 1.750 0 0 0 6 15.500h8a1.750 1.750 0 0 0 1.750-1.750v-5.500M8 9.500v3M12 9.500v3M7 15.500v2M13 15.500v2",
      handle: "M7.500 6.45V3.750a1.250 1.250 0 0 1 1.250-1.250h2.500a1.250 1.250 0 0 1 1.250 1.250V6.45",
    },
    move: { handle: { use: "pull", origin: "10px 6.5px" } },
  },
  "calendar-close": {
    also: "cancel event delete date",
    d: {
      page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z",
      pegs: "M7 2.5v4M13 2.5v4",
      sign: "M8.25 11l3.5 3.5M11.75 11l-3.5 3.5",
    },
    move: { page: { use: "draw" }, sign: { use: "turn", turn: 90, origin: "10px 12.75px" } },
  },
  parking: {
    also: "car park garage",
    d: {
      box: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      letter: "M8 14V6.5h2.75a2.25 2.25 0 0 1 0 4.5H8",
    },
    move: { letter: { use: "draw" } },
  },
  "traffic-light": {
    also: "signal stop go",
    d: {
      body: "M14 6.5v7.5a3.5 3.5 0 0 1-3.5 3.5h-1A3.5 3.5 0 0 1 6 14V6a3.5 3.5 0 0 1 3.5-3.5h1",
      one: "M9.5 6a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0",
      two: "M9.5 10a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0",
      three: "M9.5 14a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0",
    },
    move: {
      body: { use: "draw" },
      one: { use: "light", delay: 140 },
      two: { use: "light", delay: 260 },
      three: { use: "light", delay: 380 },
    },
  },
  road: {
    also: "street highway drive way",
    d: { sides: "M6.5 3L3 17M13.5 3L17 17", dashes: "M10 3.5V6M10 8.75v2.5M10 14v2.5" },
    move: { dashes: { use: "nudge", y: 2.5 } },
  },
  signpost: {
    also: "direction way guide",
    d: {
      pole: "M10 2.5v1M10 7.75V11M10 15.25v2.25",
      one: "M4 3.5h9.5l3 2.125-3 2.125H4z",
      two: "M16 11H6.5l-3 2.125 3 2.125H16z",
    },
    move: { one: { use: "nudge", x: 1 }, two: { use: "nudge", x: -1 } },
  },
  anchor: {
    also: "harbour port boat marine",
    d: "M8.25 4.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0 -3.5 0M10 6.25V17M7 9h6M3.5 11.5a6.5 5.5 0 0 0 13 0",
    move: { all: { use: "ring", origin: "10px 3px" } },
  },
  scooter: {
    also: "kick ride electric",
    d: {
      frame: "M11.5 3.5H14l1.6 10.2M5.75 15.25h5c.4-2.2 1.9-3.6 4.4-3.9",
      wheels: "M2.75 15.25a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0 -3 0M14.25 15.25a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0 -3 0",
    },
    move: { frame: { use: "nudge", x: 1.5 }, wheels: { use: "nudge", x: 1.5 } },
  },
  helicopter: {
    also: "fly rescue aircraft",
    d: {
      rotor: "M5 4h12",
      mast: "M11 4v3.5",
      body: "M7 8.5v-1h5c2.75 0 4.5 2 4.5 4.5v1.5H10c-1.75 0-3-1.75-3-4v-1",
      tail: "M7 10H3V7",
      skid: "M11.75 13.5v3M8 16.5h8.5",
    },
    offset: [0, 0.25],
    move: {
      rotor: { use: "press" },
      mast: { use: "press" },
      body: { use: "press" },
      tail: { use: "press" },
      skid: { use: "press" },
    },
  },
  "steering-wheel": {
    also: "drive driver control",
    d: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0 -14 0M8.25 10a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0 -3.5 0M3.1 9h5.3M11.6 9h5.3M10 11.75V17",
    move: { all: { use: "swing", turn: 40 } },
  },
  stairs: {
    also: "steps floor climb level",
    d: "M3 16.5h3.5V13H10V9.5h3.5V6H17",
    offset: [0, 1.3],
    move: { all: { use: "draw" } },
  },
  city: {
    also: "town skyline urban office",
    d: { walls: "M7 9.5H3V17M7 17V3.5h3.5M13 5.5V17M13 7h4v10M2.75 17h14.5", windows: "M10 7.5v.01M10 11.5v.01" },
    move: { walls: { use: "thud", origin: "10px 17px" }, windows: { use: "thud", origin: "10px 17px" } },
  },
  tent: {
    also: "camp outdoor holiday",
    d: { tent: "M10 4L2.75 16.5h14.5zM10 4L8.9 2.6M10 4l1.1-1.4", flap: "M10 10.25L7.25 16.5M10 10.25l2.75 6.25" },
    move: { tent: { use: "draw" }, flap: { use: "fold" } },
  },
  mountain: {
    also: "hike landscape outdoor peak",
    d: {
      hills: "M2.5 16l5.25-9.5 3 5.25L12.5 9l5 7z",
      sun: "M13.25 4.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0 -2.5 0",
    },
    move: { hills: { use: "draw" }, sun: { use: "rise", rise: 1.5 } },
  },
  bath: {
    also: "tub bathroom wash",
    d: {
      tub: "M2.75 10.5h14.5V12a4 4 0 0 1-4 4h-6.5a4 4 0 0 1-4-4zM5.5 16l-.75 1.25M14.5 16l.75 1.25M5 10.5V5a2 2 0 0 1 4 0",
      bubbles: "M12 7.75v.01M14.25 6v.01M12.25 4v.01",
    },
    move: { tub: { use: "draw" }, bubbles: { use: "rise", rise: 1.4, delay: 150 } },
  },
  shower: {
    also: "bathroom wash water",
    d: {
      pipe: "M3.5 17V6a3 3 0 0 1 3-3h2c1.7 0 3 .6 3 1.5M7 8.5a4.5 4 0 0 1 9 0z",
      one: "M8.5 11.5l-1 4.5M14.5 11.5l1 4.5",
      two: "M11.5 11.5V16",
    },
    move: { pipe: { use: "draw" }, one: { use: "nudge", y: 1 }, two: { use: "nudge", y: 1.25, delay: 80 } },
  },
  motorcycle: {
    also: "motorbike bike rider delivery courier ride",
    d: {
      back: "M4.75 11.5a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 1 0 0-4.5",
      front: "M15.25 11.5a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 1 0 0-4.5",
      body: "M3 8h3.5c1-2.5 5-2.5 6.25 0M6.6 12.5L9 11h2.5l1.25-3",
      fork: "M14.4 11.65L12 5.5H9.75",
    },
    offset: [0, 0.75],
    move: {
      back: { use: "swing", turn: -13, origin: "4.75px 16px" },
      front: { use: "swing", turn: -13, origin: "4.75px 16px" },
      body: { use: "swing", turn: -13, origin: "4.75px 16px" },
      fork: { use: "swing", turn: -13, origin: "4.75px 16px" },
    },
  },
  sailboat: {
    also: "sailing yacht regatta wind sea harbour",
    d: { sail: "M9 11V2.75L16 11H9 3.75L9 4.5M9 11v3", hull: "M3 14h14l-2 3H5z" },
    move: { sail: { use: "fold", origin: "9px 11px" } },
  },
  "hot-air-balloon": {
    also: "flight ride adventure float sky tour",
    d: {
      envelope: "M10 2.5c3.25 0 5.75 2 5.75 4.75 0 2.25-4.25 2.75-5.75 4.5-1.5-1.75-5.75-2.25-5.75-4.5C4.25 4.5 6.75 2.5 10 2.5z",
      seam: "M10 2.5v9.25",
      basket: "M7.75 14.5h4.5l-.5 2.9h-3.5z",
    },
    move: {
      envelope: { use: "nudge", y: -1.25 },
      seam: { use: "nudge", y: -1.25 },
      basket: { use: "nudge", y: -1.25 },
    },
  },
  "cable-car": {
    also: "gondola ropeway aerial tramway ski lift",
    d: {
      cable: "M2.5 5.5l15-2.5",
      car: "M10 4.25v4.25M15.5 11v4a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-4.5a2 2 0 0 1 2-2H13M4.5 12.75h11M10 8.5v4.25",
    },
    move: { car: { use: "swing", turn: 9, origin: "10px 4.25px" } },
  },
  parachute: {
    also: "skydive drop airdrop landing jump",
    d: "M3 9.5a7 6.5 0 0 1 14 0c-1.2-1.33-3.47-1.33-4.67 0-1.2-1.33-3.46-1.33-4.66 0-1.2-1.33-3.47-1.33-4.67 0L10 15M17 9.5L10 15M8.75 15h2.5v2.25h-2.5z",
    offset: [0, 0.1],
    move: { all: { use: "swing", turn: 10, origin: "10px 3px" } },
  },
  takeoff: {
    also: "departure flight airport leaving runway plane",
    d: {
      plane: "M14.6 7.35C16 7 17 7.5 17 8.6c0 1-.9 1.8-2.2 2.15L6.25 13 3 7.5l2.25-.6 2 2.35z",
      wing: "M11.75 8.1L8.25 3.5",
      runway: "M3 17h14",
    },
    offset: [0, 0.25],
    move: { plane: { use: "nudge", x: 0.75, y: -1.25 }, wing: { use: "nudge", x: 0.75, y: -1.25 } },
  },
  lighthouse: {
    also: "beacon harbour coast guide light sea",
    d: {
      tower: "M7 17l1-8.5h4L13 17M5 17h10M7.5 12.75h5",
      lamp: "M8 8.5v-3l2-2 2 2v3z",
      left: "M5 6.5H2.75",
      right: "M15 6.5h2.25",
    },
    offset: [0, 0.25],
    move: { tower: { use: "draw" }, left: { use: "light" }, right: { use: "light" } },
  },
  castle: {
    also: "fortress palace kingdom heritage history fort",
    d: { walls: "M8 17H2.5V4h3v3.5h3V4h3v3.5h3V4h3v13H12", door: "M8 17v-3a2 2 0 0 1 4 0v3" },
    offset: [0, 0.5],
    move: { walls: { use: "draw" }, door: { use: "draw-late", delay: 180 } },
  },
  bridge: {
    also: "suspension crossing river connect link road",
    d: {
      towers: "M5.75 4v13M14.25 4v13",
      deck: "M2.5 14h15",
      cable: "M2.5 10l3.25-5.5c2.25 6 6.25 6 8.5 0L17.5 10",
    },
    move: { cable: { use: "draw" } },
  },
  tram: {
    also: "streetcar trolley light rail city transport",
    d: {
      pole: "M8 3h4M10 3L8.5 4.75L10 6.4",
      body: "M15 10v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 14V8a1.5 1.5 0 0 1 1.5-1.5H12",
      window: "M5 10.25h10",
      lamps: "M7.75 12.75v.01M12.25 12.75v.01",
      feet: "M7 15.5l-1 1.75M13 15.5l1 1.75",
    },
    move: {
      pole: { use: "nudge", x: 2 },
      body: { use: "nudge", x: 2 },
      window: { use: "nudge", x: 2 },
      lamps: { use: "nudge", x: 2 },
      feet: { use: "nudge", x: 2 },
    },
  },
  submarine: {
    also: "underwater dive navy ocean sea boat",
    d: {
      hull: "M14.1 9.5a3.5 3.5 0 0 1-2.85 5.5h-5a3.5 3.5 0 0 1 0-7h4.25",
      tower: "M6 8V4.75h4.5V8",
      scope: "M8.25 4.75V2.75h2.5",
      ports: "M7 11.5v.01M11 11.5v.01",
      screw: "M14.75 11.5h2.5M17.25 9.5v4",
    },
    offset: [0, -1.1],
    move: {
      hull: { use: "draw" },
      scope: { use: "peek", origin: "10px 4.75px" },
      screw: { use: "spin", origin: "10px 11.5px" },
    },
  },
  church: {
    also: "chapel cathedral worship wedding christian",
    d: {
      cross: "M10 2.75v4M8.5 4.25h3",
      tower: "M13.5 11V17h-7v-6.75L10 6.75l1 1",
      wings: "M6.5 12.5l-3.25 1.75V17H6.5M13.5 12.5l3.25 1.75V17H13.5",
      window: "M10 11.25v.01",
      door: "M10 17v-2",
    },
    move: {
      cross: { use: "draw" },
      tower: { use: "draw" },
      wings: { use: "draw" },
      window: { use: "dot-in", origin: "10px 11.25px", delay: 200 },
    },
  },
  mosque: {
    also: "islam muslim prayer minaret dome worship",
    d: {
      finial: "M10 5V3",
      dome: "M13.5 11.5c1-3-1.5-4-3.5-6.5c-2 2.5-4.500 3.500-3.500 6.500",
      walls: "M6.5 11.5V17h7v-5.500zM10 17v-2",
      towers: "M3.25 17V8M16.75 17V8",
      tips: "M3.25 5v.01M16.75 5v.01",
    },
    move: {
      finial: { use: "draw" },
      dome: { use: "draw" },
      walls: { use: "draw" },
      towers: { use: "draw" },
      tips: { use: "light", delay: 200 },
    },
  },
  pagoda: {
    also: "temple asia shrine tower landmark",
    d: {
      finial: "M10 4.5V2.75",
      upper: "M3.75 8.75q4.500-1 6.250-4.250q1.750 3.250 6.250 4.250",
      lower: "M3 14q3-.500 4-3h6q1 2.500 4 3",
      walls: "M7 7.750V17h6V7.750",
    },
    move: {
      walls: { use: "draw" },
      lower: { use: "draw-late", delay: 100 },
      upper: { use: "draw-late", delay: 200 },
      finial: { use: "draw-late", delay: 300 },
    },
  },
  "swing-set": {
    also: "playground park play children kids",
    d: { frame: "M3 17L4.750 4h10.500L17 17", seat: "M8 4v9M12 4v9M7 13h6" },
    offset: [0, 0.5],
    move: { seat: { use: "swing-swing-set", origin: "10px 4px" } },
  },
  "beach-umbrella": {
    also: "parasol holiday vacation summer seaside shade",
    d: {
      canopy: "M13.750 5.100c.650.500.900 1.100 1.100 1.750L3.100 11.150C1.950 7.900 3.600 4.300 6.850 3.150c1.500-.550 3.100-.450 4.400.150",
      ribs: "M6.850 3.150Q5.500 6.500 7 9.700M6.850 3.150q3.500 1.500 3.900 5.200",
      pole: "M9 9l2.250 6",
      sand: "M6.500 17.250h10",
    },
    move: {
      canopy: { use: "swing", turn: -9, origin: "11.25px 15px" },
      ribs: { use: "swing", turn: -9, origin: "11.25px 15px" },
      pole: { use: "swing", turn: -9, origin: "11.25px 15px" },
    },
  },
  fountain: {
    also: "park square water plaza garden",
    d: {
      bowl: "M13.500 11.750h3.500c-.500 3-3.500 4.750-7 4.750s-6.500-1.750-7-4.750h10.500",
      water: "M10 11.650V3.500M10 6C8.500 3.500 5 4 4.500 8.500M10 6c1.500-2.500 5-2 5.500 2.500",
    },
    move: { water: { use: "grow", origin: "10px 11.75px" } },
  },
  "wind-sock": {
    also: "windsock airfield breeze direction weather",
    d: { pole: "M4 3v14", sock: "M4 4.500l12.500 2v3l-12.500 2M8.500 5.250v5.500M12.500 5.900v4.200" },
    move: { sock: { use: "gust", origin: "4px 8px" } },
  },
  "time-zone": {
    also: "world clock region utc offset",
    d: {
      globe: "M14.7 4.8A7 7 0 1 0 17 10a7 7 0 0 0-.3-2",
      line: "M10 3C5.6 7 5.6 13 10 17",
      hands: "M13.5 11.75L10.75 10V6.5",
    },
    move: { globe: { use: "draw" }, hands: { use: "swing", turn: 50, origin: "10.75px 10px" } },
  },
  "calendar-repeat": {
    also: "recurring every week schedule again",
    d: {
      page: "M17 7.25A2.75 2.75 0 0 0 14.25 4.5H6a3 3 0 0 0-3 3V14a3 3 0 0 0 3 3h1.75",
      pegs: "M7 2.5v4M13 2.5v4",
      loop: "M16.7 12.4a3.1 3.1 0 1 0 .4 2.3M17.3 10.25v2.5h-2.5",
    },
    move: { page: { use: "draw" }, loop: { use: "turn", turn: 360, origin: "14.05px 14px" } },
  },
  overnight: {
    also: "night shift past midnight late hours next day",
    d: {
      moon: "M13.5 8.4A4.75 4.75 0 1 1 8.85 2.5a3.8 3.8 0 0 0 4.65 5.9z",
      on: "M2.5 15h14M14 12.5l2.5 2.5-2.5 2.5",
    },
    move: { moon: { use: "even", x: 2 }, on: { use: "draw", delay: 100 } },
  },
};
