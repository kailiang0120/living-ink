// Made from icons/set/places-and-time.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("submarine", { d: { hull: "M14.1 9.5a3.5 3.5 0 0 1-2.85 5.5h-5a3.5 3.5 0 0 1 0-7h4.25", tower: "M6 8V4.75h4.5V8", scope: "M8.25 4.75V2.75h2.5", ports: "M7 11.5v.01M11 11.5v.01", screw: "M14.75 11.5h2.5M17.25 9.5v4" }, offset: [0, -1.1], move: { hull: { use: "draw" }, scope: { use: "peek", origin: "10px 4.75px" }, screw: { use: "spin", origin: "10px 11.5px" } } });
