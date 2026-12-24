// Buildings and industry. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Buildings and industry";
export default {
  warehouse: {
    also: "storage depot garage",
    d: { roof: "M12.5 5.05L10 3.5 3 8v9M17 17V8l-2-1.3", door: "M6.5 17v-6.5h7V17M6.5 13.75h7" },
    move: { door: { use: "unroll", origin: "10px 10.5px" } },
  },
  factory: {
    also: "manufacturing plant production industry",
    d: { walls: "M16.5 7v10H3V8.5L7.5 11V8.5L12 11V3h4.5", low: "M7.5 14v.01M12 14v.01" },
    move: { walls: { use: "draw" }, low: { use: "light", delay: 200 } },
  },
  crane: {
    also: "construction building site port",
    d: { tower: "M6.75 17V3L15 6M6.75 3L3.5 6M3 6h14M4.25 17h5", hook: "M14 6v5a1.75 1.75 0 1 1-1.75 1.75" },
    move: { hook: { use: "unroll", origin: "14px 6px" } },
  },
  lift: {
    also: "elevator floors",
    d: {
      doors: "M4 17V8.5h12V17M10 8.5V17M2.5 17h15",
      up: "M4 5.25L6.25 3l2.25 2.25",
      down: "M11.5 3l2.25 2.25L16 3",
    },
    move: { up: { use: "nudge", y: -0.5 }, down: { use: "nudge", y: 0.75 } },
  },
  stock: {
    also: "inventory boxes goods pallet",
    d: { base: "M3 10h14v7H3zM10 10v7", upper: "M6 10V3h8v7", tape: "M10 3v3" },
    move: { upper: { use: "nudge", y: -1.5 }, tape: { use: "nudge", y: -1.5 } },
  },
  forklift: {
    also: "warehouse logistics",
    d: {
      truck: "M3 8.750h8.500v3.750H3zM4.500 8.750V3.500h4l2.750 5.250M14.500 2.750v13.750",
      wheels: "M4.250 16.250a.750.750 0 1 0 1.500 0 .750.750 0 1 0-1.500 0M9 16.250a.750.750 0 1 0 1.500 0 .750.750 0 1 0-1.500 0",
      fork: "M14.500 14.750h3",
    },
    offset: [0.25, 0],
    move: { truck: { use: "glide" }, wheels: { use: "glide" }, fork: { use: "glide" } },
  },
  "hard-hat": {
    also: "helmet safety construction builder",
    d: "M4 15v-4a6 6 0 0 1 4-5.65M12 5.35A6 6 0 0 1 16 11v4M8 9.5V4.5h4v5M2.750 15h14.500",
    offset: [0, -0.25],
    move: { all: { use: "tip", origin: "10px 15px" } },
  },
  weight: {
    also: "kg mass heavy load",
    d: "M12.5 7.5h1.1a1.5 1.5 0 0 1 1.45 1.15l1.6 6.5A1.5 1.5 0 0 1 15.2 17H4.8a1.5 1.5 0 0 1-1.45-1.85l1.6-6.5A1.5 1.5 0 0 1 6.4 7.5H10M7.75 5.25a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0",
    move: { all: { use: "press" } },
  },
  ruler: {
    also: "measure size length dimensions",
    d: {
      ruler: "M17.5 8.5v4A1.5 1.5 0 0 1 16 14H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 6h10",
      one: "M6.25 14v-3.5",
      two: "M10 14v-4",
      three: "M13.75 14v-3.5",
    },
    move: {
      ruler: { use: "draw" },
      one: { use: "draw-late", delay: 180 },
      two: { use: "draw-late", delay: 260 },
      three: { use: "draw-late", delay: 340 },
    },
  },
  sofa: {
    also: "furniture couch living room",
    d: {
      back: "M5 9V6.5A2.5 2.5 0 0 1 7.5 4H11M13.75 4.35A2.5 2.5 0 0 1 15 6.5V9",
      seat: "M6.5 12.25h7V11A1.75 1.75 0 0 1 17 11v3a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14v-3a1.75 1.75 0 0 1 3.5 0zM5.5 15.5V17M14.5 15.5V17",
    },
    offset: [0, 0.5],
    move: { back: { use: "nudge", y: -1.25 } },
  },
  fan: {
    also: "ventilation air cooling",
    d: {
      blades: "M10 10C7.2 7.4 6.6 2.75 10 2.75S12.8 7.4 10 10M10 10C13.65 8.88 17.98 10.68 16.28 13.62S10.85 13.72 10 10M10 10C9.15 13.72 5.42 16.57 3.72 13.63S6.35 8.88 10 10",
    },
    offset: [0, -1.2],
    move: { blades: { use: "turn", turn: 360 } },
  },
  drill: {
    also: "power tool bore screw diy workshop",
    d: {
      motor: "M4.5 4H10l3 1.5v3L10 10H4.5A1.5 1.5 0 0 1 3 8.5v-3A1.5 1.5 0 0 1 4.5 4z",
      bit: "M13 7h4",
      grip: "M5 10l-1.25 6h4.5L9.5 10",
    },
    move: { motor: { use: "bore" }, bit: { use: "bore" }, grip: { use: "bore" } },
  },
  "brick-wall": {
    also: "bricks building construction masonry firewall",
    d: { wall: "M3 4.5h9.5V10H17v6H3z", course: "M3 10h9.5", top: "M7.75 4.5V10", base: "M10 10v6" },
    offset: [0, 0.25],
    move: { course: { use: "draw" }, top: { use: "draw-late", delay: 140 }, base: { use: "draw-late", delay: 70 } },
  },
  axe: {
    also: "chop wood hatchet fell lumber",
    d: {
      axe: "M9.500 9.500H5.500v-5H9c2 0 3.500-.6 5-2 1 1.400 1.500 2.900 1.500 4.500s-.5 3.100-1.500 4.500c-1.200-1.100-2.400-1.700-3.800-1.900M7.750 9.500v8",
    },
    offset: [0.5, 0],
    move: { axe: { use: "chop", origin: "7.75px 17px" } },
  },
  spade: {
    also: "shovel dig garden ground break",
    d: {
      spade: "M7.250 2.750h5.500v.5a2.750 2.750 0 0 1-5.500 0zM10 6v3.500M14.500 9.500v3.750c0 2.400-2 4-4.500 4s-4.500-1.600-4.500-4V9.500H13",
    },
    move: { spade: { use: "dig", origin: "10px 12px" } },
  },
  ladder: {
    also: "steps climb access height maintenance",
    d: { frame: "M5 17L7.500 3h5L15 17", rungs: "M6.700 7.500h6.600M5.900 12h8.200" },
    move: { frame: { use: "rock", origin: "5px 17px" }, rungs: { use: "rock", origin: "5px 17px" } },
  },
  toolbox: {
    also: "tools repair kit maintenance diy",
    d: { box: "M17 10v7H3V8h11M3 11.500h14M7 8V4h6v4M10 11.500v2.500" },
    offset: [0, 0.5],
    move: { box: { use: "swing", turn: 9, origin: "10px 4px" } },
  },
  "spirit-level": {
    also: "straight even balance measure align",
    d: { bar: "M17 9v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h11M7 7v6M13 7v6", bubble: "M10 10v.01" },
    move: { bar: { use: "tilt-spirit-level" }, bubble: { use: "bubble" } },
  },
  "tape-measure": {
    also: "length size measure ruler builder",
    d: {
      case: "M13.800 8.300c.1.400.2.800.2 1.200V15H3V9.500A5.500 5.500 0 0 1 11 4.600",
      hub: "M6.500 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
      tape: "M14 15h3M17 13v4",
    },
    move: { case: { use: "draw" }, tape: { use: "pull-tape-measure", origin: "14px 15px" } },
  },
  "paint-tin": {
    also: "can bucket decorate renovation colour",
    d: {
      rim: "M4 9c0-1.100 2.700-2 6-2s6 .9 6 2-2.700 2-6 2-6-.9-6-2",
      body: "M4 9v6.500c0 1 2.700 1.700 6 1.700s6-.7 6-1.700V9",
      bail: "M4 9c0-8 12-8 12 0",
      drip: "M12.500 11v2",
    },
    move: { rim: { use: "pour" }, body: { use: "pour" }, bail: { use: "pour" }, drip: { use: "pour" } },
  },
  torch: {
    also: "flashlight light lamp dark power cut",
    d: {
      torch: "M13.500 8.500L12 11.250V17H8v-5.750L6.500 8h5",
      beam: "M10 5V2.750M6.250 5.500L4.750 3.750M13.750 5.500l1.500-1.750",
    },
    offset: [0, -0.1],
    move: { torch: { use: "draw" }, beam: { use: "shine", origin: "10px 8px" } },
  },
};
