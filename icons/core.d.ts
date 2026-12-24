import type { IconName } from "./names";

export interface Move { use: string; turn?: number; skew?: number; scale?: number; x?: number; y?: number; rise?: number; origin?: string; time?: number; ease?: string; delay?: number }
export interface Icon { d: string | Record<string, string>; offset?: [number, number]; unseen?: string[]; move?: Record<string, Move> }
export interface AddedIcon extends Icon { name: string; toString(): string }
type Name = IconName | (string & {});

/** Teaches the page an icon, one of ours or your own. */
export declare function add(name: string, icon: Icon): AddedIcon;
export declare function has(name: Name): boolean;
/** Plays an icon once. */
export declare function play(svg: SVGSVGElement): void;
/** Bends the lines of an icon into another one. Give it the svg or whatever holds it. */
export declare function morph(target: Element | null, name: Name): Promise<SVGSVGElement | undefined>;
/** The finished markup of an icon, also on a server. */
export declare function svg(name: Name, options?: { size?: number; label?: string }): string;
/** What to do about an icon that nobody has added yet. Not in icons/lazy, which does this itself. */
export declare function whenMissing(ask: (name: string) => unknown): void;
/** The styles the icons need. The page gets them by itself; put them in the head of a page made on a server. Not in icons/lazy. */
export declare const css: string;
