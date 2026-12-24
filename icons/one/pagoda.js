// Made from icons/set/places-and-time.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("pagoda", { d: { finial: "M10 4.5V2.75", upper: "M3.75 8.75q4.500-1 6.250-4.250q1.750 3.250 6.250 4.250", lower: "M3 14q3-.500 4-3h6q1 2.500 4 3", walls: "M7 7.750V17h6V7.750" }, move: { walls: { use: "draw" }, lower: { use: "draw-late", delay: 100 }, upper: { use: "draw-late", delay: 200 }, finial: { use: "draw-late", delay: 300 } } });
