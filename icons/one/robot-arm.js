// Made from icons/set/devices-and-media.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("robot-arm", { d: { base: "M3 17h8M7 17v-2.500", arm: "M7 14.500 4.500 8.500 9 3.500h5.500v3", claw: "M12 11V9a2.500 2.500 0 0 1 5 0v2" }, move: { arm: { use: "swing", turn: 10, origin: "7px 14.5px" }, claw: { use: "swing", turn: 10, origin: "7px 14.5px" } } });
