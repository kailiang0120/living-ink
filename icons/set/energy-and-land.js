// Energy and land. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Energy and land";
export default {
  plug: {
    also: "electricity power socket charge",
    d: "M7.5 2.75V6.5M12.5 2.75V6.5M10 6.5H4.75v2.75a5.25 5.25 0 0 0 10.5 0V6.5h-2.5M10 14.5v2.75",
    move: { all: { use: "nudge", y: -1.5 } },
  },
  solar: {
    also: "panel sun energy renewable",
    d: {
      panel: "M5.5 9.75H17L14.5 17H3zM11.25 9.75L8.75 17M4.25 13.4h11.5",
      sun: "M14.25 2.75a2 2 0 1 0 0 4 2 2 0 1 0 0-4",
    },
    move: { sun: { use: "rise", rise: 0.8 } },
  },
  "wind-turbine": {
    also: "energy renewable power",
    d: { pole: "M10 8.500V17M7.500 17h5", blades: "M10 8.500V2.500M10 8.500L15.2 11.5M10 8.500L4.8 11.5" },
    offset: [0, -0.25],
    move: { blades: { use: "swing", turn: 28, origin: "10px 8.5px" } },
  },
  fuel: {
    also: "petrol gas diesel pump station",
    d: {
      pump: "M7.5 3H5a2 2 0 0 0-2 2v12M10 17V5a2 2 0 0 0-.3-1M2.5 17h8M3 8.5h7",
      hose: "M10 10.5h1a2 2 0 0 1 2 2v2a1.75 1.75 0 0 0 3.5 0V7l-2.75-2.75",
    },
    offset: [-0.2, 0],
    move: { hose: { use: "draw" } },
  },
  tap: {
    also: "water faucet utility plumbing",
    d: {
      tap: "M3 6.25h8.25A4.25 4.25 0 0 1 15.5 10.5v.5H12v-.5a.75.75 0 0 0-.75-.75H3M8 6.25V3M5.25 3h5.5",
      drop: "M13.75 13.25c.7.9 1.25 1.55 1.25 2.2a1.25 1.25 0 0 1-2.5 0c0-.65.55-1.3 1.25-2.2z",
    },
    offset: [-0.75, 0],
    move: { tap: { use: "draw" }, drop: { use: "fall" } },
  },
  recycle: {
    also: "waste green reuse",
    d: "M7.87 6.68L9.2 4.39Q10 3 10.8 4.39L13 8.2M13.56 5.76L13 8.2L10.61 7.46M14.8 11.32L16.13 13.61Q16.93 15 15.33 15L10.93 15M12.76 16.7L10.93 15L12.76 13.3M7.32 15L4.67 15Q3.07 15 3.87 13.61L6.07 9.8M3.68 10.54L6.07 9.8L6.63 12.24",
    move: { all: { use: "turn", turn: 120, origin: "10px 11px" } },
  },
  plant: {
    also: "seedling grow garden sprout",
    d: {
      soil: "M6.5 17h7M10 17V9",
      leaves: "M10 12C6 12 3.5 10 3.5 6c2.6 0 4.4.8 5.5 2.4M10 9c0-3.75 2.25-5.75 6.5-6 0 4-2.25 6-6.5 6",
    },
    move: { leaves: { use: "grow", origin: "10px 12px" } },
  },
  tree: {
    also: "forest park pine",
    d: { top: "M12 5.25L10 2.75 5.75 8h2L4 13.25h12L12.25 8h2l-1-1.2", trunk: "M10 13.25v4" },
    move: { top: { use: "swing", turn: 6, origin: "10px 17.25px" } },
  },
  wheat: {
    also: "grain crop farm harvest",
    d: "M10 17.5V2.5M10 7L6.5 3.5M10 7l3.5-3.5M10 11.5L6.5 8M10 11.5L13.5 8M10 16l-3.5-3.5M10 16l3.5-3.5",
    move: { all: { use: "ring", origin: "10px 17.5px" } },
  },
  tractor: {
    also: "farm agriculture machine",
    d: {
      body: "M5 10V3.500h5l1 5h4v4.250",
      wheels: "M2.750 13.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M13 14.750a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    offset: [-0.1, 0],
    move: { body: { use: "nudge", x: 1.25 }, wheels: { use: "nudge", x: 1.25 } },
  },
  paw: {
    also: "pet animal vet dog cat",
    d: {
      pad: "M12 11.25C11.25 10.5 10.75 10.25 10 10.25c-2.25 0-4.75 2.75-4.75 4.75 0 1.5 1.25 2 2.5 1.75 1.5-.35 3-.35 4.5 0 1.25.25 2.5-.25 2.5-1.75 0-.6-.25-1.35-.75-2",
      toe1: "M3.3 9.25a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0",
      toe2: "M6.8 4.75a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0",
      toe3: "M11.8 4.75a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0",
      toe4: "M15.3 9.25a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0",
    },
    offset: [0, 0.4],
    move: {
      pad: { use: "nudge", y: 0.75 },
      toe1: { use: "pop", origin: "4px 9.25px", delay: 60 },
      toe2: { use: "pop", origin: "7.5px 4.75px", delay: 120 },
      toe3: { use: "pop", origin: "12.5px 4.75px", delay: 180 },
      toe4: { use: "pop", origin: "16px 9.25px", delay: 240 },
    },
  },
  "ev-charger": {
    also: "electric car station",
    d: {
      post: "M10.5 17V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12M2.5 17h8.5",
      bolt: "M7.75 6L5.75 10h2.5L6.25 13.5",
      hose: "M10.5 14.5h2a2.75 2.75 0 0 0 2.75-2.75V9.5M13.5 6v3.5H17V6",
    },
    offset: [-0.4, 0],
    move: { bolt: { use: "light" } },
  },
  beehive: {
    also: "apiary honey skep bees hive",
    d: {
      dome: "M13.750 8.250c1.500.500 2.500 2.250 1.500 4.250c1.250.500 1.750 2 1.250 4.500h-13c-.500-2.500 0-4 1.250-4.500c-1-2 0-3.750 1.500-4.250C6 5.500 7.750 3.500 10 3.500q1.300 0 2.300.800",
      bands: "M6.250 8.250h7.500M4.750 12.500h10.500",
      door: "M10 14.750v.01",
    },
    move: { dome: { use: "shake" }, bands: { use: "shake" }, door: { use: "shake" } },
  },
  "watering-can": {
    also: "garden water plants pour gardening",
    d: {
      can: "M13 9.500v7H6.500v-7h5",
      handle: "M7.500 9.500c0-4.500 4.500-4.500 4.500 0M13 11c4.500-.500 4.500 4.500 0 4.500",
      spout: "M6.500 14L3 8M2.500 10L4.750 7",
    },
    offset: [-0.56, 1.31],
    move: {
      can: { use: "tip", origin: "8px 16px" },
      handle: { use: "tip", origin: "8px 16px" },
      spout: { use: "tip", origin: "8px 16px" },
    },
  },
  barn: {
    also: "farm stable shed agriculture ranch",
    d: {
      walls: "M17 9.500V17H3V9.500l2.750-4L10 3l3.250 1.900",
      door: "M6.500 17v-6.500h7V17M6.500 17l7-6.500",
      loft: "M10 7.250v.01",
    },
    move: { door: { use: "fold", origin: "10px 14px" } },
  },
  "oil-drum": {
    also: "barrel fuel petroleum crude container",
    d: "M15 6.500v10q-5 1.500-10 0v-12q4-1.200 7.500-.600M5 8.500h10M5 12.500h10",
    move: { all: { use: "swing", turn: -12, origin: "5px 16.5px" } },
  },
};
