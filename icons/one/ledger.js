// Made from icons/set/documents.js by: node scripts/check.mjs --stamp. Do not edit
import { add } from "../core.js";

export default add("ledger", { d: { rule: "M3 4.500h14M10 4.500v12", debit: "M3.500 9h3.500M3.500 13h3.500", credit: "M13 9h3.500" }, move: { rule: { use: "draw" }, debit: { use: "draw-late", delay: 180 }, credit: { use: "draw-late", delay: 330 } } });
