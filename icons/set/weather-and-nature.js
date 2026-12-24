// Weather and nature. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Weather and nature";
export default {
  rain: {
    also: "weather",
    d: {
      cloud: "M14.4 6.6A3 3 0 0 1 14 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1",
      one: "M6.75 15v1.75",
      two: "M10 15v1.75",
      three: "M13.25 15v1.75",
    },
    move: {
      cloud: { use: "draw" },
      one: { use: "fall" },
      two: { use: "fall", delay: 80 },
      three: { use: "fall", delay: 160 },
    },
  },
  snow: {
    d: {
      cloud: "M14.4 6.6A3 3 0 0 1 14 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1",
      one: "M6.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      two: "M9.4 17a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      three: "M12.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
    },
    move: { one: { use: "fall" }, two: { use: "fall", delay: 80 }, three: { use: "fall", delay: 160 } },
  },
  storm: {
    d: {
      cloud: "M14.4 6.6A3 3 0 0 1 14 12.5M6.5 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1",
      bolt: "M10.75 9.5l-2 4h3l-2 4",
    },
    move: { bolt: { use: "light" } },
  },
  temperature: {
    also: "thermometer heat",
    d: {
      glass: "M10 9.25v1.95a3.5 3.5 0 1 1-4 0V4.75a2 2 0 0 1 3.95-.45",
      one: "M13.25 11H16",
      two: "M13.25 8h1.5",
      three: "M13.25 5H16",
    },
    move: {
      glass: { use: "draw" },
      one: { use: "draw-late", delay: 180 },
      two: { use: "draw-late", delay: 260 },
      three: { use: "draw-late", delay: 340 },
    },
  },
  leaf: {
    also: "nature plant green",
    d: {
      blade: "M16.4 6.5c-.3 4.9-2.7 8.25-6.9 8.25-3 0-4.75-2-4.75-4.6C4.75 5.5 9.75 3.75 16.5 3.5",
      vein: "M3.5 17c1.5-3.75 4-6.25 7.5-7.75",
    },
    move: {
      blade: { use: "swing", turn: 10, origin: "3.5px 17px" },
      vein: { use: "swing", turn: 10, origin: "3.5px 17px" },
    },
  },
  "partly-cloudy": {
    also: "sun cloud day forecast",
    d: {
      sun: "M10.3 5.7a3 3 0 1 1 5.2 2.95M13 2.5v.01M16.2 3.8v.01M17.5 7v.01",
      cloud: "M13.9 10.6a3 3 0 0 1-.4 5.9H6a3 3 0 0 1-.5-5.95 4.2 4.2 0 0 1 7-2.25",
    },
    move: { sun: { use: "nudge", x: 0.6, y: -0.6 } },
  },
  fog: {
    also: "mist haze",
    d: {
      cloud: "M14.2 4.6c2 .6 2.1 4.9-1.2 4.9H6c-3.3 0-3.2-4.6-.2-4.9C6.5 2.5 9.5 1.9 11.5 3.4",
      one: "M3.5 13H14",
      two: "M6 16.5h10.5",
    },
    offset: [0, -0.1],
    move: { cloud: { use: "draw" }, one: { use: "nudge", x: 1 }, two: { use: "nudge", x: -1 } },
  },
  wind: {
    also: "air breeze blow",
    d: {
      one: "M3 7.5h6.5a2 2 0 1 0-1.9-2.65",
      two: "M3 10.5h11.5a2.35 2.35 0 1 0-2.2-3.2",
      three: "M3 13.5h7a1.9 1.9 0 1 1-1.8 2.5",
    },
    move: { one: { use: "draw" }, two: { use: "draw", delay: 60 }, three: { use: "draw", delay: 120 } },
  },
  sunrise: {
    also: "morning dawn",
    d: {
      sun: "M6.5 13a3.5 3.5 0 0 1 7 0M2.75 13h14.5M5.5 16h9M4 8.9l.9.7M16 8.9l-.9.7",
      arrow: "M10 6.75v-4M8.25 4.5L10 2.75l1.75 1.75",
    },
    move: { sun: { use: "draw" }, arrow: { use: "nudge", y: -1.25 } },
  },
  sunset: {
    also: "evening dusk",
    d: {
      sun: "M6.5 13a3.5 3.5 0 0 1 7 0M2.75 13h14.5M5.5 16h9M4 8.9l.9.7M16 8.9l-.9.7",
      arrow: "M10 2.75v4M8.25 5L10 6.75 11.75 5",
    },
    move: { sun: { use: "draw" }, arrow: { use: "nudge", y: 1.1 } },
  },
  "water-drop": {
    also: "humidity liquid",
    d: {
      drop: "M12.4 5.2C11.3 3.6 10 2.5 10 2.5S4.75 7.5 4.75 12a5.25 5.25 0 0 0 10.5 0c0-1.1-.3-2.2-.8-3.3",
      shine: "M8.25 12a1.75 1.75 0 0 0 1.75 1.75",
    },
    move: { drop: { use: "fall" }, shine: { use: "fall" } },
  },
  snowflake: {
    also: "cold winter frozen ice",
    d: "M10 3v14M3.9 6.5l12.2 7M16.1 6.5l-12.2 7M8 4.25L10 6l2-1.75M8 15.75L10 14l2 1.75",
    move: { all: { use: "turn", turn: 60 } },
  },
  rainbow: {
    also: "colour pride hope",
    d: {
      one: "M2.6 13.75a7.4 7.4 0 0 1 14.8 0",
      two: "M5.6 13.75a4.4 4.4 0 0 1 8.8 0",
      three: "M8.6 13.75a1.4 1.4 0 0 1 2.8 0",
    },
    move: { one: { use: "draw" }, two: { use: "draw", delay: 60 }, three: { use: "draw", delay: 120 } },
  },
  flame: {
    also: "fire hot streak trending burn",
    d: "M12.6 6.2c2 1.7 3 3.7 3 5.6a5.6 5.6 0 0 1-11.2 0c0-2 .9-3.4 2.2-4.6.2 1.2.8 1.9 1.5 2.1C7.6 6.6 8.6 4 11 2.5c0 .9.2 1.7.5 2.3M10 17.4a2.4 2.4 0 0 1-2.4-2.4c0-1.4 1.4-2 2.4-3.4 1 1.4 2.4 2 2.4 3.4a2.4 2.4 0 0 1-2.4 2.4",
    move: { all: { use: "flicker", origin: "10px 17px" } },
  },
  waves: {
    also: "sea swim water pool ocean",
    d: {
      one: "M2.75 6c1.2-1 2.4-1 3.6 0s2.4 1 3.65 0 2.4-1 3.65 0 2.4 1 3.6 0",
      two: "M2.75 10c1.2-1 2.4-1 3.6 0s2.4 1 3.65 0 2.4-1 3.65 0 2.4 1 3.6 0",
      three: "M2.75 14c1.2-1 2.4-1 3.6 0s2.4 1 3.65 0 2.4-1 3.65 0 2.4 1 3.6 0",
    },
    move: { one: { use: "nudge", x: 1.5 }, two: { use: "nudge", x: -1.5 }, three: { use: "nudge", x: 1.5 } },
  },
  planet: {
    also: "space saturn world astronomy",
    d: "M14.2 7.7A4.75 4.75 0 1 1 12.1 5.7M5.6 11.6C3.6 13 2.5 14.2 2.9 14.9c.6 1.1 4.3 0 8.2-2.2s6.7-4.9 6-6c-.4-.7-1.9-.5-4 .3",
    move: { all: { use: "swing", turn: 18 } },
  },
  atom: {
    also: "science physics react nuclear",
    d: {
      dot: "M9.6 10a.4.4 0 1 0 .8 0 .4.4 0 1 0-.8 0",
      orbits: "M3.64 3.64A9 3.75 45 1 0 16.36 16.36 9 3.75 45 1 0 3.64 3.64M16.36 3.64A9 3.75 135 1 0 3.64 16.36 9 3.75 135 1 0 16.36 3.64",
    },
    move: { orbits: { use: "turn", turn: 90 } },
  },
  telescope: {
    also: "stars astronomy look explore",
    d: { tube: "M2.75 11.25L14 5.5l1.75 3.4L4 13.9z", legs: "M10 11.5l-3 5.5M10 11.5l3 5.5M10 11.5V14" },
    offset: [-0.7, 1.3],
    move: { tube: { use: "swing", turn: -10, origin: "10px 11px" } },
  },
  flower: {
    also: "garden spring plant blossom",
    d: {
      bloom: "M10 11.25a2.3 2.3 0 0 1-3.57-2.59 2.3 2.3 0 0 1 1.37-4.19 2.3 2.3 0 0 1 4.4 0 2.3 2.3 0 0 1 1.37 4.19A2.3 2.3 0 0 1 10 11.25",
      heart: "M10 7.5v.01",
      stem: "M10 11.25v6M10 16.5c-2.25 0-3.5-.75-4.25-2.75",
    },
    move: {
      bloom: { use: "swing", turn: 9, origin: "10px 17px" },
      heart: { use: "swing", turn: 9, origin: "10px 17px" },
      stem: { use: "swing", turn: 9, origin: "10px 17px" },
    },
  },
  mushroom: {
    also: "forest fungus",
    d: "M2.75 10.5a7.25 7 0 0 1 14.5 0zM7.75 10.5v4a2.25 2.25 0 0 0 4.5 0v-4M7.25 7.5v.01M10.5 6v.01M13 8v.01",
    move: { all: { use: "press" } },
  },
  fish: {
    also: "seafood sea animal",
    d: "M3 10c2-3.2 4.6-4.75 7.25-4.75 2 0 3.6 1 4.75 2.5L17.25 6v8L15 12.25c-1.15 1.5-2.75 2.5-4.75 2.5C7.6 14.75 5 13.2 3 10zM9.75 7.75c.9 1.4.9 3.1 0 4.5M6.75 9.5v.01",
    move: { all: { use: "nudge", x: -2 } },
  },
  bird: {
    also: "animal tweet fly",
    d: "M17 6.4l-2.1-.5A3 3 0 0 0 9 6.5v1.75L3 14.5h6.5A5.2 5.2 0 0 0 15 9.4V7.6zM8.75 14.5V17M11.25 14.2V17M12.1 6.6v.01",
    move: { all: { use: "nudge", y: -2 } },
  },
  cat: {
    also: "pet animal kitten",
    d: {
      face: "M4 4l3 1.75a8 8 0 0 1 6 0L16 4v6.5a6 6 0 0 1-12 0z",
      eyes: "M7.75 9.75v.01M12.25 9.75v.01",
      nose: "M9.25 12.25l.75.6.75-.6M10 12.85v.9",
    },
    move: { face: { use: "swing", turn: 4 }, eyes: { use: "light" } },
  },
  dog: {
    also: "pet animal puppy",
    d: {
      ears: "M7 5C4.5 3.5 2.5 5 2.5 8.5V12c1.5 1 3.5.5 4-1.5M13 5c2.5-1.5 4.5 0 4.5 3.5V12c-1.5 1-3.5.5-4-1.5",
      face: "M7 5c2-.75 4-.75 6 0M6.5 10.5v2c0 2.5 1.5 4 3.5 4s3.5-1.5 3.5-4v-2",
      eyes: "M8.75 9v.01M11.25 9v.01M10 13v.01",
    },
    offset: [0, 0.25],
    move: {
      ears: { use: "cock", origin: "10px 13px" },
      face: { use: "cock", origin: "10px 13px" },
      eyes: { use: "cock", origin: "10px 13px" },
    },
  },
  butterfly: {
    also: "insect garden change",
    d: "M10 8C8 4 3 3.25 3 6.5S6 11 10 10.5M10 8c2-4 7-4.75 7-1.5S14 11 10 10.5M10 10.5c-3 0-5 1.25-5 3.25S8 17 10 12.5M10 10.5c3 0 5 1.25 5 3.25S12 17 10 12.5M10 7v7.5M10 7L8.75 4.75M10 7l1.25-2.25",
    move: { all: { use: "fold" } },
  },
  "palm-tree": {
    also: "beach island holiday tropical vacation coconut",
    d: {
      trunk: "M8.5 17c1.25-3 1.75-6 1.5-9.5",
      ground: "M4 17h12",
      fronds: "M10 7.5C8.5 5 5.5 4.5 3 6.5M10 7.5c-2.5-.25-4.5 1.25-4.75 3.75M10 7.5c1.5-3 4-4.25 6-3.5M10 7.5c3-.5 5.5 1 6 3.75",
    },
    move: { fronds: { use: "swing", turn: 11, origin: "10px 7.5px" } },
  },
  campfire: {
    also: "bonfire camping fire outdoors logs warmth",
    d: {
      flame: "M10 2.75c.5 2.25 3.75 3.5 3.75 6a3.75 3.25 0 0 1-7.5 0c0-1.25.5-2.25 1.5-3 .25 1 .75 1.5 1.25 1.75-.25-1.75.25-3.5 1-4.75z",
      logs: "M4 14.25l12 3M16 14.25l-4.35 1.09M8.35 16.16L4 17.25",
    },
    move: { flame: { use: "flicker", origin: "10px 12px" } },
  },
  tornado: {
    also: "twister cyclone hurricane whirlwind storm",
    d: {
      one: "M3 3.750c3 1.750 11 1.750 14 0",
      two: "M4.500 8c2.500 1.500 7 1.500 9.500 0",
      three: "M8 12.250c1.750 1.250 4.250 1.250 6 0",
      four: "M8 16.250q1.750.750 3.500 0",
    },
    move: {
      two: { use: "nudge", x: 1.5 },
      three: { use: "nudge", x: -1.5, delay: 60 },
      four: { use: "nudge", x: 1.5, delay: 120 },
    },
  },
  turtle: {
    also: "tortoise slow sea reptile pace",
    d: {
      shell: "M14 13H3a5.5 6.5 0 0 1 9.75-4.1",
      head: "M14 13c2 0 1.25-3.25 3.5-3.25",
      fore: "M11.5 13v3",
      hind: "M5.5 13v3",
    },
    offset: [0.25, 0.75],
    move: {
      head: { use: "scale", scale: 0.4, origin: "14px 13px" },
      fore: { use: "swing", turn: -22, origin: "11.5px 13px" },
      hind: { use: "swing", turn: 22, origin: "5.5px 13px" },
    },
  },
  snail: {
    also: "slow slug shell garden pace",
    d: {
      shell: "M12.75 7.45c.15.5.25 1 .25 1.6a5 5 0 1 1-3-4.5",
      curl: "M9.75 9a1.75 1.75 0 1 0-1.75 1.75",
      foot: "M3 17H14a2 2 0 0 0 2-2V9.5",
      horns: "M14.75 6L16 9.5 17.5 6",
    },
    offset: [0.25, 0.5],
    move: { shell: { use: "glide" }, curl: { use: "glide" }, foot: { use: "glide" }, horns: { use: "glide" } },
  },
  whale: {
    also: "ocean sea marine mammal spout",
    d: {
      body: "M16.25 9.5c0 4.5-3 7-7.25 7-3.5 0-6-2-6-5 0-2.5 2-4 4.75-4 3 0 3.75 3.5 6 3.5 1.5 0 2.5-.75 2.5-1.5M16.25 9.5V8.75M13.6 6.5c1.6 0 2.65.8 2.65 2.25 0-1.3.5-2 1.5-2.25M6 11.75v.01",
      spout: "M7.5 5.5V4.75c0-1.25-1-2-2.25-1.75M7.5 4.75c0-1.25 1-2 2.25-1.75",
    },
    offset: [0.25, 0],
    move: { body: { use: "nudge", y: 1.25 }, spout: { use: "grow", origin: "7.5px 5.5px" } },
  },
  cactus: {
    also: "desert succulent dry arid plant",
    d: {
      trunk: "M8 17V5a2 2 0 0 1 4 0v12M4.5 17h11",
      left: "M8 11.5H6.5a1.75 1.75 0 0 1-1.75-1.75V7.5",
      right: "M12 13.5h1.5a1.75 1.75 0 0 0 1.75-1.75v-2.5",
    },
    move: { left: { use: "draw" }, right: { use: "draw-late", delay: 150 } },
  },
  tulip: {
    also: "rose bloom blossom spring garden bulb",
    d: {
      bloom: "M14 6.5V7a4 4 0 0 1-8 0V3.5L8.25 5.5 10 3l1.75 2.5L14 3.5",
      stem: "M10 11v6",
      leaves: "M10 17c-2.5 0-4.5-1.5-5-4.5M10 17c2.5 0 4.5-1.5 5-4.5",
    },
    move: { bloom: { use: "grow", origin: "10px 11px" } },
  },
  "shooting-star": {
    also: "comet meteor wish night sky space",
    d: {
      star: "M12.75 3l1.4 2.85 3.1.45-2.25 2.2.55 3.1-2.8-1.45-2.8 1.45.55-3.1-2.25-2.2 3.1-.45z",
      tail: "M8.5 12.5l-4.5 4.5",
      upper: "M5.5 9l-2.5 2.5",
      lower: "M12 14.5L9.5 17",
    },
    move: {
      star: { use: "nudge", x: 1, y: -1 },
      tail: { use: "draw" },
      upper: { use: "draw-late", delay: 100 },
      lower: { use: "draw-late", delay: 180 },
    },
  },
  flood: {
    also: "inundation rising water disaster insurance house",
    d: {
      house: "M5 9V7l5-4l5 4v2",
      upper: "M3 13q1.750-1.750 3.500 0t3.500 0t3.500 0t3.500 0",
      lower: "M3 16.750q1.750-1.750 3.500 0t3.500 0t3.500 0t3.500 0",
    },
    move: { upper: { use: "nudge", y: -0.75 } },
  },
  clover: {
    also: "shamrock luck leaf irish",
    d: {
      leaves: "M10 9.75C7.84 8.67 6.54 6.94 6.76 5.21 6.98 3.27 9.35 2.62 10 4.57 10.65 2.62 13.02 3.27 13.24 5.21 13.46 6.94 12.16 8.67 10 9.75M10 9.75C11.97 8.35 14.1 8.02 15.53 9.02 17.14 10.12 16.6 12.52 14.58 12.18 15.99 13.67 14.3 15.46 12.48 14.74 10.86 14.12 9.94 12.16 10 9.75M10 9.75C10.06 12.16 9.14 14.12 7.52 14.74 5.7 15.46 4.01 13.67 5.42 12.18 3.4 12.52 2.86 10.12 4.47 9.02 5.9 8.02 8.03 8.35 10 9.75",
      stem: "M10 9.750q-.500 4.500 2 7.250",
    },
    move: {
      leaves: { use: "swing", turn: 14, origin: "12px 17px" },
      stem: { use: "swing", turn: 14, origin: "12px 17px" },
    },
  },
  rabbit: {
    also: "bunny hare easter pet animal",
    d: {
      head: "M13 10.500c1.100.750 1.750 1.850 1.750 3c0 2.100-2.150 3.750-4.750 3.750s-4.750-1.650-4.750-3.750c0-1.400 1-2.650 2.500-3.350q2.250-.800 4.500 0",
      ears: "M7.750 10.150C5.500 8.500 3 3.500 5.500 3S9.500 6 9.250 9.600M11.200 9.600C10.900 6 12 3 14.500 3s.500 6-2.250 7.150",
      eyes: "M8.500 13.500v.01M11.500 13.500v.01",
    },
    move: { head: { use: "nudge", y: -1.5 }, ears: { use: "nudge", y: -1.5 }, eyes: { use: "nudge", y: -1.5 } },
  },
  owl: {
    also: "bird night wise hoot",
    d: {
      brows: "M3 3.500Q7.500 3.500 10 6.500Q12.500 3.500 17 3.500",
      eyes: "M3 11.250a2.750 2.750 0 1 0 5.500 0a2.750 2.750 0 1 0-5.500 0M11.500 11.250a2.750 2.750 0 1 0 5.500 0a2.750 2.750 0 1 0-5.500 0",
      beak: "M9 15.250l1 1.500l1-1.500",
    },
    move: { eyes: { use: "blink", origin: "10px 11px" }, brows: { use: "nudge", y: -1 } },
  },
  duck: {
    also: "bird pond rubber bath swim",
    d: {
      body: "M9.250 9.250C8.250 10.750 6 11 3 9.750C3 14 5.750 16.500 10 16.500s6-2.500 4.500-6.250c.500-.750.750-1.500.750-2.500",
      head: "M9.250 9.250a3.500 3.500 0 0 1 2.750-5.750q.600 0 1.100.150",
      bill: "M15.250 7.750h2",
      eye: "M12 7v.01",
    },
    move: {
      body: { use: "swing", turn: -12, origin: "10px 15px" },
      head: { use: "swing", turn: -12, origin: "10px 15px" },
      bill: { use: "swing", turn: -12, origin: "10px 15px" },
      eye: { use: "swing", turn: -12, origin: "10px 15px" },
    },
  },
  penguin: {
    also: "bird antarctic ice polar",
    d: {
      body: "M15 9.500c.200.800.250 1.600.250 2.500c0 3.500-2 5-5.250 5s-5.250-1.500-5.250-5C4.750 6.500 6.500 3 10 3q1.800 0 3 1.100",
      belly: "M8 17v-5.500a2 2 0 0 1 4 0v5.500",
      face: "M8.500 6.750v.01M11.500 6.750v.01",
      left: "M4.900 10L2.750 13.500",
      right: "M15.100 10l2.150 3.500",
    },
    move: { left: { use: "flap-l", origin: "4.9px 10px" }, right: { use: "flap-r", origin: "15.1px 10px" } },
  },
  bee: {
    also: "honey insect buzz pollinate",
    d: {
      body: "M13.900 9.900c.700.800 1.100 1.850 1.100 3.100c0 2.600-2.250 4.500-5 4.500s-5-1.900-5-4.500s2.250-4.750 5-4.750q.900 0 1.700.250",
      stripes: "M5.400 11.500h9.200M5.400 14.500h9.200",
      wings: "M10 8.250C7 8 3.500 5.750 4.750 3.750S10 3 10 8.250C10 3 14 1.750 15.250 3.750S13 8 10 8.250",
    },
    move: { wings: { use: "buzz", origin: "10px 8.25px" } },
  },
  octopus: {
    also: "sea creature squid tentacles marine",
    d: {
      head: "M5.500 12V8a4.500 4.500 0 0 1 7-3.750M14.500 8v4",
      eyes: "M8.500 8.500v.01M11.500 8.500v.01",
      arms: "M5.500 12c0 2.500-1 3.500-2.750 3M8.500 12v2.500c0 1.750-1 2.750-2.500 2.750M11.500 12v2.500c0 1.750 1 2.750 2.500 2.750M14.500 12c0 2.500 1 3.500 2.750 3",
    },
    move: { arms: { use: "sway", origin: "10px 12px" } },
  },
  feather: {
    also: "quill light soft bird plume",
    d: {
      vane: "M15.500 9c-.700 1.700-2 3-3.500 3.700c-2 1-4 1-6 .8c-.500-4 2-8 6-9.500c1.700-.6 3.500-.8 4.500-.500q.2 1 .1 2",
      quill: "M3 16.750L12.500 7.500",
    },
    move: { vane: { use: "drift", origin: "10px 3px" }, quill: { use: "drift", origin: "10px 3px" } },
  },
  acorn: {
    also: "oak nut seed autumn squirrel",
    d: {
      nut: "M15.400 8c.100.350.100.650.100 1h-11c0-3 2.500-4.750 5.500-4.750q1.700 0 3 .7M5.500 9c0 4.500 2 6 4.500 8c2.500-2 4.500-3.500 4.500-8",
      stem: "M10 4.250q0-1.250 1.500-1.750",
    },
    move: {
      nut: { use: "swing", turn: 16, origin: "10px 16px" },
      stem: { use: "swing", turn: 16, origin: "10px 16px" },
    },
  },
  shell: {
    also: "scallop seashell beach ocean",
    d: {
      fan: "M8 15.500L3.500 10C2.750 7.500 4 5.500 6 5.500c.500-2 2-2.500 4-2.500s3.500.500 4 2.500c2 0 3.250 2 2.500 4.500L12 15.500v1.500H8v-1.500",
      ribs: "M8.750 12L7.250 8M11.250 12l1.500-4",
    },
    move: { fan: { use: "clam", origin: "10px 17px" }, ribs: { use: "clam", origin: "10px 17px" } },
  },
};
