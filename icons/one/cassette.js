// Made from icons/set/devices-and-media.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("cassette", { d: { shell: "M17.5 5.5v9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H14", left: "M6.1 9a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0", right: "M12.1 9a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0", tape: "M7.9 9h4.2", head: "M5.5 16.5l1.25-3h6.5l1.25 3" }, move: { left: { use: "draw" }, tape: { use: "draw-late", delay: 100 }, right: { use: "draw-late", delay: 150 } } });
