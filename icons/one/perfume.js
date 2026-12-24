// Made from icons/set/objects.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("perfume", { d: { bottle: "M11.500 9.500a2 2 0 0 1 1 1.700V15a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2H9", nozzle: "M8.500 9V4M6 4h5", spray: "M13.500 3.500v.01M16.500 2.750v.01M16 6v.01" }, offset: [0, -0.1], move: { bottle: { use: "squeeze", origin: "8px 17px" }, nozzle: { use: "nudge", y: 1.25 }, spray: { use: "puff-perfume", origin: "11px 3.5px" } } });
