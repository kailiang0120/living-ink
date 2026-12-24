// Made from icons/set/actions.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("move", { d: { up: "M10 10V2.75M7.75 5L10 2.75 12.25 5", right: "M10 10h7.25M15 7.75L17.25 10 15 12.25", down: "M10 10v7.25M7.75 15L10 17.25 12.25 15", left: "M10 10H2.75M5 7.75L2.75 10 5 12.25" }, move: { up: { use: "nudge", y: -1.25 }, right: { use: "nudge", x: 1.25 }, down: { use: "nudge", y: 1.25 }, left: { use: "nudge", x: -1.25 } } });
