// Made from icons/set/business.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("building", { d: { walls: "M15.5 7v10M4.5 17V3h8.5M2.75 17h14.5", door: "M10 17v-3", low: "M8 10.5v.01M12 10.5v.01", high: "M8 6.75v.01M12 6.75v.01" }, move: { walls: { use: "draw" }, door: { use: "draw-late", delay: 150 }, low: { use: "light", delay: 150 }, high: { use: "light", delay: 300 } } });
