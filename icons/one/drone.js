// Made from icons/set/devices-and-media.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("drone", { d: { left: "M2.500 5h5", right: "M12.500 5h5", arms: "M5 5v4.500h10V5", pod: "M7.500 9.500v1a2.500 2.500 0 0 0 5 0v-1" }, offset: [0, -1], move: { left: { use: "mirror", origin: "5px 5px" }, right: { use: "mirror", origin: "15px 5px" }, pod: { use: "draw" } } });
