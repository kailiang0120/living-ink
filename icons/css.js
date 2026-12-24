// The styles of the icons: how a line looks, and what each movement does. They stay this small however many icons there are,
// because how far, round which point and how late a part moves is in the icon's own record.
import { even, moves } from "./moves.js";

// Of the movements, only those in names, or all
export const motion = (names = Object.keys(moves)) => `.glyph, .button svg { overflow: visible; }
.glyph :is(path, circle), .button svg :is(path, circle) { transform-origin: 10px 10px; }

/* While one icon bends into another, only the moving lines show */
[data-morph] > :not(.i-morph) { visibility: hidden; }
/* Parts that are only seen while they move */
.glyph > .i-unseen, .button svg > .i-unseen { opacity: 0; }

.play { --t: var(--icon-time, 600ms) cubic-bezier(0.3, 0.7, 0.2, 1) both; }
${names.map((name) => `.play > .m-${name} { animation: icon-${name} ${even.includes(name) ? "var(--icon-time, 600ms) linear both" : "var(--t)"}; }\n@keyframes icon-${name} { ${moves[name]} }`).join("\n")}
`;

// For icons that are used without the rest of the system. :where() lets any style of the page win
export const alone = (names) => `:where(.glyph) { width: 1.25rem; height: 1.25rem; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
@media (prefers-reduced-motion: reduce) { .play > * { animation: none !important; } }
${motion(names)}`;
