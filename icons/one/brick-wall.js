// Made from icons/set/buildings-and-industry.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("brick-wall", { d: { wall: "M3 4.5h9.5V10H17v6H3z", course: "M3 10h9.5", top: "M7.75 4.5V10", base: "M10 10v6" }, offset: [0, 0.25], move: { course: { use: "draw" }, top: { use: "draw-late", delay: 140 }, base: { use: "draw-late", delay: 70 } } });
