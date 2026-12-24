// The switch between light and dark: a sun that becomes a moon. It belongs to theme.js of the system and follows data-mode on the page,
// so it is only in the full set. The sun's disc grows into the moon's edge while the rays go and the bite is drawn.
import status from "./set/status.js";

const part = (name, d) => `<path class="i-${name}" pathLength="1" d="${d}"/>`;
export const theme = { raw: `<circle class="i-disc" cx="10" cy="10" r="3.25" pathLength="1"/>${part("rays", status.sun.d.rays)}${part("bite", "M8.2 3.5a5.5 5.5 0 0 0 8.3 8.3")}` };
export const css = `
/* Theme switch: a sun in light mode that morphs into a moon in dark mode */
[data-icon="theme"] * { transition: r var(--morph), stroke-dasharray var(--morph), stroke-dashoffset var(--morph), opacity var(--morph); --morph: 520ms cubic-bezier(0.4, 0, 0.2, 1); }
[data-icon="theme"] .i-disc { r: 3.25px; stroke-dasharray: 1 1; transform: rotate(15.5deg); }
[data-icon="theme"] .i-rays { stroke-dasharray: 1 1.02; stroke-dashoffset: 0; }
[data-icon="theme"] .i-bite { stroke-dasharray: 1 1.02; stroke-dashoffset: 1.01; opacity: 0; }
[data-mode="dark"] [data-icon="theme"] .i-disc { r: 6.75px; stroke-dasharray: 0.664 1; }
[data-mode="dark"] [data-icon="theme"] .i-rays { stroke-dashoffset: 1.01; opacity: 0; }
[data-mode="dark"] [data-icon="theme"] .i-bite { stroke-dashoffset: 0; opacity: 1; }
`;
