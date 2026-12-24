// Made from icons/set/school-and-learning.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("school", { d: { walls: "M11.750 7l1.750 1.500v2H17V17H3v-6.500h3.500v-2L10 5.500", door: "M8.500 17v-2.500a1.500 1.500 0 0 1 3 0V17", clock: "M10 10v.010", flag: "M10 5.500V2.750h3.500" }, move: { walls: { use: "draw" }, door: { use: "draw-late", delay: 250 }, clock: { use: "dot-in", origin: "10px 10px" }, flag: { use: "sway", origin: "10px 2.750px" } } });
