// Made from icons/set/places-and-time.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("traffic-light", { d: { body: "M14 6.5v7.5a3.5 3.5 0 0 1-3.5 3.5h-1A3.5 3.5 0 0 1 6 14V6a3.5 3.5 0 0 1 3.5-3.5h1", one: "M9.5 6a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0", two: "M9.5 10a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0", three: "M9.5 14a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0" }, move: { body: { use: "draw" }, one: { use: "light", delay: 140 }, two: { use: "light", delay: 260 }, three: { use: "light", delay: 380 } } });
