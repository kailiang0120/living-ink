// Home and kitchen. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Home and kitchen";
export default {
  kettle: {
    also: "boil tea hot water appliance jug pour",
    d: {
      body: "M12.5 4.25h-7L4.25 14h9.5L12.5 4.25M9 4.25V3",
      handle: "M13 7h1.75a2.75 2.75 0 0 1 0 5.500H13.55",
      spout: "M5.500 4.25L2.750 3.25",
      base: "M4.750 17h8.500",
    },
    move: {
      body: { use: "pour", origin: "4.25px 14px" },
      handle: { use: "pour", origin: "4.25px 14px" },
      spout: { use: "pour", origin: "4.25px 14px" },
    },
  },
  "frying-pan": {
    also: "skillet cook fry pancake flip recipe",
    d: {
      pan: "M12 11.5H2.75l.75 2a2.5 2.5 0 0 0 2.3 1.75h3.15a2.5 2.5 0 0 0 2.3-1.75l.75-2 5.25-1.5",
      cake: "M4.5 8.25c.25-3 5.75-3 6 0z",
    },
    offset: [0, 0.4],
    move: { cake: { use: "flip", origin: "7.5px 7.5px" } },
  },
  "cooking-pot": {
    also: "saucepan stew soup boil cook recipe",
    d: {
      pot: "M4.5 9h11v5a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 14z",
      handles: "M4.5 11.5h-2M15.5 11.5h2",
      lid: "M4.5 6h11M10 6V4",
    },
    offset: [0, 0.25],
    move: { lid: { use: "tip", origin: "4.5px 6px" } },
  },
  toaster: {
    also: "toast breakfast bread appliance",
    d: {
      body: "M5 9.5h10a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3.5a2 2 0 0 1 2-2z",
      toast: "M6 9.5V6.75A1.9 1.9 0 0 1 6.4 3h7.2a1.9 1.9 0 0 1 .4 3.75V9.5",
      lever: "M13.75 12.25v1.25",
    },
    move: { toast: { use: "toast", origin: "10px 9.5px" }, lever: { use: "nudge", y: 1 } },
  },
  blender: {
    also: "mixer smoothie juice liquidiser appliance",
    d: {
      jar: "M13 3H4.5l1.75 9h7.5l1.1-5.75",
      foot: "M6.25 12L5 17h10l-1.25-5",
      wave: "M7.75 7.75c1.5-1.5 3 1.5 4.5 0",
      knob: "M10 14.5v.01",
    },
    move: {
      jar: { use: "shake" },
      foot: { use: "shake" },
      wave: { use: "slosh", origin: "10px 7.75px" },
      knob: { use: "shake" },
    },
  },
  chair: {
    also: "seat furniture dining sit reservation",
    d: "M6.5 10.5V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v5.5M5 10.5h10a1.5 1.5 0 0 1 0 3H5a1.5 1.5 0 0 1 0-3zM6 13.5L5 17M14 13.5l1 3.5",
    move: { all: { use: "swing", turn: -8, origin: "5px 17px" } },
  },
  wardrobe: {
    also: "closet cupboard cabinet furniture storage bedroom",
    d: {
      frame: "M5.5 3h9A1.5 1.5 0 0 1 16 4.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 13.5v-9A1.5 1.5 0 0 1 5.5 3zM5.5 15v2M14.5 15v2M10 3v12",
      left: "M7 8v2",
      right: "M13 8v2",
    },
    move: { frame: { use: "draw" }, left: { use: "nudge", x: -0.75 }, right: { use: "nudge", x: 0.75 } },
  },
  broom: {
    also: "sweep clean cleaning housework tidy",
    d: "M10 2.75V10M7.25 10h5.5l2.75 7h-11zM8.25 17v-2.75M11.75 17v-2.75",
    move: { all: { use: "brush", origin: "10px 4px" } },
  },
  iron: {
    also: "ironing laundry press clothes steam housework",
    d: { body: "M5.5 6.5H11c3.5 0 6 3 6 7.5H3c0-2.5 1.75-4 4.5-4h5.5", steam: "M5.5 17v.01M10 17v.01M14.5 17v.01" },
    offset: [0, 1.75],
    move: { body: { use: "smooth" }, steam: { use: "light", delay: 120 } },
  },
  candle: {
    also: "flame light wax relax ambience",
    d: {
      flame: "M10 2.75c1.5 1.75 2.25 2.75 2.25 4a2.25 2.25 0 0 1-4.5 0c0-1.25.75-2.25 2.25-4z",
      wax: "M7.25 17v-6h5.5v6",
      plate: "M4.5 17h11",
    },
    move: { flame: { use: "grow", origin: "10px 9px" } },
  },
  doorbell: {
    also: "ring buzzer intercom visitor entry smart home",
    d: {
      panel: "M11 7v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2.5",
      slot: "M6 7.5h2",
      button: "M7 12.5v.01",
      near: "M13.75 7.5q1.5 2.5 0 5",
      far: "M16 5q2.75 5 0 10",
    },
    move: {
      button: { use: "beat", origin: "7px 12.5px" },
      near: { use: "draw-late", delay: 100 },
      far: { use: "draw-late", delay: 220 },
    },
  },
  thermostat: {
    also: "temperature heating cooling degrees climate smart home",
    d: {
      ring: "M17 8.2a7.25 7.25 0 1 1-3.2-4.3",
      two: "M6.6 8.5c.1-1.8 2.8-1.7 2.7 0C9.2 9.6 7.5 11 6.6 12.25h2.9",
      one: "M11.5 8.75l1.5-1.25v4.75",
    },
    move: { two: { use: "rise", rise: 2 }, one: { use: "rise", rise: 2, delay: 90 } },
  },
  teapot: {
    also: "tea brew pot drink afternoon",
    d: {
      body: "M10.5 6.75C13.75 6.75 16 9 16 12C16 14.5 14.5 16.5 13 16.5H8C6.5 16.5 5 14.5 5 12C5 9 7.25 6.75 10.5 6.75",
      rim: "M5.5 10H15.5",
      knob: "M10.5 6.75V4.25",
      spout: "M5.25 13.75C3.25 13.25 4 9.75 2.75 8.5",
      handle: "M15.5 10C18.25 10.75 17.75 14.75 14.25 14.75",
    },
    offset: [0.2, 0.4],
    move: {
      body: { use: "tip", origin: "8px 16px" },
      rim: { use: "tip", origin: "8px 16px" },
      knob: { use: "tip", origin: "8px 16px" },
      spout: { use: "tip", origin: "8px 16px" },
      handle: { use: "tip", origin: "8px 16px" },
    },
  },
  oven: {
    also: "bake roast stove cooker appliance",
    d: {
      case: "M16.5 7.5V14.5Q16.5 16.5 14.5 16.5H5.5Q3.5 16.5 3.5 14.5V5.5Q3.5 3.5 5.5 3.5H13",
      handle: "M7 7H13",
      loaf: "M6.5 13.5C6.5 8.5 13.5 8.5 13.5 13.5Z",
    },
    move: { case: { use: "draw" }, loaf: { use: "toast", origin: "10px 13.5px" } },
  },
  microwave: {
    also: "heat reheat appliance ding",
    d: {
      case: "M17 8V13.5Q17 15.5 15 15.5H5Q3 15.5 3 13.5V6.5Q3 4.5 5 4.5H13.5",
      window: "M6 7.5H11V12.5H6Z",
      keys: "M14 8.5v.01M14 12v.01",
    },
    move: { case: { use: "shake" }, window: { use: "shake" }, keys: { use: "shake" } },
  },
  "oven-glove": {
    also: "mitt oven mitten baking hot kitchen",
    d: {
      mitt: "M13.25 6C14.25 7 14.5 8.25 14.5 9.5V13.5H6.5V12C4.5 11 3 9.5 3.5 8.25C4.25 6.75 5.75 7.5 6.5 9V7C6.5 4.5 8.25 3 10.5 3",
      cuff: "M6.5 13.5V17H14.5V13.5",
    },
    offset: [-0.9, 0],
    move: {
      mitt: { use: "swing", turn: -14, origin: "10.5px 17px" },
      cuff: { use: "swing", turn: -14, origin: "10.5px 17px" },
    },
  },
  "rolling-pin": {
    also: "dough pastry baking flatten",
    d: {
      roll: "M5.58 10.53L10.53 5.58Q11.59 4.52 12.65 5.58L14.42 7.35Q15.48 8.41 14.42 9.47L9.47 14.42Q8.41 15.48 7.35 14.42L5.58 12.65Q4.52 11.59 5.58 10.53",
      ends: "M3.46 16.54L6.46 13.54M13.54 6.46L16.54 3.46",
    },
    move: { roll: { use: "roll" }, ends: { use: "roll" } },
  },
  toilet: {
    also: "bathroom wc restroom loo plumbing",
    d: {
      tank: "M4 10V3.5H8.5V10",
      bowl: "M4 10H8.5M16.5 10C16.5 13 14.5 14.5 12 14.5L13 17H6.5L7.25 14Q4 13 4 10",
      lid: "M8.5 10H16.5",
    },
    offset: [0.25, 0.25],
    move: { lid: { use: "swing", turn: -58, origin: "8.5px 10px" } },
  },
  curtains: {
    also: "drapes blinds window decor",
    d: {
      rod: "M3 3.5H17",
      left: "M8.5 3.5Q8.5 9 5.5 11.5Q7.75 13.5 8 16.5H4V3.5",
      right: "M11.5 3.5Q11.5 9 14.5 11.5Q12.25 13.5 12 16.5H16V3.5",
    },
    move: { left: { use: "drawback", origin: "4px 3.5px" }, right: { use: "drawback", origin: "16px 3.5px" } },
  },
  cot: {
    also: "crib baby nursery bed infant",
    d: "M4 3.5V14.75M16 3.5V14.75M4 7H16M4 12.5H16M8 7V12.5M12 7V12.5M3 14Q10 19 17 14",
    move: { all: { use: "swing", turn: 9, origin: "10px 10px" } },
  },
  radiator: {
    also: "heating heater warm",
    d: {
      fins: "M3.5 10.5a2.15 2.15 0 0 1 4.33 0a2.17 2.17 0 0 1 4.34 0a2.15 2.15 0 0 1 4.33 0V15H3.5ZM7.83 10.5V15M12.17 10.5V15",
      feet: "M5.5 15V17M14.5 15V17",
      one: "M7.75 5.5C6.5 4.75 9 3.75 7.75 3",
      two: "M12.25 5.5C11 4.75 13.5 3.75 12.25 3",
    },
    move: { fins: { use: "draw" }, one: { use: "rise", rise: 1.25 }, two: { use: "rise", rise: 1.25, delay: 120 } },
  },
  "air-conditioner": {
    also: "ac cooling aircon hvac climate",
    d: {
      unit: "M17 6.5V9Q17 10.5 15.5 10.5H4.5Q3 10.5 3 9V5Q3 3.5 4.5 3.5H13.5",
      vent: "M6 7.5H14",
      left: "M6.5 13.5Q6.5 15.5 4.5 16.5",
      mid: "M10 13.5V16.5",
      right: "M13.5 13.5Q13.5 15.5 15.5 16.5",
    },
    move: {
      unit: { use: "draw" },
      left: { use: "draw-late", delay: 180 },
      mid: { use: "draw-late", delay: 180 },
      right: { use: "draw-late", delay: 180 },
    },
  },
  fireplace: {
    also: "hearth fire cosy chimney warm",
    d: {
      mantel: "M2.5 3.5H17.5",
      sides: "M3.75 3.5V16.5M16.25 3.5V16.5",
      flame: "M10 7.5C10.5 10 13 10.75 13 13.5A3 3 0 0 1 7 13.5Q7 11.75 8.25 10.5Q8.5 12 9.5 12C10.25 10.75 9.5 9 10 7.5Z",
    },
    move: { flame: { use: "flicker", origin: "10px 16.5px" } },
  },
  mirror: {
    also: "reflection glass hall bathroom dressing look",
    d: { frame: "M12.4 3.95A4.5 4.5 0 0 0 5.5 7.75V17h9V7.2M3.5 17h13", glint: "M8.5 12.75l3-3" },
    offset: [0, 0.25],
    move: { frame: { use: "draw" }, glint: { use: "nudge", x: 0, y: -2 } },
  },
};
