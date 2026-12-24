// Sport and play. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Sport and play";
export default {
  football: {
    also: "soccer ball game",
    d: {
      ball: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0",
      patch: "M10 7.25L12.62 9.15 11.62 12.22 8.38 12.22 7.38 9.15z",
      seams: "M10 7.25L10 3M12.62 9.15L16.66 7.84M11.62 12.22L14.11 15.66M8.38 12.22L5.89 15.66M7.38 9.15L3.34 7.84",
    },
    move: { ball: { use: "turn", turn: 360 }, patch: { use: "turn", turn: 360 }, seams: { use: "turn", turn: 360 } },
  },
  basketball: {
    also: "ball game hoop",
    d: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M3 10h14M5.050 5.050c3 2.750 3 7.150 0 9.900M14.950 5.050c-3 2.750-3 7.150 0 9.900",
    move: { all: { use: "turn", turn: 180 } },
  },
  dice: {
    also: "random chance game luck",
    d: {
      box: "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5",
      dots: "M7 7v.01M13 7v.01M10 10v.01M7 13v.01M13 13v.01",
    },
    move: { box: { use: "turn", turn: 90 }, dots: { use: "turn", turn: 90 } },
  },
  chess: {
    also: "pawn strategy game",
    d: "M7.25 5.75a2.75 2.75 0 1 0 5.5 0a2.75 2.75 0 1 0 -5.5 0M7.5 8.5h5M8.75 8.5c0 2.5-.5 3.75-1.75 5h6c-1.25-1.25-1.75-2.5-1.75-5M5.5 17v-1.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V17z",
    move: { all: { use: "hop", origin: "10px 17px" } },
  },
  cards: {
    also: "play poker deck",
    d: {
      front: "M17 9v6.75a1.500 1.500 0 0 1-1.500 1.500h-7.500a1.500 1.500 0 0 1-1.500-1.500v-8.500a1.500 1.500 0 0 1 1.500-1.500H14M11.750 8.750L14 11.500l-2.250 2.750-2.250-2.750z",
      back: "M3.500 13.500V4.250a1.500 1.500 0 0 1 1.500-1.500h7.750",
    },
    offset: [0.25, 0],
    move: { back: { use: "nudge", x: -1, y: -0.5 } },
  },
  masks: {
    also: "theatre drama show arts",
    d: {
      face: "M4 4.5c4 1.3 8 1.3 12 0v6a6 6 0 0 1-12 0z",
      eyes: "M7 8.5h1.5M11.5 8.5H13",
      mouth: "M7.5 11.5a2.9 2.9 0 0 0 5 0",
    },
    move: {
      face: { use: "swing", turn: 14, origin: "10px 10px" },
      eyes: { use: "swing", turn: 14, origin: "10px 10px" },
      mouth: { use: "swing", turn: 14, origin: "10px 10px" },
    },
  },
  balloon: {
    also: "party celebrate birthday",
    d: "M12.9 3.9A4.6 4.6 0 0 0 10 2.75 4.75 5.25 0 0 0 5.25 8c0 3 2.5 5.25 4.75 5.25S14.75 11 14.75 8q0-.75-.2-1.4M10 13.25l-1 1.25h2zM10 14.5c0 1.2-1 1.4-1 2.75",
    move: { all: { use: "nudge", y: -2 } },
  },
  "table-tennis": {
    also: "ping pong paddle bat racket",
    d: {
      blade: "M5.1 9.33A5 5 0 1 1 7.92 12.15",
      grip: "M5.1 9.33L2.75 11.68a1 1 0 0 0 0 1.41l1.41 1.41a1 1 0 0 0 1.41 0l2.35-2.35",
      edge: "M5.32 5.19l6.74 6.74",
      ball: "M13.6 15.4a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0",
    },
    move: {
      blade: { use: "swing", turn: -16, origin: "3.9px 13.4px" },
      grip: { use: "swing", turn: -16, origin: "3.9px 13.4px" },
      edge: { use: "swing", turn: -16, origin: "3.9px 13.4px" },
      ball: { use: "nudge", y: -2 },
    },
  },
  archery: {
    also: "bow arrow shoot aim hunt",
    d: {
      limbs: "M7 3c3 1.25 5 3.75 5 7s-2 5.75-5 7",
      string: "M7 3L3.5 10 7 17",
      arrow: "M3.5 10h13M14.25 7.75L16.5 10l-2.25 2.25",
    },
    move: { arrow: { use: "draw" } },
  },
  skateboard: {
    also: "skate ollie trick skatepark board",
    d: {
      deck: "M2.75 6.5C4 9 5 9.75 6.5 9.75h7c1.5 0 2.5-.75 3.75-3.25",
      back: "M5.75 13.5a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0",
      front: "M12.75 13.5a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0",
    },
    offset: [0, 0.4],
    move: {
      deck: { use: "ollie", origin: "6.5px 13.5px" },
      back: { use: "ollie", origin: "6.5px 13.5px" },
      front: { use: "ollie", origin: "6.5px 13.5px" },
    },
  },
  whistle: {
    also: "referee coach blow sport foul start",
    d: {
      body: "M2.5 8H12a4.75 4.75 0 1 1-4.65 3.75H2.5z",
      pea: "M11.4 12.75a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0",
      sound: "M10 5V3M13.75 5.25L15.25 3.5",
    },
    offset: [-0.1, 0.25],
    move: { body: { use: "shake" }, pea: { use: "shake" }, sound: { use: "draw-late", delay: 150 } },
  },
  "party-popper": {
    also: "celebrate congratulations confetti event tada",
    d: {
      cone: "M3 17l3.25-9 5.75 5.75z",
      curl: "M9.25 6c.75-1 .5-2-.25-2.75",
      ray: "M11.5 9c.5-2 2-3.25 4.5-3.5",
      wave: "M14 12.25c1-.75 2-.75 3 .25",
      dots: "M12.75 3v.01M16.75 9v.01",
    },
    move: {
      cone: { use: "nudge", x: -0.75, y: 0.75 },
      curl: { use: "draw-late", delay: 80 },
      ray: { use: "draw-late", delay: 80 },
      wave: { use: "draw-late", delay: 80 },
      dots: { use: "draw-late", delay: 200 },
    },
  },
  kite: {
    also: "fly wind play outdoors summer",
    d: { sail: "M16.5 3.5V11l-10 2.5L9 3.5z", spar: "M16.5 3.5l-10 10", tail: "M6.35 13.5c-2.4 0-1 3.5-3.5 3.5" },
    offset: [-0.25, 0.25],
    move: {
      sail: { use: "nudge", x: 0.75, y: -0.75 },
      spar: { use: "nudge", x: 0.75, y: -0.75 },
      tail: { use: "wag", origin: "6.5px 13.5px" },
    },
  },
  "tennis-racket": {
    also: "sport court serve match club",
    d: {
      racket: "M17.12 6.61A6.25 6.25 0 1 1 14.89 3.67M6.83 13.17L2.75 17.25",
      strings: "M9.35 2.8v11.9M13.15 2.8v11.9M5.3 6.85h11.9M5.3 10.65h11.9",
    },
    move: { racket: { use: "stroke", origin: "2.75px 17.25px" }, strings: { use: "stroke", origin: "2.75px 17.25px" } },
  },
  golf: {
    also: "flag hole green putt course club",
    d: { pole: "M7.5 14.9V3", cloth: "M7.5 3l7.5 3-7.5 3", green: "M3 16.75q7-4 14 0", ball: "M13.25 12v.01" },
    move: { cloth: { use: "wave", origin: "7.5px 6px" }, ball: { use: "putt" } },
  },
  bowling: {
    also: "skittle pin ball alley strike game",
    d: {
      pin: "M7.800 3.6C9 4.6 8.8 6 8.2 7.4c-.5 1.3 1.6 2.800 1.6 5.6 0 1.800-.5 3-1.1 4H4.8c-.6-1-1.100-2.200-1.100-4 0-2.800 2.100-4.300 1.600-5.6C4.3 5 4.800 3 6.700 3",
      ball: "M11.5 14a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
    },
    offset: [0.5, 0],
    move: { pin: { use: "knock", origin: "4.8px 17px" }, ball: { use: "roll-bowling" } },
  },
  "boxing-glove": {
    also: "fight punch boxing gym sport",
    d: {
      mitt: "M15.200 5.200C15.700 6 16 6.900 16 8c0 2.500-1.500 4-2.500 5.500h-6C5.500 12.500 3.500 11 3.500 9.500c0-1.800 2-2 3-.5V7.500C6.500 4.500 8.500 3 11 3c.9 0 1.700.2 2.400.6",
      thumb: "M6.500 9q.5 1.500 2.500 1.500",
      cuff: "M7.500 13.500V17h6v-3.500",
    },
    offset: [-0.25, 0],
    move: { mitt: { use: "punch" }, thumb: { use: "punch" }, cuff: { use: "punch" } },
  },
  "ice-skate": {
    also: "skating rink winter hockey blade",
    d: {
      boot: "M10.500 4.500V7l4 1.500c1.300.6 2 1.700 2 3.500h-12V3h5",
      posts: "M7 12v4.500M13.500 12v4.500",
      blade: "M3.500 16.500h11.750a1.750 1.750 0 0 0 1.750-1.750",
    },
    offset: [0.25, -0.25],
    move: { boot: { use: "glide" }, posts: { use: "glide" }, blade: { use: "glide" } },
  },
  darts: {
    also: "dartboard throw bullseye pub game",
    d: { board: "M15.800 9.200a6.500 6.500 0 1 1-4.800-4.700", dart: "M9 11l7-7M14 6V3M14 6h3" },
    offset: [-0.25, -0.25],
    move: { dart: { use: "throw" }, board: { use: "thud-darts" } },
  },
  "spinning-top": {
    also: "toy spin whirl childhood balance",
    d: {
      body: "M16.400 9.500L10 16.500 3.500 9c0-2 2.500-3.200 6.500-3.200 1.300 0 2.500.1 3.500.4",
      band: "M3.500 9q6.500 2.500 13 .5",
      stem: "M10 5.800V2.800",
    },
    offset: [0, -0.4],
    move: {
      body: { use: "wobble", origin: "10px 16.5px" },
      band: { use: "wobble", origin: "10px 16.5px" },
      stem: { use: "wobble", origin: "10px 16.5px" },
    },
  },
  firework: {
    also: "celebrate party event new year festival",
    d: {
      burst: "M10 6.500V3M12.500 7.500Q14.500 5.500 17 6.500M7.500 7.500Q5.500 5.500 3 6.500M12.500 10.500q2.500.5 3 3.500M7.500 10.500q-2.500.5-3 3.500",
      trail: "M10 17v-5",
    },
    move: { burst: { use: "grow", origin: "10px 8.5px", delay: 200 }, trail: { use: "draw" } },
  },
  slide: {
    also: "playground park children fun",
    d: {
      ladder: "M3.500 17V7M8 17V7M3.500 10.500H8M3.500 14H8",
      chute: "M3.500 7H8c4 0 4 8.500 9 8.500",
      kid: "M9.500 4v.01",
    },
    move: { ladder: { use: "draw" }, chute: { use: "draw" }, kid: { use: "ride", delay: 250 } },
  },
};
