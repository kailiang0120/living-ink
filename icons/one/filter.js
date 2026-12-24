// Made from icons/set/actions.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("filter", { d: { funnel: "M8.5 3.5h-4a1 1 0 0 0-.77 1.64L8 10.25v6.25M11.5 3.5h4a1 1 0 0 1 .77 1.64L12 10.25v4.25", grain: "M10 1v.01", last: "M10 1v.01" }, unseen: ["grain", "last"], move: { funnel: { use: "nudge", y: 1 }, grain: { use: "grain", time: 450, ease: "ease-in" }, last: { use: "grain", delay: 150, time: 450, ease: "ease-in" } } });
