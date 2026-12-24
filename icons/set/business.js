// Business. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Business";
export default {
  briefcase: {
    also: "work job",
    d: {
      handle: "M7 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5",
      body: "M17.32 8.47a3 3 0 0 1 .18 1.03V14a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V9.5a3 3 0 0 1 3-3h8.7M2.5 11.5h15",
    },
    move: { handle: { use: "nudge", y: -1.5 }, body: { use: "nudge", y: -0.75 } },
  },
  building: {
    also: "office company",
    d: {
      walls: "M15.5 7v10M4.5 17V3h8.5M2.75 17h14.5",
      door: "M10 17v-3",
      low: "M8 10.5v.01M12 10.5v.01",
      high: "M8 6.75v.01M12 6.75v.01",
    },
    move: {
      walls: { use: "draw" },
      door: { use: "draw-late", delay: 150 },
      low: { use: "light", delay: 150 },
      high: { use: "light", delay: 300 },
    },
  },
  "id-card": {
    also: "identity badge licence profile",
    d: {
      card: "M17.5 8v5.5a2.5 2.5 0 0 1-2.5 2.5H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 5 4h9",
      head: "M6 8a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0",
      body: "M4.75 13a2 1.5 0 0 1 4 0",
      one: "M11.75 8.25h3",
      two: "M11.75 12h3",
    },
    move: { card: { use: "draw" }, one: { use: "draw" }, two: { use: "draw-late", delay: 80 } },
  },
  wallet: {
    also: "money pay",
    d: {
      body: "M17 10v-.5a3 3 0 0 0-3-3H4.75a1.75 1.75 0 0 1 0-3.5H12a2 2 0 0 1 2 2v1.5M3 4.75V14a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-.5",
      strap: "M17 10h-2.75a1.75 1.75 0 0 0 0 3.5H17",
    },
    move: { body: { use: "draw" }, strap: { use: "draw-late", delay: 180 } },
  },
  card: {
    also: "credit payment",
    d: "M14.5 4.5a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3H11M2.5 8.25h15M5.75 12h2.5",
    move: { all: { use: "nudge", x: 2.5 } },
  },
  coins: {
    also: "money cash",
    d: {
      back: "M8.6 6.2A4.25 4.25 0 1 1 13.8 11.35",
      front: "M2.75 12.25a4.75 4.75 0 1 0 9.5 0 4.75 4.75 0 1 0-9.5 0M7.5 10.75v3",
    },
    move: { front: { use: "mirror", origin: "7.5px 12.25px" } },
  },
  receipt: {
    also: "bill invoice",
    d: {
      paper: "M15.5 6.25V17l-1.83-1.5L11.84 17 10 15.5 8.16 17l-1.83-1.5L4.5 17V5a2 2 0 0 1 2-2h6.75",
      one: "M7.5 7.5h5",
      two: "M7.5 11h5",
    },
    move: { paper: { use: "draw" }, one: { use: "draw-late", delay: 180 }, two: { use: "draw-late", delay: 260 } },
  },
  percent: {
    also: "discount",
    d: {
      one: "M4 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
      two: "M15 4.5l-10 11",
      three: "M12 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 80 }, three: { use: "draw-late", delay: 160 } },
  },
  bag: {
    also: "shopping",
    d: {
      handle: "M7.25 9V5.75a2.75 2.75 0 0 1 5.5 0V9",
      body: "M11.5 6.5H5.9a1.25 1.25 0 0 0-1.25 1.15l-.55 6.6A2.5 2.5 0 0 0 6.6 17h6.8a2.5 2.5 0 0 0 2.5-2.75l-.55-6.6",
    },
    move: { handle: { use: "nudge", y: -1.5 } },
  },
  store: {
    also: "shop",
    d: {
      awning: "M11.5 3.5h-7L3 7.5a2.333 2.333 0 0 0 4.667 0 2.333 2.333 0 0 0 4.666 0 2.333 2.333 0 0 0 4.667 0l-1.5-4",
      walls: "M5.33 9.8V17M14.67 9.8V17M8.5 17v-3.5h3V17",
    },
    offset: [0, 0.25],
    move: { awning: { use: "ring-up", origin: "10px 9.8px" } },
  },
  bank: {
    also: "finance",
    d: {
      roof: "M11.9 4.55L10 3.25 3 8h14l-2.25-1.53M3 17h14",
      one: "M5.5 14.25V10.75",
      two: "M10 14.25V10.75",
      three: "M14.5 14.25V10.75",
    },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 80 }, three: { use: "draw-late", delay: 160 } },
  },
  calculator: {
    also: "sum maths count numbers",
    d: {
      body: "M15.500 6v9a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 15V5A2.500 2.500 0 0 1 7 2.500h5M8 6h4",
      low: "M8 10.250v.010M12 10.250v.010",
      high: "M8 13.750v.010M12 13.750v.010",
    },
    move: {
      body: { use: "thud", origin: "10px 17.5px" },
      low: { use: "thud", origin: "10px 17.5px" },
      high: { use: "thud", origin: "10px 17.5px" },
    },
  },
  trophy: {
    also: "award win",
    d: "M9.5 3.5H6V8a4 4 0 0 0 8 0V3.5h-1.5M6 5H3.5v1.25A2.75 2.75 0 0 0 6.1 9M14 5h2.5v1.25A2.75 2.75 0 0 1 13.9 9M10 12v5M6.75 17h6.5",
    move: { all: { use: "nudge", y: -1.5 } },
  },
  education: {
    also: "school graduate course",
    d: {
      cap: "M12.3 5.2L10 4 2.5 7.75 10 11.5l7.5-3.75-2.3-1.15M5.5 9.75v3.5c2.5 2 6.5 2 9 0v-3.5",
      tassel: "M17.5 7.75v5",
    },
    offset: [0, -0.5],
    move: { cap: { use: "press" }, tassel: { use: "press" } },
  },
  money: {
    also: "cash banknote pay salary",
    d: {
      note: "M17.500 8v4a3 3 0 0 0-3 3h-9a3 3 0 0 0-3-3V8a3 3 0 0 0 3-3h9",
      coin: "M8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    move: { note: { use: "wave" }, coin: { use: "wave" } },
  },
  ticket: {
    also: "coupon voucher pass event",
    d: {
      ticket: "M12 5H4a1.500 1.500 0 0 0-1.500 1.500V8a2 2 0 0 1 0 4v1.500A1.500 1.500 0 0 0 4 15h12a1.500 1.500 0 0 0 1.500-1.500V12a2 2 0 0 1 0-4V6.500A1.500 1.500 0 0 0 16 5h-.5",
      line: "M12.250 8.250v.01M12.250 11.750v.01",
    },
    move: { ticket: { use: "ring" }, line: { use: "ring" } },
  },
  barcode: {
    also: "product code scan sku",
    d: {
      one: "M3.5 4.5v11",
      two: "M6.75 4.5v8",
      three: "M10 4.5v8",
      four: "M13.25 4.5v8",
      five: "M16.5 4.5v11",
      digits: "M6.75 15.5h6.5",
    },
    move: {
      one: { use: "draw" },
      two: { use: "draw-late", delay: 60 },
      three: { use: "draw-late", delay: 120 },
      four: { use: "draw-late", delay: 180 },
      five: { use: "draw-late", delay: 240 },
    },
  },
  umbrella: {
    also: "insurance cover protection",
    d: { canopy: "M12.4 3.65A7 7 0 0 0 3 10.25h14a7 7 0 0 0-2.4-5.25", stick: "M10 10.25v5a1.75 1.75 0 0 0 3.5 0" },
    move: { canopy: { use: "fold" } },
  },
  scales: {
    also: "law legal justice balance compliance weigh",
    d: {
      post: "M10 5.3V17M6.5 17h7",
      beam: "M4.75 5h10.5",
      left: "M2.5 11.5L4.75 5 7 11.5a2.25 2 0 0 1-4.5 0",
      right: "M13 11.5L15.25 5l2.25 6.5a2.25 2 0 0 1-4.5 0",
    },
    offset: [0, 1],
    move: {
      beam: { use: "swing", turn: -9, origin: "10px 5px" },
      left: { use: "nudge", y: 0.82 },
      right: { use: "nudge", y: -0.82 },
    },
  },
  gavel: {
    also: "auction court judge legal ruling",
    d: {
      mallet: "M8 2.9L12.1 7M3.4 7.5l4.1 4.1M4.2 8.3l4.6-4.6M6.7 10.8l4.6-4.6M9 8.5l7.75 7.75",
      base: "M3 17h7.5",
    },
    move: { mallet: { use: "swing", turn: 14, origin: "16.75px 16.25px" }, base: { use: "draw-late", delay: 240 } },
  },
  safe: {
    also: "vault deposit treasury",
    d: {
      box: "M17 7v6a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 3 13V5.500A2.500 2.500 0 0 1 5.500 3h8M6 15.500v1.750M14 15.500v1.750",
      wheel: "M5.75 9.25a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0",
      handle: "M14 7v3.5",
    },
    move: { wheel: { use: "thump", origin: "8.5px 9.25px" }, handle: { use: "nudge", y: 1.25 } },
  },
  savings: {
    also: "piggy bank deposit",
    d: {
      pig: "M9.5 5.5h-1a5 5 0 0 0-5 4.9c0 1.6.75 2.9 2 3.8v2.3H8v-1.25h4v1.25h2.5v-2.3a5 5 0 0 0 1.35-1.7h1.4v-3.25H15.9a5 5 0 0 0-1.4-1.9V4.5c-1 .1-1.8.5-2.25 1.1",
      coin: "M13 9.25v.01M7.75 8.25h2.25",
    },
    offset: [0.4, 0.5],
    move: { pig: { use: "nudge", y: -1.5 }, coin: { use: "nudge", y: -1.5 } },
  },
  till: {
    also: "cash register point of sale pos checkout",
    d: { body: "M3 10.25h14v7H3zM3 13.75h14", screen: "M8 10.25V7M4.5 2.75h7V7h-7z" },
    move: { screen: { use: "ring-up", origin: "10px 10.25px" } },
  },
  exchange: {
    also: "currency foreign convert refund",
    d: {
      one: "M3.5 8.75A6.6 6.6 0 0 1 14.75 5.4L16.5 7M16.5 3.25V7h-3.75",
      two: "M16.5 11.25A6.6 6.6 0 0 1 5.25 14.6L3.5 13M3.5 16.75V13h3.75",
      coin: "M8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    },
    move: { one: { use: "turn", turn: 180 }, two: { use: "turn", turn: 180 }, coin: { use: "turn", turn: 180 } },
  },
  basket: {
    also: "shopping cart checkout",
    d: {
      body: "M3 8h14l-1.4 7a2.5 2.5 0 0 1-2.4 2H6.8a2.5 2.5 0 0 1-2.4-2z",
      handles: "M6 8l2.5-4.75M14 8l-2.5-4.75",
      lines: "M8 11v3M12 11v3",
    },
    move: { handles: { use: "nudge", y: -1.25 }, lines: { use: "draw" } },
  },
  diamond: {
    also: "gem premium jewel value",
    d: { gem: "M12.25 3.5H6L2.5 8 10 16.5 17.5 8l-2.4-3.1", girdle: "M2.5 8h15" },
    move: { gem: { use: "tilt" }, girdle: { use: "tilt" } },
  },
  medal: {
    also: "award winner prize rank",
    d: {
      ribbon: "M6.75 2.75l2.25 5M13.25 2.75L11 7.75",
      disc: "M5.5 12.5a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0 -9 0",
      check: "M8.3 12.6l1.2 1.2 2.2-2.5",
    },
    move: { disc: { use: "scale", scale: 1.1, origin: "10px 12.5px" }, check: { use: "draw" } },
  },
  passport: {
    also: "travel identity border document",
    d: {
      cover: "M16.25 6v9a2.5 2.5 0 0 1-2.5 2.5h-7.5a2.500 2.500 0 0 1-2.500-2.500V5a2.500 2.500 0 0 1 2.500-2.500H12.500",
      globe: "M7 8.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
      line: "M7.75 14.5h4.5",
    },
    move: { globe: { use: "draw" }, line: { use: "draw-late", delay: 150 } },
  },
  unbox: {
    also: "package open delivery parcel",
    d: {
      box: "M5 10.5h10v6.75H5z",
      flaps: "M5 10.5L2.75 7.25M15 10.5l2.25-3.25",
      arrow: "M10 7.5V2.75M7.75 5L10 2.75 12.25 5",
    },
    move: { arrow: { use: "nudge", y: -1.5 } },
  },
  refund: {
    also: "money back reimburse chargeback credit return payment",
    d: {
      arrow: "M7 3L4.5 5.5 7 8M4.5 5.5h8a3 3 0 0 1 3 3",
      note: "M14 11h1.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-3A1.5 1.5 0 0 1 4.5 11h6",
      coin: "M9.25 14h1.5",
    },
    move: { arrow: { use: "nudge", x: -1.5 } },
  },
  "tap-to-pay": {
    also: "contactless card payment nfc wireless checkout",
    d: {
      card: "M10 7.75V13a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5h3.75M2.5 9.5H10",
      near: "M13 7.75a3.6 3.6 0 0 1 0 4.5",
      far: "M15.75 5.5a7 7 0 0 1 0 9",
    },
    move: { near: { use: "draw" }, far: { use: "draw-late", delay: 200 } },
  },
  "price-drop": {
    also: "discount sale markdown cheaper reduction deal lower cost",
    d: {
      coin: "M2.5 10a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0",
      sign: "M7 8.25v3.5",
      arrow: "M15 4.5v10.75M13 13.25l2 2 2-2",
    },
    offset: [-0.25, 0],
    move: { arrow: { use: "nudge", y: 1.75 } },
  },
  audit: {
    also: "inspect review examine verify compliance assurance accounting",
    d: { glass: "M13.6 5.2a6 6 0 1 1-2.6-1.5M13 13l4 4", sign: "M6.25 9l2 2 3.5-3.75" },
    move: { glass: { use: "draw" }, sign: { use: "draw-late", delay: 180 } },
  },
  "gift-card": {
    also: "voucher present store credit reward prepaid",
    d: {
      card: "M14 8.5h1.5A1.5 1.5 0 0 1 17 10v5.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.500V10a1.5 1.5 0 0 1 1.5-1.5h7",
      ribbon: "M7.5 8.5V17",
      bow: "M7.5 8.5C3.75 8.5 2.75 7 3.25 5.25 4.25 2.25 7 3.75 7.5 8.5c.5-4.75 3.25-6.25 4.25-3.25C12.25 7 11.25 8.5 7.5 8.5",
      text: "M11 12.75h3",
    },
    move: { bow: { use: "draw" }, text: { use: "draw-late", delay: 150 } },
  },
  payroll: {
    also: "salary wages cash envelope pay money",
    d: {
      envelope: "M3 9.5v6A1.5 1.5 0 0 0 4.5 17h11a1.5 1.5 0 0 0 1.5-1.5v-6l-7 4z",
      note: "M6 11.2V3.5h8v7.7",
      coin: "M9.4 7.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0",
    },
    offset: [0, 0.25],
    move: { note: { use: "draw-out", origin: "10px 11.2px" }, coin: { use: "nudge", y: 1.25 } },
  },
  "parcel-return": {
    also: "send back package order refund shipping",
    d: {
      box: "M13 3.5h2A1.5 1.5 0 0 1 16.5 5v10.5A1.5 1.5 0 0 1 15 17H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h5.5M10 3.5v3",
      arrow: "M9 9.75L6.75 12 9 14.25M6.75 12h6.5",
    },
    offset: [0, 0.25],
    move: { box: { use: "draw" }, arrow: { use: "draw-late", delay: 200 } },
  },
  mortgage: {
    also: "home loan house interest rate property",
    d: {
      house: "M17 9.5v7H3v-7l7-6 4 3.45",
      slash: "M12.25 9.75l-4.5 4.75",
      upper: "M7.75 10.25v.01",
      lower: "M12.25 14v.01",
    },
    move: {
      house: { use: "draw" },
      slash: { use: "draw-late", delay: 150 },
      upper: { use: "pop", origin: "7.75px 10.25px", delay: 150 },
      lower: { use: "pop", origin: "12.25px 14px", delay: 250 },
    },
  },
  insurance: {
    also: "cover protect home policy umbrella",
    d: {
      canopy: "M16.750 7c.35.6.5 1.300.5 2q-2.400-1.800-4.850 0-2.400-1.800-4.800 0-2.450-1.800-4.850 0C2.750 5.400 6 3.500 10 3.500c1.300 0 2.500.2 3.500.6M10 3.500v-1",
      house: "M7 17.250v-3.500l3-2 3 2v3.500z",
    },
    move: { canopy: { use: "open-insurance", origin: "10px 9px" } },
  },
  donation: {
    also: "charity give fundraising collect",
    d: {
      heart: "M10 9C8 7.75 6.5 6.5 6.5 4.9a1.75 1.75 0 0 1 3.5-.6 1.75 1.75 0 0 1 3.5.6c0 1.6-1.5 2.85-3.5 4.1z",
      box: "M6.5 12H3.75v5h12.5v-5H13.5",
    },
    move: { heart: { use: "nudge", y: 1.75 } },
  },
  "loyalty-card": {
    also: "reward member points club",
    d: {
      card: "M17.25 8.5v5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2H14",
      heart: "M10 12.75c-1.75-1.1-3-2.1-3-3.5a1.5 1.5 0 0 1 3-.5 1.5 1.5 0 0 1 3 .5c0 1.400-1.25 2.4-3 3.5z",
    },
    move: { heart: { use: "beat", origin: "10px 10px" } },
  },
  coupon: {
    also: "discount voucher offer promo code deal",
    d: {
      frame: "M3 6.5v-1A1.5 1.5 0 0 1 4.5 4H6M9 4h2M3 9v2M3 13.5v1A1.5 1.5 0 0 0 4.5 16H6M9 16h2M14 16h1.5a1.5 1.5 0 0 0 1.5-1.500v-1M17 11V9",
      slash: "M12.25 7.75l-4.5 4.5",
      dots: "M7.75 8v.01M12.25 12v.01",
    },
    move: { frame: { use: "draw" }, slash: { use: "tilt" }, dots: { use: "tilt" } },
  },
  "express-delivery": {
    also: "fast shipping parcel quick time speed",
    d: {
      box: "M17.25 10v4a1.5 1.5 0 0 1-1.5 1.5H8.5v-11h7.25a1.5 1.5 0 0 1 .9.3",
      tape: "M12.75 4.5V9",
      speed: "M2.75 7h2.75M3.75 10h1.75M2.75 13h2.75",
    },
    move: { speed: { use: "nudge", x: -1.5 }, box: { use: "nudge", x: 0.5 }, tape: { use: "nudge", x: 0.5 } },
  },
  "shop-sign": {
    also: "open closed store hanging signboard",
    d: {
      cord: "M5.500 8.500L10 3.500l4.500 5",
      board: "M17 11.500v3a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 3 14.500V10a1.500 1.500 0 0 1 1.500-1.500h10",
      text: "M7 12.250h6",
    },
    move: {
      cord: { use: "swing", turn: 9, origin: "10px 3.500px" },
      board: { use: "swing", turn: 9, origin: "10px 3.500px" },
      text: { use: "swing", turn: 9, origin: "10px 3.500px" },
    },
  },
  milestone: {
    also: "roadmap goal checkpoint project phase reached",
    d: {
      flag: "M10 10.500V3h5.500l-1.500 2.25L15.500 7.500H10",
      marker: "M10 10.500l3 3-3 3-3-3z",
      line: "M2.75 13.500H7M13 13.500h4.25",
    },
    move: { flag: { use: "wave", origin: "10px 5px" } },
  },
  stapler: {
    also: "staple office attach bind stationery",
    d: {
      arm: "M3.500 13V10.500a2 2 0 0 1 1.300-1.900L13.500 5.300a2.500 2.500 0 0 1 3.200 1.500L17 8 3.500 13",
      base: "M3.500 13V16.250H17",
    },
    offset: [0.25, 0.7],
    move: { arm: { use: "swing", turn: 10, origin: "3.500px 13px" } },
  },
  "meeting-table": {
    also: "conference boardroom discussion seats team",
    d: {
      table: "M7.500 7h5a1.500 1.500 0 0 1 1.500 1.500v3a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 6 11.500v-3A1.500 1.500 0 0 1 7.500 7z",
      a: "M7.500 3.500v.01",
      b: "M12.500 3.500v.01",
      c: "M17.250 10v.01",
      d: "M12.500 16.500v.01",
      e: "M7.500 16.500v.01",
      f: "M2.750 10v.01",
    },
    move: {
      table: { use: "pop", origin: "10px 10px" },
      a: { use: "dot-in", origin: "7.500px 3.500px" },
      b: { use: "dot-in", origin: "12.500px 3.500px", delay: 50 },
      c: { use: "dot-in", origin: "17.250px 10px", delay: 100 },
      d: { use: "dot-in", origin: "12.500px 16.500px", delay: 150 },
      e: { use: "dot-in", origin: "7.500px 16.500px", delay: 200 },
      f: { use: "dot-in", origin: "2.750px 10px", delay: 250 },
    },
  },
  shelf: {
    also: "store stock inventory rack storage display aisle",
    d: { posts: "M3 3v14M17 3v14", boards: "M3 10h14M3 16h14", box: "M7 10V4.500h6V10" },
    move: { box: { use: "nudge", x: 2 } },
  },
  cheque: {
    also: "check payment bank write sign pay",
    d: {
      paper: "M17.250 9v5a1.500 1.500 0 0 1-1.500 1.500H4.250a1.500 1.500 0 0 1-1.500-1.500V6a1.500 1.500 0 0 1 1.500-1.500H14",
      payee: "M6 8.500h5",
      sign: "M6 12.500c1-1.800 2-1.800 2.500-.6s1.500 1.200 2.500-.2 1.500-.6 3-.2",
    },
    move: { sign: { use: "draw" }, payee: { use: "draw" } },
  },
  moneybag: {
    also: "money sack funds cash grant prize loot",
    d: {
      neck: "M7.750 6.500L6.500 3q1.750 1 3.500 0 1.750 1 3.500 0l-1.250 3.500",
      tie: "M7.750 6.500h4.500",
      body: "M7.750 6.500C5 8.500 3.500 11 3.500 13.500c0 2.500 1.500 3.500 3.250 3.500h6.500c1.750 0 3.250-1 3.250-3.500 0-2.500-1.500-5-4.250-7",
      coin: "M10 10.500v2.750",
    },
    move: {
      neck: { use: "thud", origin: "10px 17px" },
      tie: { use: "thud", origin: "10px 17px" },
      body: { use: "thud", origin: "10px 17px" },
      coin: { use: "thud", origin: "10px 17px" },
    },
  },
  "auction-paddle": {
    also: "bid bidding sale auctioneer number",
    d: { head: "M14.500 5a5 5 0 1 1-2.500-2.050", number: "M9 6.750l1-1v3.750", handle: "M10 12.500v5" },
    move: {
      head: { use: "swing", turn: 14, origin: "10px 17.500px" },
      number: { use: "swing", turn: 14, origin: "10px 17.500px" },
      handle: { use: "swing", turn: 14, origin: "10px 17.500px" },
    },
  },
  investment: {
    also: "growth savings return capital fund seed money sprout",
    d: {
      coin: "M10 11.500c3.500 0 6.250 1.100 6.250 2.750S13.500 17 10 17s-6.250-1.100-6.250-2.750S6.500 11.500 10 11.500z",
      stem: "M10 11.500V8",
      left: "M10 8C7 8 4.750 6.500 4.750 3.500 8 3.500 10 5.250 10 8z",
      right: "M10 8c0-2.750 2-4.500 5.250-4.500 0 3-2.250 4.500-5.250 4.500z",
    },
    offset: [0, 0.25],
    move: { left: { use: "grow", origin: "10px 8px" }, right: { use: "grow", origin: "10px 8px", delay: 120 } },
  },
};
