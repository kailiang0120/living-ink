// Charts. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Charts";
export default {
  "chart-bar": {
    d: { axis: "M3 3v11a3 3 0 0 0 3 3h11", one: "M7.25 13.5v-3", two: "M11 13.5v-8", three: "M14.75 13.5V8.75" },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 80 }, three: { use: "draw-late", delay: 160 } },
  },
  "chart-line": {
    d: { axis: "M3 3v11a3 3 0 0 0 3 3h11", line: "M6.5 12.5l3-4 3 2.5L16.5 5" },
    move: { line: { use: "draw" } },
  },
  timeline: {
    d: { one: "M3 5h7", two: "M7 10h8", three: "M11.5 15H17" },
    move: { one: { use: "draw" }, two: { use: "draw-late", delay: 140 }, three: { use: "draw-late", delay: 280 } },
  },
  "chart-pie": {
    d: { pie: "M8.75 5.25a6 6 0 1 0 6 6h-6z", slice: "M11.75 3a5.25 5.25 0 0 1 5.25 5.25h-5.25z" },
    move: { slice: { use: "nudge", x: 1.25, y: -1.25 } },
  },
  "trend-up": {
    d: { line: "M3 14.5L7.5 10l3 3L17 6.5", head: "M12.5 6H17v4.5" },
    move: { line: { use: "draw" }, head: { use: "draw-late", delay: 200 } },
  },
  "trend-down": {
    d: { line: "M3 5.5L7.5 10l3-3 6.5 6.5", head: "M12.5 14H17V9.5" },
    move: { line: { use: "draw" }, head: { use: "draw-late", delay: 200 } },
  },
  gauge: {
    also: "speed meter",
    d: { dial: "M4.26 15.5a7 7 0 1 1 11.48 0", needle: "M10 11.5L13 8" },
    move: { dial: { use: "draw" }, needle: { use: "climb", origin: "10px 11.5px" } },
  },
  hierarchy: {
    also: "organisation organization tree",
    d: {
      top: "M8 3h4v3.5H8z",
      wires: "M10 6.5V10M5.25 13.5v-2a1.5 1.5 0 0 1 1.5-1.5h6.5a1.5 1.5 0 0 1 1.5 1.5v2",
      low: "M3 13.5h4.5V17H3zM12.5 13.5H17V17h-4.5z",
    },
    move: { wires: { use: "draw" } },
  },
  "chart-scatter": {
    also: "dots plot graph",
    d: {
      axis: "M3 3v11a3 3 0 0 0 3 3h11",
      one: "M6.9 12.5a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
      two: "M8.65 8a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
      three: "M11.65 10.75a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
      four: "M12.15 5.25a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
      five: "M15.4 7.5a.6 .6 0 1 0 1.2 0 .6 .6 0 1 0-1.2 0",
    },
    move: {
      one: { use: "light" },
      two: { use: "light", delay: 60 },
      three: { use: "light", delay: 120 },
      four: { use: "light", delay: 180 },
      five: { use: "light", delay: 240 },
    },
  },
  "chart-area": {
    also: "graph statistics trend",
    d: { axis: "M3 3v11.5A2.5 2.5 0 0 0 5.5 17H17", area: "M6 13.75l3-4 2.5 2 4.5-6v8z" },
    move: { area: { use: "draw" } },
  },
  "chart-donut": {
    also: "ring share pie statistics",
    d: {
      ring: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0 -14 0",
      hole: "M7 10a3 3 0 1 0 6 0 3 3 0 1 0 -6 0",
      cuts: "M12.1 7.9l2.9-2.9M10 13v4M7.3 8.7L3.8 7",
    },
    move: { ring: { use: "draw" }, hole: { use: "draw" }, cuts: { use: "draw-late", delay: 250 } },
  },
  "funnel-chart": {
    also: "sales pipeline conversion stages leads crm",
    d: { top: "M3 3h14l-3 5H6z", end: "M6.75 11.5h6.5L12 17H8z" },
    move: { top: { use: "draw" }, end: { use: "draw-late", delay: 200 } },
  },
  "candlestick-chart": {
    also: "stock market trading price shares investment",
    d: { one: "M4 8h4v5.5H4zM6 4.75V8M6 13.5V17", two: "M12 6h4v5.5h-4zM14 3v3M14 11.5v3.25" },
    move: { one: { use: "nudge", y: -1.25 }, two: { use: "nudge", y: 1.5 } },
  },
  "bubble-chart": {
    also: "scatter portfolio market size circles plot",
    d: {
      axis: "M3 3v11a3 3 0 0 0 3 3h11",
      one: "M6 11.75a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
      two: "M10 6.25a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 1 0-6.5 0",
    },
    move: { one: { use: "pop", origin: "8px 11.75px" }, two: { use: "pop", origin: "13.25px 6.25px", delay: 120 } },
  },
  "radar-chart": {
    also: "spider web skills compare profile",
    d: {
      web: "M17 8.100l-2.600 8.150H5.600L3 8.100 10 3l3.750 2.700",
      shape: "M10 6.500l3.500 3.250-2.250 3.250-4.500-2z",
    },
    move: { shape: { use: "grow", origin: "10px 10.500px" } },
  },
  histogram: {
    also: "distribution frequency bins statistics",
    d: "M17 10.500v6H3V11h4.500V3.500h5V8h2.500M7.500 11v5.500M12.500 8v8.500",
    move: { all: { use: "unroll", origin: "10px 16.500px" } },
  },
  "waterfall-chart": {
    also: "bridge variance increase decrease cash flow",
    d: { start: "M3 11.500h4.500v5H3z", rise: "M7.500 11.500V3.500H12v8z", drop: "M12 3.500h5v6h-5" },
    move: { drop: { use: "unroll", origin: "12px 3.5px" } },
  },
  "bell-curve": {
    also: "normal distribution gaussian statistics probability",
    d: {
      curve: "M2.750 13c3.500 0 3.750-9 7.250-9s3.750 9 7.250 9",
      mean: "M10 16.500v-6",
      base: "M2.750 16.500h14.500",
    },
    move: { curve: { use: "unroll", origin: "10px 13px" }, mean: { use: "unroll", origin: "10px 16.500px" } },
  },
  forecast: {
    also: "predict projection trend future estimate",
    d: { actual: "M3 16.500l4-5 3 2.500", a: "M12.500 11l1.200-1.500", b: "M15.800 6.750L17 5.250" },
    offset: [0, 0.88],
    move: { actual: { use: "draw" }, a: { use: "draw-late", delay: 200 }, b: { use: "draw-late", delay: 300 } },
  },
  "venn-diagram": {
    also: "overlap sets common intersection compare",
    d: {
      left: "M7.750 5.250a4.750 4.750 0 1 0 0 9.500 4.750 4.750 0 0 0 0-9.500",
      right: "M12.250 5.250a4.750 4.750 0 1 1 0 9.500 4.750 4.750 0 0 1 0-9.500",
    },
    move: { left: { use: "nudge", x: -1.25 }, right: { use: "nudge", x: 1.25 } },
  },
};
