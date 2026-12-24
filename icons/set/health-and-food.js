// Health and food. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Health and food";
export default {
  pulse: {
    also: "health heart",
    d: "M3 10h3l2.25-5.5 3.5 11L14 10h3",
    move: { all: { use: "draw" } },
  },
  "first-aid": {
    also: "medical health",
    d: {
      bag: "M7.25 6V5a2 2 0 0 1 2-2h1.5a2 2 0 0 1 2 2v1M16.4 7.2q.6.7.6 1.8v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h7.25",
      cross: "M10 9v4.5M7.75 11.25h4.5",
    },
    move: { bag: { use: "thump" }, cross: { use: "thump" } },
  },
  pill: {
    also: "medicine",
    d: {
      one: "M12.3 12.3l2.75-2.75a3.25 3.25 0 0 0 .75-3.41M14.38 4.44a3.25 3.25 0 0 0-3.93.51L7.7 7.7",
      two: "M12.3 12.3l-2.75 2.75a3.25 3.25 0 0 1-4.6-4.6L7.7 7.7z",
    },
    move: { one: { use: "nudge", x: 1.25, y: -1.25 }, two: { use: "nudge", x: -1.25, y: 1.25 } },
  },
  coffee: {
    also: "drink cup break",
    d: {
      cup: "M10.5 8H4v4.5a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4V8M14 9.25h.9a2.1 2.1 0 0 1 0 4.2h-1",
      one: "M7.25 5.5V3",
      two: "M10.75 5.5V3",
    },
    move: {
      cup: { use: "squeeze", origin: "10px 16.5px" },
      one: { use: "draw" },
      two: { use: "draw-late", delay: 80 },
    },
  },
  meal: {
    also: "food eat restaurant",
    d: { fork: "M3.5 3v4a3 3 0 0 0 6 0V3M6.5 3v14", knife: "M16.5 17V3c-2.25.9-3.75 3.75-3.75 6.75v2h3.75" },
    move: { fork: { use: "nudge", y: -1.5 }, knife: { use: "nudge", y: 1.5 } },
  },
  stethoscope: {
    also: "doctor medical clinic",
    d: {
      ears: "M4.5 3H3.25v4.75a4 4 0 0 0 8 0V3H10",
      tube: "M7.25 11.75v1.5a4 4 0 0 0 8 0V11",
      chest: "M13.25 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    move: { tube: { use: "draw" } },
  },
  syringe: {
    also: "injection vaccine needle",
    d: {
      barrel: "M10.73 5.73L4.73 11.73 8.27 15.27 14.27 9.27zM7.75 8.75L9.25 10.25",
      needle: "M6.5 13.5L3.5 16.5",
      plunger: "M12.5 7.5l3-3M13.75 2.75l3.5 3.5",
    },
    offset: [0.4, -0.4],
    move: {
      barrel: { use: "nudge", x: -1.25, y: 1.25 },
      needle: { use: "nudge", x: -1.25, y: 1.25 },
      plunger: { use: "nudge", x: -1.25, y: 1.25 },
    },
  },
  tooth: {
    also: "dentist dental",
    d: "M12.3 4c.5-.3.95-.5 1.45-.5 1.75 0 3 1.5 3 3.75 0 2-.9 2.9-1.3 4.75-.5 2.4-.7 4.75-2 4.75-1.5 0-1.2-4.5-3.45-4.5s-1.95 4.5-3.45 4.5c-1.3 0-1.5-2.35-2-4.75-.4-1.85-1.3-2.75-1.3-4.75 0-2.25 1.25-3.75 3-3.75 1.25 0 2.25 1 3.75 1",
    move: { all: { use: "draw" } },
  },
  flask: {
    also: "lab test chemistry experiment",
    d: {
      glass: "M8 3v4.75L3.9 14.5A1.65 1.65 0 0 0 5.3 17h9.4a1.65 1.65 0 0 0 1.4-2.5l-1.8-2.95M12 7.75V3M6.75 3h6.5",
      line: "M6.1 12.75h5.4",
    },
    move: { glass: { use: "shake" }, line: { use: "draw" } },
  },
  microscope: {
    also: "lab science research",
    d: { tube: "M5 2.750h4v6.500H5zM7 9.250v1", arm: "M9 5a6 6 0 0 1 4 11.750M3.500 13.250h6.500M3 16.750h13" },
    move: { tube: { use: "nudge", y: 1.25 } },
  },
  dna: {
    also: "genetics biology",
    d: { one: "M6 2.75c0 4.75 8 9.75 8 14.5", two: "M14 2.75c0 4.75-8 9.75-8 14.5", rungs: "M7 5.5h6M7 14.5h6" },
    move: { one: { use: "mirror" }, two: { use: "mirror" }, rungs: { use: "mirror" } },
  },
  hospital: {
    also: "clinic medical",
    d: { walls: "M16 7v10M4 17V3h9M2.75 17h14.5", cross: "M10 6.5v6M7 9.5h6" },
    move: { walls: { use: "draw" }, cross: { use: "thump", delay: 150, origin: "10px 9.5px" } },
  },
  "room-service": {
    also: "hotel concierge bell cloche food",
    d: {
      dome: "M3.75 13.5a6.25 6.25 0 0 1 9.5-5.35M15.1 9.85a6.2 6.2 0 0 1 1.15 3.65M10 7.25V5.25M8.5 5.25h3",
      tray: "M2.75 13.5h14.5M5 16.5h10",
    },
    offset: [0, 0.9],
    move: { dome: { use: "nudge", y: -1.5 } },
  },
  bandage: {
    also: "plaster injury heal wound",
    d: "M4 10.9L10.9 4A3.6 3.6 0 0 1 16 9.1L9.1 16A3.6 3.6 0 0 1 4 10.9zM8.75 11.25v.01M11.25 8.75v.01",
    move: { all: { use: "press" } },
  },
  "heart-pulse": {
    also: "health rate cardio beat",
    d: {
      heart: "M13.3 3.97A3.7 3.7 0 0 0 10 6a3.7 3.7 0 0 0-7 1.7c0 3.2 3.2 6 7 8.8 3.8-2.8 7-5.6 7-8.8a3.7 3.7 0 0 0-.5-1.88",
      line: "M5.75 9.75h2L9 7.75l1.75 4 1.25-2h2.25",
    },
    move: { line: { use: "draw" } },
  },
  dumbbell: {
    also: "gym fitness exercise weight",
    d: "M6.5 4.75v10.5M13.5 4.75v10.5M3 7.5v5M17 7.5v5M3 10h14",
    move: { all: { use: "press" } },
  },
  sleep: {
    also: "snooze night rest zzz",
    d: { big: "M4 9.5h5.5L4 16.5h5.5", small: "M12 3.5h4.25L12 9h4.25" },
    move: { big: { use: "nudge", y: -1 }, small: { use: "nudge", x: 1, y: -1, delay: 80 } },
  },
  wine: {
    also: "drink bar alcohol",
    d: { glass: "M6 3h8l.4 3.5a4.4 4.4 0 0 1-8.8 0zM10 11v6M7 17h6", level: "M5.9 6.75h8.2" },
    move: {
      glass: { use: "swing", turn: 12, origin: "10px 17px" },
      level: { use: "swing", turn: 12, origin: "10px 17px" },
    },
  },
  beer: {
    also: "drink bar pub",
    d: {
      mug: "M4 7.5h8.5M4 7.5V15a2 2 0 0 0 2 2h4.5a2 2 0 0 0 2-2V7.5",
      handle: "M12.5 9.5h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-2",
      foam: "M4 7.5c-1.3-.5-1.2-3 .9-3.2.4-1.9 3.4-2.3 4.6-.4 1.7-1.2 3.8.2 3 3.6",
    },
    offset: [0.2, -0.1],
    move: { foam: { use: "froth", origin: "10px 8px" } },
  },
  cake: {
    also: "birthday celebrate dessert party",
    d: {
      cake: "M4 17v-6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6M2.75 17h14.5M4 12.5c1 1.2 2 1.2 3 0s2-1.2 3 0 2 1.2 3 0 2-1.2 3 0M10 9V6.75",
      flame: "M10 4.75c-.75-.7-.6-1.4 0-2.25.6.85.75 1.55 0 2.25z",
    },
    move: { cake: { use: "wobble", origin: "10px 17px" }, flame: { use: "wobble", origin: "10px 17px" } },
  },
  pizza: {
    also: "slice fast food",
    d: {
      slice: "M16.75 5.75L10 17.25 3.25 5.75C5.5 4.25 8 3.5 10.5 3.6",
      crust: "M5.25 9.1c2.9-1.7 6.6-1.7 9.5 0",
      topping: "M10 11.75v.01",
    },
    offset: [0, 0.3],
    move: {
      slice: { use: "tip", origin: "10px 17px" },
      crust: { use: "tip", origin: "10px 17px" },
      topping: { use: "tip", origin: "10px 17px" },
    },
  },
  burger: {
    also: "fast food lunch",
    d: {
      top: "M16.5 7.5h-13a5 4.5 0 0 1 5-4.5h3c1 0 1.9.25 2.65.7",
      middle: "M3 10.75q1.75.8 3.5 0t3.5 0 3.5 0 3.5 0",
      low: "M3.5 14h13v.5a2.75 2.75 0 0 1-2.75 2.75h-7.5A2.75 2.75 0 0 1 3.5 14.5z",
    },
    offset: [0, 0.1],
    move: { top: { use: "nudge", y: -1.25 }, middle: { use: "slosh", origin: "10px 10.75px" } },
  },
  cherries: {
    also: "fruit fresh sweet",
    d: "M3.5 14a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0 -5.5 0M10.75 13a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0 -5.5 0M6.5 11.25C7 8 9 5 13 3c-.25 2.5 0 5 .5 7.25",
    move: { all: { use: "swing", turn: 9, origin: "13px 3px" } },
  },
  "ice-cream": {
    also: "dessert sweet summer",
    d: "M5.5 9.25a4.5 4.5 0 0 1 9 0M4.75 9.25h10.5M6 9.25l4 8 4-8",
    offset: [0, 1],
    move: { all: { use: "swing", turn: 9, origin: "10px 17px" } },
  },
  bottle: {
    also: "drink water milk",
    d: {
      glass: "M8.25 2.75h3.5v3.5l1.5 2A3 3 0 0 1 14 10v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5a3 3 0 0 1 .75-1.75l1.5-2z",
      label: "M6 10.5h8M6 14h8",
    },
    move: { label: { use: "draw" } },
  },
  "chef-hat": {
    also: "cook kitchen restaurant",
    d: "M6 12v5h8v-5M6 12a3.1 3.1 0 0 1-.4-6 4.5 4.5 0 0 1 8.8 0 3.1 3.1 0 0 1-.4 6M6 14h8",
    move: { all: { use: "puff" } },
  },
  egg: {
    also: "crack shell breakfast hatch protein",
    d: {
      shell: "M10 3c2.75 0 4.75 4.75 4.75 8.5C14.75 14.75 12.75 17 10 17s-4.75-2.25-4.75-5.5C5.25 7.75 7.25 3 10 3z",
      crack: "M5.4 9.75l2.3 1.5L10 9.75l2.3 1.5 2.3-1.5",
    },
    move: { shell: { use: "wobble", origin: "10px 17px" }, crack: { use: "wobble", origin: "10px 17px" } },
  },
  bread: {
    also: "loaf bakery bake toast grocery",
    d: {
      loaf: "M16.25 7.25C17 7.9 17.25 8.6 17.25 9.25c0 1-.75 1.75-1.75 2V14a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 14v-2.75c-1-.25-1.75-1-1.75-2C2.75 6.75 6 5 10 5c1.3 0 2.5.2 3.5.5",
      cuts: "M7 8.5L8.25 11M10.25 8.25l1.25 2.5M13.5 8.5l.75 1.5",
    },
    offset: [0, 0.25],
    move: { loaf: { use: "squeeze", origin: "10px 15.5px" }, cuts: { use: "squeeze", origin: "10px 15.5px" } },
  },
  apple: {
    also: "fruit healthy fresh diet grocery",
    d: {
      fruit: "M10 6.75C8.5 5.5 3.75 5.25 3.75 10.5c0 3.25 2.25 6.5 4.25 6.5.75 0 1.25-.5 2-.5s1.25.5 2 .5c2 0 4.25-3.25 4.25-6.5 0-2-.75-3.25-1.75-3.9",
      stalk: "M10 6.75c0-1.75.5-3 1.75-3.75",
    },
    move: {
      fruit: { use: "swing", turn: 14, origin: "11.75px 3px" },
      stalk: { use: "swing", turn: 14, origin: "11.75px 3px" },
    },
  },
  carrot: {
    also: "vegetable veg fresh grocery vegetarian",
    d: {
      root: "M3 17c1-3.5 3.5-8 6.5-10.5a2.83 2.83 0 0 1 4 4C11 13.5 6.5 16 3 17z",
      cuts: "M6.2 10.27l2 2",
      leaves: "M13.5 6.5c-.75-1.25-.5-2.75.5-3.75M13.5 6.5c1.25-.75 2.75-.5 3.75.5",
    },
    move: {
      root: { use: "wobble", origin: "5px 15px" },
      cuts: { use: "wobble", origin: "5px 15px" },
      leaves: { use: "wobble", origin: "5px 15px" },
    },
  },
  noodles: {
    also: "ramen pasta bowl chopsticks asian soup takeaway",
    d: {
      bowl: "M15 11H3c0 3.5 3 6 7 6s7-2.5 7-6",
      sticks: "M10 11l5-8M13.5 11L17 5.4",
      steam: "M6 8c-1.3-1.3 1.3-2.7 0-4.5",
    },
    move: { sticks: { use: "swing", turn: 7, origin: "11.75px 11px" }, steam: { use: "draw" } },
  },
  cheese: {
    also: "dairy wedge deli grocery",
    d: {
      wedge: "M3 10.5L13.5 4c2 .75 3 2.25 3.4 3.75M17 10.5v6h-4a2.25 2.25 0 0 0-4.5 0H3v-6h14",
      hole: "M6 13.5v.01",
    },
    offset: [0, 0.25],
    move: { wedge: { use: "tip", origin: "3px 16.5px" }, hole: { use: "tip", origin: "3px 16.5px" } },
  },
  lungs: {
    also: "breathe breathing respiratory chest pulmonary",
    d: {
      pipe: "M10 3v6l-2 1.75M10 9l2 1.75",
      left: "M8 10.75V15a1.5 1.5 0 0 1-1 1.4l-2 .6a1.5 1.5 0 0 1-2-1.4v-2.6C3 10 4.75 6.5 6.5 6.5S8 8 8 10.75z",
      right: "M12 10.75V15a1.5 1.5 0 0 0 1 1.4l2 .6a1.5 1.5 0 0 0 2-1.4v-2.6C17 10 15.25 6.5 13.5 6.5S12 8 12 10.75z",
    },
    move: {
      pipe: { use: "scale", scale: 1.1 },
      left: { use: "scale", scale: 1.1 },
      right: { use: "scale", scale: 1.1 },
    },
  },
  ear: {
    also: "hear hearing listen audiology deaf sound",
    d: {
      outer: "M6 8c0-2.8 2-5 4.75-5S15.5 5.2 15.5 8c0 2-1 3-2 4s-1.25 1.75-1.5 2.75C11.6 16.2 10.7 17 9.25 17 7.75 17 6.75 16 6.5 14.75",
      inner: "M9 8.5a1.75 1.75 0 0 1 3.5 0c0 1.7-1.9 1.7-1.6 3.5",
    },
    offset: [0.75, 0],
    move: { outer: { use: "draw" }, inner: { use: "draw-late", delay: 180 } },
  },
  bone: {
    also: "skeleton orthopaedic fracture anatomy joint dog treat",
    d: "M6.99 10.88L10.88 6.99A2 2 0 1 1 14.21 5.79A2 2 0 1 1 13.01 9.12L9.12 13.01A2 2 0 1 1 5.79 14.21A2 2 0 1 1 6.99 10.88z",
    move: { all: { use: "turn", turn: 180 } },
  },
  "medicine-bottle": {
    also: "pharmacy prescription drug tablets vitamins supplement jar",
    d: {
      cap: "M7.250 2.750h5.500a1 1 0 0 1 1 1v2.500h-7.500v-2.500a1 1 0 0 1 1-1z",
      jar: "M6.250 6.250A1.500 1.500 0 0 0 4.750 7.750v8a1.500 1.500 0 0 0 1.500 1.500h7.500a1.500 1.500 0 0 0 1.500-1.500v-8a1.500 1.500 0 0 0-1.500-1.500z",
      sign: "M10 9.500v4.500M7.750 11.750h4.500",
    },
    move: { cap: { use: "shake" }, jar: { use: "shake" }, sign: { use: "shake" } },
  },
  banana: {
    also: "fruit peel yellow potassium snack",
    d: "M16.43 9.58C15.7 13.5 12.4 16.75 7.5 16.75c-2 0-3.75-.75-4.75-2V12.5c5.5.5 10-2.5 11.25-7V2.75h2.25V5.5",
    offset: [-0.25, -0.25],
    move: { all: { use: "swing", turn: -14, origin: "10px 16px" } },
  },
  pear: {
    also: "fruit fresh orchard juicy",
    d: "M12.25 7.25C13 8 12.75 9 13.75 10.25C15.75 12.5 15 17 10 17C5 17 4.25 12.5 6.25 10.25C7.75 8.5 6.75 5.5 10 5.5V3M10 5.5Q11 3 13.75 3",
    move: { all: { use: "swing", turn: 12, origin: "10px 15px" } },
  },
  strawberry: {
    also: "fruit berry sweet jam dessert",
    d: "M10 8.25C11.75 6.5 16.5 6.75 16 10.5C15.5 13.5 12.25 17 10 17C7.75 17 4.5 13.5 4 10.5C3.5 6.75 8.25 6.5 10 8.25V3M10 8.25Q9 5 5.5 4.25M10 8.25Q11 5 14.5 4.25M7.25 11v.01M12.75 11v.01M10 13.5v.01",
    move: { all: { use: "swing", turn: 11, origin: "10px 3px" } },
  },
  watermelon: {
    also: "fruit slice summer melon fresh",
    d: {
      slice: "M11.8 6L17 13.5Q10 19.5 3 13.5L10 3",
      rind: "M4.75 10.85Q10 15.9 15.25 10.85",
      seeds: "M10 7.5v.01M10 10.25v.01",
    },
    offset: [0, -0.25],
    move: {
      slice: { use: "swing", turn: 12, origin: "10px 16px" },
      rind: { use: "swing", turn: 12, origin: "10px 16px" },
      seeds: { use: "swing", turn: 12, origin: "10px 16px" },
    },
  },
  chilli: {
    also: "pepper spicy hot chili sauce",
    d: {
      body: "M15.5 9.5C15.5 14 9.5 17.5 3.5 15.5C7.25 14.25 9 12 9.25 9.5Q9.75 6.25 13 6.5",
      stem: "M13 6.5Q12.75 3.75 16 3",
    },
    move: {
      body: { use: "swing", turn: 13, origin: "14px 4px" },
      stem: { use: "swing", turn: 13, origin: "14px 4px" },
    },
  },
  croissant: {
    also: "bakery pastry breakfast bread cafe",
    d: {
      middle: "M13.25 9C13.5 10.25 13.25 11.75 12.75 13H7.25C6 9 7 5.5 10 5.5Q11 5.5 11.75 6",
      left: "M6.75 8C4 9 2.5 11.5 3 15Q5 13 7.25 13",
      right: "M13.25 8C16 9 17.5 11.5 17 15Q15 13 12.75 13",
    },
    offset: [0, 0.25],
    move: {
      middle: { use: "toast", origin: "10px 15px" },
      left: { use: "toast", origin: "10px 15px" },
      right: { use: "toast", origin: "10px 15px" },
    },
  },
  doughnut: {
    also: "donut bakery sweet dessert snack",
    d: {
      ring: "M17 10A7 7 0 1 1 10 3C10 4.75 11.25 5.5 12.75 5C12.75 6.75 13.75 7.75 15.25 7.25C14.75 8.75 15.5 9.75 17 10",
      hole: "M7.75 10.5a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0-4.5 0",
    },
    move: { ring: { use: "turn", turn: 360 }, hole: { use: "turn", turn: 360 } },
  },
  lemon: {
    also: "citrus lime fruit sour juice",
    d: "M14.91 6.56C16.23 9.3 15.33 12.38 12.87 14.1C10 16.1 6.81 15.9 5.09 13.44C3.36 10.98 4.27 7.91 7.13 5.9C8.77 4.76 10.43 4.51 11.82 4.76M14.91 6.56L16.76 5.27M5.09 13.44L3.24 14.73",
    move: { all: { use: "squeeze" } },
  },
  taco: {
    also: "mexican food tortilla wrap street",
    d: {
      shell: "M3 16C3 12 6 9.75 10 9.75C14 9.75 17 12 17 16Z",
      filling: "M3.75 12.75C2 10.25 3.75 7.25 6.75 7.5C7 3.5 13 3.5 13.25 7.5C16.25 7.25 18 10.25 16.25 12.75",
    },
    move: {
      shell: { use: "swing", turn: -12, origin: "10px 16px" },
      filling: { use: "swing", turn: -12, origin: "10px 16px" },
    },
  },
  "milk-carton": {
    also: "dairy drink groceries",
    d: {
      box: "M15 11V15.75Q15 17.25 13.5 17.25H6.5Q5 17.25 5 15.75V7L7 2.75H13L15 7",
      fold: "M5 7H15",
      drop: "M10 9.75Q12 12 12 12.75A2 2 0 0 1 8 12.75Q8 12 10 9.75",
    },
    move: {
      box: { use: "tip", origin: "6px 17px" },
      fold: { use: "tip", origin: "6px 17px" },
      drop: { use: "tip", origin: "6px 17px" },
    },
  },
  "bubble-tea": {
    also: "boba pearl milk drink",
    d: {
      cup: "M4.5 7.5L6 16Q6.25 17 7.25 17H12.75Q13.75 17 14 16L15.5 7.5",
      lid: "M4 7.5H16",
      straw: "M10 7.5L12 3",
      one: "M8.5 14v.01",
      two: "M11.5 14v.01",
      three: "M10 11v.01",
    },
    move: {
      cup: { use: "wobble", origin: "10px 17px" },
      lid: { use: "wobble", origin: "10px 17px" },
      straw: { use: "wobble", origin: "10px 17px" },
      one: { use: "wobble", origin: "10px 17px" },
      two: { use: "wobble", origin: "10px 17px" },
      three: { use: "wobble", origin: "10px 17px" },
    },
  },
  "takeaway-box": {
    also: "takeout noodles delivery chinese food chopsticks order",
    d: {
      box: "M4.5 9H15.5L14 17H6Z",
      flaps: "M4.5 9L2.75 7M15.5 9L17.25 7",
      left: "M7.75 8.75L10.5 3",
      right: "M11.5 8.75L15 3.5",
    },
    move: {
      left: { use: "swing", turn: 12, origin: "7.75px 8.75px" },
      right: { use: "swing", turn: -9, origin: "11.5px 8.75px" },
    },
  },
  tomato: {
    also: "vegetable salad sauce ketchup fresh",
    d: {
      body: "M13.25 6.75C15.75 7.75 17 9.5 17 11.5C17 14.75 14 16.75 10 16.75C6 16.75 3 14.75 3 11.5C3 8.5 5.75 6.5 10 6.5",
      leaves: "M10 6.5V3M5.5 3.75Q9 3.25 10 6.5Q11 3.25 14.5 3.75",
    },
    offset: [0, -0.1],
    move: { body: { use: "squeeze", origin: "10px 16.75px" }, leaves: { use: "squeeze", origin: "10px 16.75px" } },
  },
  meditation: {
    also: "yoga calm mindfulness zen relax wellness",
    d: {
      head: "M7.75 5a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0-4.5 0",
      arms: "M3.75 13.5Q6.5 13 7 10.75Q10 9.25 13 10.75Q13.5 13 16.25 13.5",
      legs: "M3.75 13.5C1.75 17 6.5 17.5 10 15.25C13.5 17.5 18.25 17 16.25 13.5",
    },
    move: { head: { use: "nudge", y: -1.5 }, arms: { use: "nudge", y: -1.5 }, legs: { use: "nudge", y: -1.5 } },
  },
  "bathroom-scale": {
    also: "weigh body weight fitness diet",
    d: {
      plate: "M17 7V14.5Q17 17 14.5 17H5.5Q3 17 3 14.5V5.5Q3 3 5.5 3H13",
      dial: "M6 9.5Q10 4.5 14 9.5",
      needle: "M10 13L11.5 10.25",
    },
    move: { dial: { use: "draw" }, needle: { use: "weigh", origin: "10px 13px" } },
  },
};
