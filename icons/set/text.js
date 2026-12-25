// Text. How to write a record: ../README.md. After a change: node scripts/check.mjs --stamp
export const group = "Text";
export default {
  bold: {
    d: "M6 10h4.75a3.25 3.25 0 0 1 0 6.5H6v-13h4.25a3.25 3.25 0 0 1 3.1 4.2",
    move: { all: { use: "thicken" } },
  },
  italic: {
    d: "M8.5 3.5h5.5M6 16.5h5.5M11.4 3.5L8.6 16.5",
    move: { all: { use: "lean", skew: 12 } },
  },
  underline: {
    d: { letter: "M6 3v5.5a4 4 0 0 0 8 0V3", line: "M4.5 16.5h11" },
    move: { letter: { use: "draw" }, line: { use: "draw-late", delay: 180 } },
  },
  heading: {
    d: "M5 3.5v13M15 3.5v13M5 10h10",
    move: { all: { use: "draw" } },
  },
  quote: {
    also: "citation",
    d: {
      one: "M8 5C5.2 5.8 3.25 8 3.25 11.75a2.4 2.4 0 1 0 2.4-2.4c-.9 0-1.6.35-2.1 1",
      two: "M16.75 5C13.95 5.8 12 8 12 11.75a2.4 2.4 0 1 0 2.4-2.4c-.9 0-1.6.35-2.1 1",
    },
    move: { one: { use: "nudge", y: -2 }, two: { use: "nudge", y: -2, delay: 80 } },
  },
  "align-left": {
    d: { long: "M3 4h14M3 12h14", short: "M3 8h8M3 16h8" },
    move: { short: { use: "nudge", x: 6 } },
  },
  "align-center": {
    d: { long: "M3 4h14M3 12h14", short: "M6 8h8M6 16h8" },
    move: { short: { use: "reach", time: 640, ease: "cubic-bezier(0.4, 0, 0.2, 1)" } },
  },
  "align-right": {
    d: { long: "M3 4h14M3 12h14", short: "M9 8h8M9 16h8" },
    move: { short: { use: "nudge", x: -6 } },
  },
  "list-numbers": {
    d: {
      one: "M3.25 4.5l1.5-1v4.25",
      two: "M3.25 13.1a1.4 1.4 0 1 1 2.5.9L3.25 16.75H6",
      three: "M9 5.75h8",
      four: "M9 14.75h8",
    },
    move: {
      one: { use: "draw" },
      two: { use: "draw-late", delay: 80 },
      three: { use: "draw-late", delay: 160 },
      four: { use: "draw-late", delay: 240 },
    },
  },
  strikethrough: {
    also: "cross out",
    d: {
      letter: "M13.25 6.25A3 3 0 0 0 10.4 4h-.9a2.9 2.9 0 0 0-2.4 4.4M6.75 13.5a3 3 0 0 0 3 2.5h.75a3 3 0 0 0 2.75-3.75",
      line: "M3.5 10h13",
    },
    move: { line: { use: "draw" } },
  },
  "align-justify": {
    also: "paragraph full",
    d: { one: "M3 4h14", two: "M3 8h14", three: "M3 12h14", four: "M3 16h14" },
    move: {
      one: { use: "draw" },
      two: { use: "draw-late", delay: 60 },
      three: { use: "draw-late", delay: 120 },
      four: { use: "draw-late", delay: 180 },
    },
  },
  indent: {
    also: "nest right",
    d: { lines: "M3 4h14M10 8h7M10 12h7M3 16h14", arrow: "M3.5 7.5L6 10l-2.5 2.5" },
    move: { arrow: { use: "nudge", x: 1.75 } },
  },
  outdent: {
    also: "left",
    d: { lines: "M3 4h14M10 8h7M10 12h7M3 16h14", arrow: "M6 7.5L3.5 10 6 12.5" },
    move: { arrow: { use: "nudge", x: -1.75 } },
  },
  superscript: {
    also: "power exponent footnote",
    d: { letter: "M3.25 7.5l7.25 9M10.5 7.5l-7.25 9", two: "M13.25 4.6a1.6 1.6 0 1 1 2.85 1L13.25 9H17" },
    move: { two: { use: "nudge", y: -1.5 } },
  },
  subscript: {
    also: "formula",
    d: { letter: "M3.25 3.5l7.25 9M10.5 3.5l-7.25 9", two: "M13.25 12.6a1.6 1.6 0 1 1 2.85 1L13.25 17H17" },
    move: { two: { use: "nudge", y: 1.25 } },
  },
  "text-size": {
    also: "font bigger smaller aa",
    d: { big: "M2.75 15.5L7 4.5l4.25 11M4.3 11.75h5.4", small: "M12 15.5l2.6-6.5 2.65 6.5M12.9 13.5h3.45" },
    move: {
      big: { use: "scale", scale: 0.85, origin: "7px 15.5px" },
      small: { use: "scale", scale: 1.2, origin: "14.6px 15.5px" },
    },
  },
  paragraph: {
    also: "pilcrow text block",
    d: "M10 17V3.5M13.5 17V3.5M15.5 3.5H8a3.5 3.5 0 0 0 0 7h2",
    move: { all: { use: "draw" } },
  },
  highlighter: {
    also: "marker mark colour text",
    d: {
      pen: "M6.25 11.25l6.35-6.85a1.6 1.6 0 0 1 2.3 0l1.2 1.2a1.6 1.6 0 0 1 0 2.3L9.25 14.25zM6.25 11.25L4.5 14.5h3.25l1.5-.25",
      line: "M3.5 17.25h13",
    },
    move: { pen: { use: "write" }, line: { use: "draw" } },
  },
  "text-wrap": {
    also: "line break fold",
    d: { lines: "M3 5h14M3 15h4", turn: "M3 10h11a2.5 2.5 0 0 1 0 5h-3.5M12.25 13.25L10.5 15l1.75 1.75" },
    offset: [0, 0.9],
    move: { turn: { use: "draw" } },
  },
  "line-height": {
    also: "spacing leading paragraph",
    d: {
      arrows: "M5 4v12M3.25 5.75L5 4l1.75 1.75M3.25 14.25L5 16l1.75-1.75",
      one: "M10 5.5h7",
      two: "M10 10h7",
      three: "M10 14.5h7",
    },
    move: { one: { use: "nudge", y: -1.5 }, three: { use: "nudge", y: 1.5 } },
  },
  spellcheck: {
    also: "grammar proof correct language",
    d: { letter: "M3 12.5L6.25 4l3.25 8.5M4.1 9.75h4.3", check: "M10.5 14l2.25 2.25L17.25 11" },
    move: { letter: { use: "draw" }, check: { use: "draw-late", delay: 180 } },
  },
  "clear-format": {
    also: "plain remove style text",
    d: { letter: "M5 6V4h9.5v2M10 4L8.25 15.5M6 15.5h4", cross: "M13 12.5l3.5 3.5M16.5 12.5L13 16" },
    move: { cross: { use: "turn", turn: 90, origin: "14.75px 14.25px" } },
  },
  "letter-case": {
    also: "uppercase lowercase capital aa change font",
    d: {
      big: "M2.75 15L6 5l3.25 10M3.9 11.5h4.2",
      small: "M12 12.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M17 9.75V15",
    },
    move: { small: { use: "scale", scale: 1.2, origin: "17px 15px" } },
  },
  "text-cursor": {
    also: "i-beam caret insert type edit",
    d: {
      beam: "M7 3.5c1.75 0 3 1 3 2.5v8c0 1.5-1.25 2.5-3 2.5M13 3.5c-1.75 0-3 1-3 2.5M13 16.5c-1.75 0-3-1-3-2.5",
      bar: "M8.25 10h3.5",
    },
    move: { beam: { use: "even", x: 2.25 }, bar: { use: "even", x: 2.25 } },
  },
  "page-break": {
    also: "new page split print document",
    d: {
      top: "M5 7V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V7",
      line: "M3 10h2M7.5 10h1.75M11.75 10h1.75M15.75 10H17",
      bottom: "M5 13v2.5A1.5 1.5 0 0 0 6.5 17h7a1.5 1.5 0 0 0 1.5-1.5V13",
    },
    move: { top: { use: "nudge", y: 0.9 }, bottom: { use: "nudge", y: -0.9 } },
  },
  "table-of-contents": {
    also: "toc outline index chapters document",
    d: {
      one: "M3.5 5h8",
      two: "M6 10h5.5",
      three: "M3.5 15h8",
      first: "M16.5 5v.01",
      second: "M16.5 10v.01",
      third: "M16.5 15v.01",
    },
    move: {
      one: { use: "draw" },
      two: { use: "draw-late", delay: 100 },
      three: { use: "draw-late", delay: 200 },
      first: { use: "dot-in", origin: "16.5px 5px" },
      second: { use: "dot-in", origin: "16.5px 10px", delay: 100 },
      third: { use: "dot-in", origin: "16.5px 15px", delay: 200 },
    },
  },
  "letter-spacing": {
    also: "tracking kerning typography gap character",
    d: { left: "M3.5 3v14", right: "M16.5 3v14", letter: "M6.75 14.5l3.25-9 3.25 9M8 12h4" },
    move: { left: { use: "nudge", x: -1 }, right: { use: "nudge", x: 1 } },
  },
  "drop-cap": {
    also: "initial first letter typography editorial paragraph",
    d: { letter: "M3 3h2a4 4 0 0 1 0 8H3z", beside: "M12 4h5M12 9.5h5", under: "M3 14h14M3 17h9" },
    move: {
      letter: { use: "settle", x: 0, y: -0.9 },
      beside: { use: "draw-late", delay: 150 },
      under: { use: "draw-late", delay: 250 },
    },
  },
  footnote: {
    also: "reference asterisk citation note source",
    d: {
      text: "M3 8h7.5",
      star: "M14.5 3v5M12.35 4.25l4.3 2.5M16.65 4.25l-4.3 2.5",
      rule: "M3 12.5h4",
      note: "M3 16.5h14",
    },
    offset: [0, -0.25],
    move: { star: { use: "turn", turn: 60, origin: "14.5px 5.5px" }, note: { use: "draw-late", delay: 200 } },
  },
  "shift-key": {
    also: "keyboard capital uppercase modifier arrow",
    d: "M11.5 5L10 3.5 3.5 10h3.25v5.5a1 1 0 0 0 1 1h4.5a1 1 0 0 0 1-1V10h3.25l-2.25-2.25",
    move: { all: { use: "press" } },
  },
  "command-key": {
    also: "keyboard shortcut modifier hotkey mac",
    d: "M7.75 7.75H5.5a2.25 2.25 0 1 1 2.25-2.25v9a2.25 2.25 0 1 1-2.25-2.25h9a2.25 2.25 0 1 1-2.25 2.25v-9a2.25 2.25 0 1 1 2.25 2.25H7.75",
    move: { all: { use: "draw" } },
  },
  citation: {
    also: "ai source reference cite footnote evidence rag",
    d: {
      left: "M12.75 3h-1.5v7h1.5",
      right: "M16 3h1.5v7H16",
      dot: "M14.4 6.5v.01",
      text: "M2.5 4h5.5M2.5 9h5.5M2.5 14.5h15",
    },
    move: { left: { use: "nudge", x: -1 }, right: { use: "nudge", x: 1 }, dot: { use: "light" }, text: { use: "draw", delay: 120 } },
  },
  rewrite: {
    also: "ai rephrase improve reword edit tone",
    d: {
      rough: "M3 6.5c.8-4 2.6-4 2.8-1s1.6 3.5 2.6 0 2.4-3.5 2.6-.5 1.4 3.5 2.6.5 1.9-2.5 3.4-1.5",
      clean: "M3 12h14M3 16.5h8",
    },
    move: { rough: { use: "tug", origin: "3px 5px" }, clean: { use: "draw-late", delay: 200 } },
  },
  summarize: {
    also: "ai summary shorten tldr digest key points",
    d: {
      text: "M3 3h14M3 6.75h14",
      brace: "M3 10.25c0 1.9 1 2.5 2.7 2.5h1.8c1.5 0 2.5.4 2.5 1.5 0-1.1 1-1.5 2.5-1.5h1.8c1.7 0 2.7-.6 2.7-2.5",
      short: "M7 17.5h6",
    },
    move: { text: { use: "nudge", y: 1 }, short: { use: "draw-late", delay: 200 } },
  },
  backspace: {
    also: "keyboard delete erase key back",
    d: {
      key: "M10 4.5h5a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5H7.9a2.5 2.5 0 0 1-1.95-.94L2.5 10l3.8-4.7",
      cross: "M9.5 8l4 4M13.5 8l-4 4",
    },
    move: { key: { use: "draw" }, cross: { use: "scale", scale: 0.5, origin: "11.5px 10px" } },
  },
  "option-key": {
    also: "keyboard alt modifier mac shortcut",
    d: {
      long: "M2.5 5.5h4l6.5 9.5h4.5",
      short: "M12.5 5.5h5",
    },
    move: { long: { use: "draw" }, short: { use: "draw-late", delay: 200 } },
  },
  "tab-key": {
    also: "keyboard indent next field",
    d: {
      on: "M2.5 6h10M9.5 3l3 3-3 3",
      end: "M17 3v6",
      back: "M17.5 14h-10M10.5 11l-3 3 3 3",
      start: "M3 11v6",
    },
    move: { on: { use: "nudge", x: 1.25 }, back: { use: "nudge", x: -1.25 } },
  },
  "space-bar": {
    also: "keyboard key blank gap",
    d: {
      key: "M12.5 5.5H15A2.5 2.5 0 0 1 17.5 8v4a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 12V8A2.5 2.5 0 0 1 5 5.5h4",
      sign: "M6.5 9v2.25h7V9",
    },
    move: { key: { use: "draw" }, sign: { use: "settle", y: 1 } },
  },
  "caps-lock": {
    also: "keyboard capitals uppercase shift",
    d: {
      arrow: "M12 5L10 3 3.5 9.5h3.25v2.5a1 1 0 0 0 1 1h4.5a1 1 0 0 0 1-1V9.5h3.25l-2.25-2.25",
      light: "M6.5 16.75h7",
    },
    move: { arrow: { use: "nudge", y: -0.75 }, light: { use: "light" } },
  },
};
