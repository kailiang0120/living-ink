// Animated icon set, drawn for this system. Load with icons.css. Rules: references/design.md, "Icons".
//   <svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg>
// An icon plays once when its link, button or label is pointed at, tapped or reached by keyboard.
// Add data-play to play it as it appears, or call playIcon(svg).
// Grid 20 by 20, stroke 1.5, round ends. Closed shapes have one gap: the "pen lift".
(() => {
  const circle = "M16.06 6.5A7 7 0 1 1 13.5 3.94";
  const square = "M14 3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h4.5";
  const field = "M14.5 5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3H11";
  const tray = "M3.5 13.5v.5a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-.5";

  // Each icon is one path, or named parts that icons.css moves separately
  const groups = {
    Actions: {
      add: "M10 4v12M4 10h12",
      minus: "M4 10h12",
      close: "M5 5l10 10M15 5L5 15",
      check: "M4 10.5l4 4 8-9",
      search: "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17",
      edit: "M10 7.5L4.5 13l-1 3.5 3.5-1 8-8a1.77 1.77 0 0 0-2.5-2.5",
      delete: { lid: "M3.5 5.5h13M8 5.5V4a1.5 1.5 0 0 1 1.5-1.5h1A1.5 1.5 0 0 1 12 4v1.5", bin: "M5 5.5l.7 9.2A2.5 2.5 0 0 0 8.2 17h3.6a2.5 2.5 0 0 0 2.5-2.3l.42-5.5" },
      encircle: { ring: "M13 4.2C8.4 2.7 3 5.4 3 10.2c0 4.3 4.4 6.3 8.4 5.8 3.8-.5 5.9-3.1 5.6-6.1C16.6 6.2 12.4 4.1 7.6 5.6" },
      copy: { back: "M4 12.2A3 3 0 0 1 3 10V6a3 3 0 0 1 3-3h4a3 3 0 0 1 2.2 1", front: "M10 7h4a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3z" },
      link: { one: "M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.54 3.54 0 0 0-5-5l-1 1", two: "M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.54 3.54 0 0 0 5 5l1-1" },
      download: { arrow: "M10 3v9.5M6 8.5l4 4 4-4", tray },
      upload: { arrow: "M10 12.5V3M6 7l4-4 4 4", tray },
      undo: "M7 3.5L3.5 7 7 10.5M3.5 7H12a4.75 4.75 0 0 1 0 9.5H7",
      refresh: "M16.5 10a6.5 6.5 0 1 1-2-4.7L16.5 7M16.5 3v4h-4",
      // A funnel, open at the top and the spout so the grains can run through. They only show while it plays
      filter: { funnel: "M8.5 3.5h-4a1 1 0 0 0-.77 1.64L8 10.25v6.25M11.5 3.5h4a1 1 0 0 1 .77 1.64L12 10.25v4.25", grain: "M10 1v.01", last: "M10 1v.01" },
      sort: { down: "M6 4v12M3 13l3 3 3-3", up: "M14 16V4M11 7l3-3 3 3" },
      settings: { one: "M3 6.5h6.25M13.75 6.5H17M9.25 6.5a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0", two: "M3 13.5h2.25M9.75 13.5H17M5.25 13.5a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0" },
      redo: "M13 3.5L16.5 7 13 10.5M16.5 7H8a4.75 4.75 0 0 0 0 9.5h5",
      cut: { one: "M3 6a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0M7 7.4L16.5 15", two: "M3 14a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0M7 12.6L16.5 5" },
      save: { body: "M17 13.5V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h6.75a2 2 0 0 1 1.4.6l2.25 2.25a2 2 0 0 1 .6 1.4V10M6.5 17v-4.5h7V17", shutter: "M7 3v3.5h5V3" },
      share: { nodes: "M3 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12.75 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12.75 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0", up: "M6.8 9.1L13 5.95", down: "M6.8 10.9L13 14.05" },
      attach: "M15.47 9.7L11.14 14.87A4 4 0 0 1 5.01 9.73L9.99 3.79A2.75 2.75 0 0 1 14.2 7.33L9.54 12.88A1.4 1.4 0 0 1 7.4 11.08L11.09 6.67",
      pin: { body: "M12 6.25V7.5l3 4.5H5l3-4.5V3M6.5 3h7", needle: "M10 12v5" },
      star: "M12.2 7.62L17.23 8.3L13.57 11.81L14.47 16.8L10 14.4L5.53 16.8L6.43 11.81L2.77 8.3L7.8 7.62L10 3.05L10.62 4.33",
      heart: "M13.3 3.97A3.7 3.7 0 0 0 10 6a3.7 3.7 0 0 0-7 1.7c0 3.2 3.2 6 7 8.8 3.8-2.8 7-5.6 7-8.8a3.7 3.7 0 0 0-.5-1.88",
      flag: { pole: "M4.5 17V3", cloth: "M4.5 4c3-1.5 5 .8 7.5.7M15.5 7v4.5c-5 1.5-7-1.5-11 0" },
      tag: "M9.6 3H5a2 2 0 0 0-2 2v4.6a2 2 0 0 0 .6 1.4l5.4 5.4a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8L13.6 6.2M11 3.6A2 2 0 0 0 9.6 3M6.75 6.75v.01",
      "zoom-in": "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17M9 6.75v4.5M6.75 9h4.5",
      "zoom-out": "M14.45 9.77A5.5 5.5 0 1 0 12.89 12.89L17 17M6.75 9h4.5",
      expand: { one: "M12 3h5v5M17 3l-5.5 5.5", two: "M8 17H3v-5M3 17l5.5-5.5" },
      shrink: { one: "M16.75 8H12V3.25M12 8l5-5", two: "M3.25 12H8v4.75M8 12l-5 5" },
      drag: { one: "M6.9 4.75a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 4.75a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", two: "M6.9 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", three: "M6.9 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M11.9 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0" },
      "filter-off": { funnel: "M12 10.25l4.27-5.11a1 1 0 0 0-.77-1.64h-11a1 1 0 0 0-.77 1.64L8 10.25v6.25", cross: "M12.75 13l4 4M16.75 13l-4 4" },
      repeat: { one: "M4 9.5V8a2.5 2.5 0 0 1 2.5-2.5h10M13.75 2.75L16.5 5.5l-2.75 2.75", two: "M16 10.5V12a2.5 2.5 0 0 1-2.5 2.5h-10M6.25 17.25L3.5 14.5l2.75-2.75" },
      crop: { one: "M6 2.75V12a2 2 0 0 0 2 2h9.25", two: "M2.75 6H12a2 2 0 0 1 2 2v9.25" },
      power: { ring: "M13.5 5a6.5 6.5 0 1 1-7 0", line: "M10 3v6.5" },
    },
    Navigation: {
      menu: { one: "M3 6h14", two: "M3 10h14", three: "M3 14h9" },
      more: { one: "M4.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", two: "M9.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", three: "M14.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0" },
      home: { house: "M12.5 5.08L10 2.9 3 9v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9l-1.8-1.6", door: "M8 17v-4h4v4" },
      "arrow-left": "M16.5 10h-13M8.5 5l-5 5 5 5",
      "arrow-right": "M3.5 10h13M11.5 5l5 5-5 5",
      "arrow-up": "M10 16.5v-13M5 8.5l5-5 5 5",
      "arrow-down": "M10 3.5v13M5 11.5l5 5 5-5",
      "chevron-left": "M12.5 5l-5 5 5 5",
      "chevron-right": "M7.5 5l5 5-5 5",
      "chevron-up": "M5 12.5l5-5 5 5",
      "chevron-down": "M5 7.5l5 5 5-5",
      external: { box: "M15.5 11.5V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3h2.5", arrow: "M12 3h5v5M17 3l-7 7" },
      "sign-out": { box: "M8 3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h2", arrow: "M8 10h9M13 6l4 4-4 4" },
    },
    Objects: {
      user: { head: "M13.13 5.63A3.25 3.25 0 1 1 10.87 3.37", body: "M3.75 17a6.25 5 0 0 1 12.5 0" },
      users: { one: "M4.75 7a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0M2.5 16.5a5 4.5 0 0 1 10 0", two: "M13 4.5a2.75 2.75 0 0 1 0 5M15 12.4a5 4.5 0 0 1 2.5 4.1" },
      calendar: { page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z", pegs: "M7 2.5v4M13 2.5v4", line: "M3 9.5h10.5" },
      // For waiting. The glass looks the same upside down, so it can turn over and stop there
      hourglass: { glass: "M9.75 3H6.5a1 1 0 0 0-1 1v.6a3.5 3.5 0 0 0 1.1 2.55l6.8 5.7a3.5 3.5 0 0 1 1.1 2.55V16a1 1 0 0 1-1 1h-3.25M12 3h1.5a1 1 0 0 1 1 1v.6a3.5 3.5 0 0 1-1.1 2.55l-6.8 5.7a3.5 3.5 0 0 0-1.1 2.55V16a1 1 0 0 0 1 1H8", sand: "M8.5 14.25h3" },
      clock: { ring: circle, minute: "M10 6v4", hour: "M10 10l2.5 2" },
      bell: { body: "M3.5 14h13M5 14V9a5 5 0 0 1 7.27-4.46M14.64 7.13A5 5 0 0 1 15 9v5", clapper: "M8.25 16.75a2 2 0 0 0 3.5 0" },
      mail: { box: "M14.5 4.5a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3H11", flap: "M5.5 8l4.5 3.25L14.5 8" },
      file: { page: "M11 2.5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V11M11 2.5l5 5h-3a2 2 0 0 1-2-2z", line: "M7.5 13.5h5" },
      folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6",
      image: { frame: square, hill: "M3.2 14.5l3.6-3.6a1.5 1.5 0 0 1 2.1 0l5.9 5.9", sun: "M11.9 7.6a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0" },
      lock: { shackle: "M6.5 8.5v-2a3.5 3.5 0 0 1 7 0v2", body: "M6.5 8.5h7A2.5 2.5 0 0 1 16 11M16 14.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 14.5V11a2.5 2.5 0 0 1 2.5-2.5" },
      "eye-off": { eye: "M12.7 5.4c-.8-.4-1.7-.65-2.7-.65C5.5 4.75 2.5 10 2.5 10s3 5.25 7.5 5.25S17.5 10 17.5 10s-.6-1.4-1.9-2.8", slash: "M4 16.5l12-13" },
      eye: "M12.7 5.4c-.8-.4-1.7-.65-2.7-.65C5.5 4.75 2.5 10 2.5 10s3 5.25 7.5 5.25S17.5 10 17.5 10s-.6-1.4-1.9-2.8M7.75 10a2.25 2.25 0 1 0 4.5 0 2.25 2.25 0 1 0-4.5 0",
      key: "M3 13.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M9 11L17 3M12 8l2.25 2.25M15 5l2 2",
      shield: { body: "M16 6.4v3.1c0 3.8-2.5 6.5-6 8-3.5-1.5-6-4.2-6-8V5.1l6-2.4 3.3 1.3", check: "M7.25 10l2 2 3.5-4" },
      bulb: { glass: "M8 14.25v-.5c0-.9-.5-1.4-1-2a3.9 3.9 0 1 1 6 0c-.5.6-1 1.1-1 2v.5M8.5 17h3", one: "M4.25 9.25H2.75", two: "M5.9 5.15L4.85 4.1", three: "M10 3.5V2", four: "M14.1 5.15l1.05-1.05", five: "M15.75 9.25h1.5" },
      bolt: "M10 8.5h5.5l-6.5 9 1-6H4.5L11 2.5l-.4 2.5",
      target: { rings: "M14.66 8.36A6.25 6.25 0 1 1 11.64 5.34M11.41 10.35A2.5 2.5 0 1 1 9.65 8.59", arrow: "M9 11l8-8M14.25 2.75v3h3" },
      wrench: "M15.1 3.3L12.6 5.8v1.6h1.6l2.5-2.5a4.4 4.4 0 0 1-5.6 5.7l-5.2 5.2a1.9 1.9 0 0 1-2.7-2.7l5.2-5.2a4.4 4.4 0 0 1 3.4-5.6",
      box: { body: "M16.5 6.35v7.3L10 17.25l-6.5-3.6v-7.3L10 2.75l3.4 1.9", seam: "M3.5 6.35L10 10l6.5-3.65", edge: "M10 10v7.25" },
      gift: { lid: "M3 6.75h14v3.5H3zM10 6.75C7.5 6.75 6 5.9 6 4.5S8.8 2.2 10 6.75c1.2-4.55 4-3.65 4-2.25s-1.5 2.25-4 2.25", box: "M4.25 10.25V14a3 3 0 0 0 3 3h5.5a3 3 0 0 0 3-3v-.25M10 10.25V17" },
      cart: "M2.5 3.5h1.3a1.5 1.5 0 0 1 1.47 1.2L6.6 11.6a1.5 1.5 0 0 0 1.47 1.2h6.2a1.5 1.5 0 0 0 1.45-1.1L17 6.75H5.7M7.4 16.1a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M13.4 16.1a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0",
      truck: "M5 14.5H4A1.5 1.5 0 0 1 2.5 13V6.5A1.5 1.5 0 0 1 4 5h6.5a1 1 0 0 1 1 1v8.5H9M11.5 8h2.6a1.5 1.5 0 0 1 1.3.75l1.9 3.1a1.5 1.5 0 0 1 .2.75v.4a1.5 1.5 0 0 1-1.5 1.5M5.25 14.75a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M12.25 14.75a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
      door: { frame: "M3 17h14M5 17V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12", leaf: "M15 17V5M12 10.5v.01" },
      hammer: "M9.25 3.5H3.75v4h8.5c1.5-.6 2.75-.5 4.25.35-.5-2.75-2.1-4.35-4.5-4.35M7 7.5v7.75a1.5 1.5 0 0 0 3 0V7.5",
    },
    Interface: {
      sidebar: { frame: square, line: "M7.5 3v14" },
      ink: { drop: "M10 2.8c1.6 1.8 3.4 4 3.4 6.2a3.4 3.4 0 0 1-6.8 0c0-1.3.6-2.6 1.4-3.8", pool: "M3.5 16.3c2.1-1.5 4.2 1 6.5 0s4.4 1 6.5-.4" },
      colour: { drop: "M10 2.8c2.2 2.4 5 5.7 5 8.9a5 5 0 0 1-10 0c0-1.9 1-3.9 2.2-5.7", shine: "M10 14.2a2.4 2.4 0 0 0 2.4-2.4" },
      type: "M4.5 6.5v-2h11v2M10 4.5v11M7.5 15.5h5",
      space: { left: "M3 4v12M8 8l-2 2 2 2M6 10h4", right: "M17 4v12M12 8l2 2-2 2M14 10h-4" },
      shapes: { one: "M3.5 6.25a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0", two: "M12 3.75h4.5v4.5H12z", three: "M6.25 11.5l3 5.25h-6z", four: "M14.25 11.75v5M11.75 14.25h5" },
      button: { box: "M14 5h.5a3 3 0 0 1 3 3v1M9 14H5.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h5", pointer: "M11 10.5l6.5 2.4-2.8 1.1-1.1 2.8z" },
      "text-field": { box: field, caret: "M6 8v4" },
      dropdown: { box: field, arrow: "M7.5 9l2.5 2.5L12.5 9" },
      radio: { ring: circle, dot: "M12.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0" },
      switch: { track: "M12 5h1a5 5 0 0 1 0 10H7A5 5 0 0 1 7 5h2", knob: "M14.75 10a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 1 1 3.5 0" },
      tabs: { box: "M8.5 7.5H15a2 2 0 0 1 2 2V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5.5a2 2 0 0 1 2-2h1.5a2 2 0 0 1 2 2z", next: "M11.5 4.5H13A1.5 1.5 0 0 1 14.5 6" },
      checkbox: { box: square, tick: "M6.5 10.25L9 12.75l4.5-5" },
      status: { ring: circle, dot: "M8.4 10a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0" },
      mark: { lines: "M3 4.5h14M3 15.5h8", block: "M3.75 8h9.5v4h-9.5z" },
      window: { frame: square, line: "M3 7.5h14" },
      board: { one: "M4.5 3H7a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 7 17H4.5A1.5 1.5 0 0 1 3 15.5v-11A1.5 1.5 0 0 1 4.5 3z", two: "M13 3h2.5A1.5 1.5 0 0 1 17 4.5v5a1.5 1.5 0 0 1-1.5 1.5H13a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 13 3z", line: "M5.75 6.25v3M14.25 6.25v1.5" },
      tiles: { one: "M5 3h2.5A1.5 1.5 0 0 1 9 4.5v11A1.5 1.5 0 0 1 7.5 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", two: "M13.5 3H15a2 2 0 0 1 2 2v2a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 12 7V4.5A1.5 1.5 0 0 1 13.5 3z", three: "M13.5 11.5h2A1.5 1.5 0 0 1 17 13v2a2 2 0 0 1-2 2h-1.5a1.5 1.5 0 0 1-1.5-1.5V13a1.5 1.5 0 0 1 1.5-1.5z" },
      rows: { one: "M3.5 7h5v6h-5z", two: "M11.5 7h5v6h-5z", line: "M3 3.5h14M3 16.5h14" },
      table: { frame: square, line: "M3 7.75h14M3 12.25h14M8 7.75V17" },
      grid: { one: "M4.5 3H7a1.5 1.5 0 0 1 1.5 1.5V7A1.5 1.5 0 0 1 7 8.5H4.5A1.5 1.5 0 0 1 3 7V4.5A1.5 1.5 0 0 1 4.5 3z", two: "M13 3h2.5A1.5 1.5 0 0 1 17 4.5V7a1.5 1.5 0 0 1-1.5 1.5H13A1.5 1.5 0 0 1 11.5 7V4.5A1.5 1.5 0 0 1 13 3z", three: "M4.5 11.5H7A1.5 1.5 0 0 1 8.5 13v2.5A1.5 1.5 0 0 1 7 17H4.5A1.5 1.5 0 0 1 3 15.5V13a1.5 1.5 0 0 1 1.5-1.5z", four: "M13 11.5h2.5A1.5 1.5 0 0 1 17 13v2.5a1.5 1.5 0 0 1-1.5 1.5H13a1.5 1.5 0 0 1-1.5-1.5V13a1.5 1.5 0 0 1 1.5-1.5z" },
      list: { dots: "M3.4 5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M3.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0M3.4 15a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", one: "M8 5h9", two: "M8 10h9", three: "M8 15h9" },
      layers: { top: "M17 6.75l-7 3.75-7-3.75L10 3l3.9 2.1", middle: "M3 10.25L10 14l7-3.75", bottom: "M3 13.5l7 3.75 7-3.75" },
    },
    Status: {
      info: { ring: circle, mark: "M10 9.5v4M10 6.6v.01" },
      help: { ring: circle, mark: "M8 8a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.3M10 13.6v.01" },
      success: { ring: circle, check: "M6.75 10.25L9 12.5l4.25-4.75" },
      warning: { frame: "M12.2 5.3l-.7-1.2a1.75 1.75 0 0 0-3 0L2.9 14a1.75 1.75 0 0 0 1.5 2.6h11.2a1.75 1.75 0 0 0 1.5-2.6L14 8.6", mark: "M10 8v3.5M10 13.9v.01" },
      sun: { core: "M6.75 10a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 1 0-6.5 0", rays: "M10 4V2.5M14.24 5.76l1.06-1.06M16 10h1.5M14.24 14.24l1.06 1.06M10 16v1.5M5.76 14.24L4.7 15.3M4 10H2.5M5.76 5.76L4.7 4.7" },
      moon: "M16.5 11.8A6.75 6.75 0 1 1 8.2 3.5a5.5 5.5 0 0 0 8.3 8.3z",
      error: { ring: circle, cross: "M7.6 7.6l4.8 4.8M12.4 7.6l-4.8 4.8" },
      block: { ring: circle, slash: "M5.05 5.05l9.9 9.9" },
    },
    Business: {
      briefcase: { handle: "M7 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5", body: "M17.32 8.47a3 3 0 0 1 .18 1.03V14a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V9.5a3 3 0 0 1 3-3h8.7M2.5 11.5h15" },
      building: { walls: "M14.94 4.5q.06.25.06.5V17M5 17V5a2 2 0 0 1 2-2h4.6M3 17h14M8.5 17v-3h3v3", low: "M8 10.5v.01M12 10.5v.01", high: "M8 6.75v.01M12 6.75v.01" },
      "id-card": { card: field, person: "M5.75 8.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M5 12.5a2.25 1.75 0 0 1 4.5 0", one: "M12 8.5h2.75", two: "M12 11.5h2.75" },
      wallet: { body: "M17 10v-.5a3 3 0 0 0-3-3H4.75a1.75 1.75 0 0 1 0-3.5H12a2 2 0 0 1 2 2v1.5M3 4.75V14a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-.5", strap: "M17 10h-2.75a1.75 1.75 0 0 0 0 3.5H17" },
      card: "M14.5 4.5a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3H11M2.5 8.25h15M5.75 12h2.5",
      coins: { back: "M8.6 6.2A4.25 4.25 0 1 1 13.8 11.35", front: "M2.75 12.25a4.75 4.75 0 1 0 9.5 0 4.75 4.75 0 1 0-9.5 0M7.5 10.75v3" },
      receipt: { paper: "M15.5 6.25V17l-1.83-1.5L11.84 17 10 15.5 8.16 17l-1.83-1.5L4.5 17V5a2 2 0 0 1 2-2h6.75", one: "M7.5 7.5h5", two: "M7.5 11h5" },
      percent: { one: "M4 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0", two: "M15 4.5l-10 11", three: "M12 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0" },
      bag: { handle: "M7.25 9V5.75a2.75 2.75 0 0 1 5.5 0V9", body: "M11.5 6.5H5.9a1.25 1.25 0 0 0-1.25 1.15l-.55 6.6A2.5 2.5 0 0 0 6.6 17h6.8a2.5 2.5 0 0 0 2.5-2.75l-.55-6.6" },
      store: { awning: "M11.5 3.5H5.2a1 1 0 0 0-.9.6L3 7.5a2.33 2.33 0 0 0 4.67 0 2.33 2.33 0 0 0 4.67 0 2.33 2.33 0 0 0 4.66 0l-1.3-3.4a1 1 0 0 0-.9-.6", walls: "M4.25 11v6h11.5v-6M8 17v-3.5h4V17" },
      bank: { roof: "M11.9 4.55L10 3.25 3 8h14l-2.25-1.53M3 17h14", one: "M5.5 14.25V10.75", two: "M10 14.25V10.75", three: "M14.5 14.25V10.75" },
      calculator: { body: "M15.1 4q.4.65.4 1.5v9a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4.4M7.5 6.25h5", low: "M7.5 10v.01M10 10v.01M12.5 10v.01", high: "M7.5 13.5v.01M10 13.5v.01M12.5 13.5v.01" },
      trophy: "M9.5 3.5H6V8a4 4 0 0 0 8 0V3.5h-1.5M6 5H3.5v1.25A2.75 2.75 0 0 0 6.1 9M14 5h2.5v1.25A2.75 2.75 0 0 1 13.9 9M10 12v5M6.75 17h6.5",
      education: { cap: "M12.3 5.2L10 4 2.5 7.75 10 11.5l7.5-3.75-2.3-1.15M5.5 9.75v3.5c2.5 2 6.5 2 9 0v-3.5", tassel: "M17.5 7.75v5" },
    },
    Charts: {
      "chart-bar": { axis: "M3 3v11a3 3 0 0 0 3 3h11", one: "M7.25 13.5v-3", two: "M11 13.5v-8", three: "M14.75 13.5V8.75" },
      "chart-line": { axis: "M3 3v11a3 3 0 0 0 3 3h11", line: "M6.5 12.5l3-4 3 2.5L16.5 5" },
      timeline: { one: "M3 5h7", two: "M7 10h8", three: "M11.5 15H17" },
      "chart-pie": { pie: "M8.75 5.25a6 6 0 1 0 6 6h-6z", slice: "M11.75 3a5.25 5.25 0 0 1 5.25 5.25h-5.25z" },
      "trend-up": { line: "M3 14.5L7.5 10l3 3L17 6.5", head: "M12.5 6H17v4.5" },
      "trend-down": { line: "M3 5.5L7.5 10l3-3 6.5 6.5", head: "M12.5 14H17V9.5" },
      gauge: { dial: "M4.26 15.5a7 7 0 1 1 11.48 0", needle: "M10 11.5L13 8" },
      hierarchy: { top: "M8 3h4v3.5H8z", wires: "M10 6.5V10M5.25 13.5v-2a1.5 1.5 0 0 1 1.5-1.5h6.5a1.5 1.5 0 0 1 1.5 1.5v2", low: "M3 13.5h4.5V17H3zM12.5 13.5H17V17h-4.5z" },
    },
    Documents: {
      clipboard: { board: "M15.5 5.35A3 3 0 0 1 16 7v7.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h.5M7.5 2.5h5v3h-5z", one: "M7.5 9.5h5", two: "M7.5 13h3" },
      note: { page: "M16.5 4.35A3 3 0 0 1 17 6v5.5L11.5 17H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h7M17 11.5h-2.5a3 3 0 0 0-3 3V17", one: "M6.5 7h6", two: "M6.5 10.5h3" },
      signature: { name: "M3 12.5c1.5-3 4-8 5.5-7.25S7 13 5.75 13.25 8 8.75 9.5 8.75s-.5 3.75.75 3.75 1.5-2 2.5-2 .25 2 1.5 2S16 11.5 17 11.5", line: "M3 16.5h14" },
      book: { cover: "M10 5.75C8 4.25 5.5 3.75 3 4v11c2.5-.25 5 0 7 1.5M10 5.75c1-.75 2.1-1.25 3.25-1.5M17 7v8c-2.5-.25-5 0-7 1.5V5.75", page: "M10 5.75c1-.75 2.1-1.25 3.25-1.5M17 7v8c-2.5-.25-5 0-7 1.5" },
      bookmark: "M14.95 5q.05.25.05.5V17l-5-3.5L5 17V5.5A2.5 2.5 0 0 1 7.5 3h4.6",
      archive: { lid: "M3 3.5h14v4H3z", box: "M4 7.5V14a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-3M8.25 11h3.5" },
      print: { body: "M6.5 7V3h7v4M6.5 14H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1.5", paper: "M6.5 11h7v6h-7z" },
      scan: { corners: "M3 7V6a3 3 0 0 1 3-3h1M13 3h1a3 3 0 0 1 3 3v1M17 13v1a3 3 0 0 1-3 3h-1M7 17H6a3 3 0 0 1-3-3v-1", beam: "M5.5 10h9" },
      "file-add": { page: "M11 2.5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V11M11 2.5l5 5h-3a2 2 0 0 1-2-2z", sign: "M10 10.75v4M8 12.75h4" },
      "folder-open": { back: "M3.2 15V6.5a3 3 0 0 1 3-3h1.4a2 2 0 0 1 1.5.7L10.5 6", front: "M13 6a2.5 2.5 0 0 1 2.4 1.8M3.2 15.2l1.9-4.9A1.9 1.9 0 0 1 6.9 9h9.2a1.3 1.3 0 0 1 1.25 1.75l-1.6 4.5A1.9 1.9 0 0 1 14 16.5H4.5a1.5 1.5 0 0 1-1.3-1.3" },
      "folder-add": { folder: "M14 6a3 3 0 0 1 3 3v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1.6a2 2 0 0 1 1.5.7L10.5 6", sign: "M10 9v4.5M7.75 11.25h4.5" },
      inbox: "M3 11.5V14a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-2.5h-3.6l-1.2 2H7.8l-1.2-2H3l1.7-6.2A3 3 0 0 1 7.6 3h4.8a3 3 0 0 1 2.3 1.1M16.1 8.2l.9 3.3",
    },
    Communication: {
      chat: { bubble: "M17.3 5.5a3 3 0 0 1 .2 1V11a3 3 0 0 1-3 3H9.5L6 17v-3h-.5a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3h8.7", one: "M6.5 8.75v.01", two: "M10 8.75v.01", three: "M13.5 8.75v.01" },
      send: "M15.6 6.8l-3.8 10.4-3.3-5.7-5.7-3.3L17 3l-8.5 8.5",
      phone: "M5.52 12.02A12.5 12.5 0 0 1 3 4.5 1.5 1.5 0 0 1 4.5 3h2a1.5 1.5 0 0 1 1.45 1.1l.6 2.2a1.5 1.5 0 0 1-.4 1.45L7 8.9a11 11 0 0 0 4.1 4.1l1.15-1.15a1.5 1.5 0 0 1 1.45-.4l2.2.6A1.5 1.5 0 0 1 17 13.5v2a1.5 1.5 0 0 1-1.5 1.5 12.5 12.5 0 0 1-7.52-2.52",
      at: "M13 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0v1.25a2 2 0 0 0 4 0V10a7 7 0 1 0-2.9 5.7",
      megaphone: { horn: "M13 8V4L7.25 7H5.5a2.75 2.75 0 0 0 0 5.5h1.75L13 15.5v-4M6.25 12.5v2.75a1.75 1.75 0 0 0 3.5 0V14", sound: "M15.75 7a4 4 0 0 1 0 5.5" },
      comment: { bubble: "M13.6 3.9A6.75 6.75 0 0 0 4.2 12.7L3 17l4.5-1.1A6.75 6.75 0 0 0 16.2 6.5", one: "M7.5 8.25H13", two: "M7.5 11.5h3" },
      reply: "M7.5 4.5L3 9l4.5 4.5M3 9h8a6 6 0 0 1 6 6v1",
      "mail-open": { box: "M17 8.75V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8.5l5.9-4.9a1.7 1.7 0 0 1 2.2 0l3.3 2.75", flap: "M6 10.5l4 2.9 4-2.9" },
      "bell-off": { body: "M3.5 14h13M5 14V9a5 5 0 0 1 7.27-4.46M14.64 7.13A5 5 0 0 1 15 9v5", clapper: "M8.25 16.75a2 2 0 0 0 3.5 0", slash: "M4 17L16 3.5" },
      "thumbs-up": "M6.5 9l3.2-5.6a1.9 1.9 0 0 1 2.1 2.3L11.4 8h3.4a2 2 0 0 1 1.9 1.4M16.5 12.4l-.45 2.4A2 2 0 0 1 14 16.5H6.5V9M3.5 9v7.5",
      "thumbs-down": "M6.5 11l3.2 5.6a1.9 1.9 0 0 0 2.1-2.3l-.4-2.3h3.4a2 2 0 0 0 1.9-1.4M16.5 7.6l-.45-2.4A2 2 0 0 0 14 3.5H6.5V11M3.5 11V3.5",
      smile: { ring: circle, eyes: "M7.6 8v.01M12.4 8v.01", mouth: "M6.9 11.6a3.3 3.3 0 0 0 6.2 0" },
      language: { one: "M3 5.5h7.5M6.75 3.5v2M9 5.5c-.5 3-2.5 5.5-5.25 6.5M5 7.75c.8 1.75 2 3 3.75 3.9", two: "M10 17l3.5-8 3.5 8M11.2 14.25h4.6" },
      support: "M13.7 4.06A7 7 0 1 1 11.2 3.1M7.25 10a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0M5.05 5.05l3 3M11.95 11.95l3 3M5.05 14.95l3-3M11.95 8.05l3-3",
    },
    "Places and time": {
      "map-pin": "M15.4 6.5a5.75 5.75 0 0 1 .35 2c0 3.1-2.75 6-5.75 9-3-3-5.75-5.9-5.75-9a5.75 5.75 0 0 1 8.6-5M8 8.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
      globe: { ring: circle, equator: "M3 10h14", meridian: "M10 3a3 7 0 0 1 0 14 3 7 0 0 1 0-14" },
      history: { ring: "M3.5 10a6.5 6.5 0 1 0 2-4.7L3.5 7M3.5 3v4h4", hands: "M10 6.5V10l2.5 1.5" },
      "calendar-check": { page: "M6 4.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3z", pegs: "M7 2.5v4M13 2.5v4", sign: "M7 11.25l2.25 2.25 4-4.5" },
      timer: { ring: "M15.2 8A6 6 0 1 1 13 5.8", crown: "M8 2.75h4M10 2.75V5", hand: "M10 11V8" },
      alarm: { ring: "M14.76 8A5.5 5.5 0 1 1 12.75 5.99", hands: "M10 8v2.75l1.75 1.25", ears: "M3 6l2.75-2.75M17 6l-2.75-2.75", feet: "M6 15.25l-1.25 1.5M14 15.25l1.25 1.5" },
      compass: { ring: circle, needle: "M13 7l-1.7 4.3L7 13l1.7-4.3z" },
      map: "M12.5 5.5l-5-2-4.5 2v11l4.5-2 5 2 4.5-2V7.75M7.5 3.5v11M12.5 5.5v11M12.5 5.5L15 4.4",
      route: { ends: "M3.25 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M13.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0", line: "M6.75 15h6a2.5 2.5 0 0 0 0-5h-5.5a2.5 2.5 0 0 1 0-5h6" },
      plane: "M11.4 6.25V8L17 11.5V13l-5.6-1.6v3.2l1.8 1.4v1.25L10 16.5l-3.2.75V16l1.8-1.4v-3.2L3 13v-1.5L8.6 8V4.7c0-1.2.5-2.2 1.4-2.2.5 0 .9.3 1.1.8",
      car: "M5 14H3.75a1.25 1.25 0 0 1-1.25-1.25V11a2 2 0 0 1 1.6-1.95l.9-.3 1.6-2.9A2 2 0 0 1 8.35 4.8h3.2a2 2 0 0 1 1.65.85l2.1 3.1 1 .3a1.75 1.75 0 0 1 1.2 1.65v2.05A1.25 1.25 0 0 1 16.25 14h-.75M8.75 14h2.75M5 8.75h7M5.25 14.25a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M11.75 14.25a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0",
      bed: { frame: "M3 4.5V16M3 13.5h14V16", blanket: "M17 13.5V11a2.5 2.5 0 0 0-2.5-2.5H9.5v5", pillow: "M5 10.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0" },
    },
    "Devices and media": {
      laptop: { screen: "M15.8 5.55q.2.45.2.95V13H4V6.5A2.5 2.5 0 0 1 6.5 4h6.25", base: "M2.5 16h15" },
      mobile: "M14.4 5.25q.1.25.1.75v9a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 15V5A2.5 2.5 0 0 1 8 2.5h3.4M9.25 14.75h1.5",
      database: { drum: "M4 5.5a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0v9a6 2.5 0 0 0 12 0V9.25", ring: "M4 10a6 2.5 0 0 0 12 0" },
      server: { racks: "M17 6.5V7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8.75M5 11h10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2zM10 6h3.5M10 14h3.5", one: "M6.25 6v.01", two: "M6.25 14v.01" },
      cloud: "M14.6 8.55A3.5 3.5 0 0 1 14 15.5H6a3.5 3.5 0 0 1-.66-6.94A4.7 4.7 0 0 1 12.7 5.35",
      code: { left: "M6.5 5.5L2.5 10l4 4.5", right: "M13.5 5.5l4 4.5-4 4.5", slash: "M11.5 4l-3 12" },
      camera: { body: "M17.3 7.4a3 3 0 0 1 .2 1.1V13a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V8.5a3 3 0 0 1 3-3h.4a1.5 1.5 0 0 0 1.25-.67l.55-.83a1.5 1.5 0 0 1 1.25-.67h3.1a1.5 1.5 0 0 1 1.25.67l.9 1.36", lens: "M7.25 10.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0" },
      video: { body: "M12.75 8.5V12a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4.25", lens: "M12.75 11.25l4.75 2.5v-7.5l-4.75 2.5" },
      microphone: { head: "M12.75 6.1V10a2.75 2.75 0 0 1-5.5 0V5.75a2.75 2.75 0 0 1 4-2.45", cup: "M4.5 10a5.5 5.5 0 0 0 11 0", stem: "M10 15.5v2" },
      play: "M12.9 7.75L16.5 10 6 16.5v-13l3.9 2.4",
      pause: { left: "M7 4v12", right: "M13 4v12" },
      desktop: { screen: "M16.2 4.2q.8.7.8 1.8v5.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 11.5V6a2.5 2.5 0 0 1 2.5-2.5h7.25", stand: "M10 14v3M7 17h6" },
      volume: { speaker: "M10.5 6.7V4L6.25 7.25H4.5A1.5 1.5 0 0 0 3 8.75v2.5a1.5 1.5 0 0 0 1.5 1.5h1.75L10.5 16V9.8", near: "M13.25 7.75a3.4 3.4 0 0 1 0 4.5", far: "M15.5 5.5a6.5 6.5 0 0 1 0 9" },
      "volume-off": { speaker: "M10.5 6.7V4L6.25 7.25H4.5A1.5 1.5 0 0 0 3 8.75v2.5a1.5 1.5 0 0 0 1.5 1.5h1.75L10.5 16V9.8", cross: "M13.25 8l4 4M17.25 8l-4 4" },
      "microphone-off": { head: "M12.75 6.1V10a2.75 2.75 0 0 1-5.5 0V5.75a2.75 2.75 0 0 1 4-2.45", cup: "M4.5 10a5.5 5.5 0 0 0 11 0", stem: "M10 15.5v2", slash: "M4 16.5l12-13" },
      previous: { arrow: "M10.4 7.45L7 10l8 6V4l-2.6 1.95", line: "M4 4v12" },
      next: { arrow: "M9.6 7.45L13 10l-8 6V4l2.6 1.95", line: "M16 4v12" },
      stop: "M15.6 5.2q.4.6.4 1.3v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 13.5v-7A2.5 2.5 0 0 1 6.5 4H12",
      music: "M7.5 14.75a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 1 1 4.5 0V5.25L16.5 3.5v9.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 1 1 4.5 0",
      film: { board: "M12.75 9H3v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9h-.75", arm: "M3 9l13.2-3.5-.6-2.3L2.4 6.7zM6.6 5.6l1.9 1.9M10.8 4.5l1.9 1.9" },
      wifi: { dot: "M9.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", near: "M6.3 11.3a5.4 5.4 0 0 1 7.4 0", far: "M2.9 7.6a10.4 10.4 0 0 1 14.2 0" },
      battery: { body: "M14.6 7q.4.6.4 1.5v3a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 3 11.5v-3A2.5 2.5 0 0 1 5.5 6h5.75M17.25 9v2", one: "M6 9v2", two: "M9 9v2", three: "M12 9v2" },
      "qr-code": { corners: "M3.5 3.5H8V8H3.5zM12 3.5h4.5V8H12zM3.5 12H8v4.5H3.5z", low: "M12 12v.01M16.5 12v.01M14.25 14.25v.01", high: "M12 16.5v.01M16.5 16.5v.01" },
    },
    Text: {
      bold: "M6 10h4.75a3.25 3.25 0 0 1 0 6.5H6v-13h4.25a3.25 3.25 0 0 1 3.1 4.2",
      italic: "M8.5 3.5h5.5M6 16.5h5.5M11.4 3.5L8.6 16.5",
      underline: { letter: "M6 3v5.5a4 4 0 0 0 8 0V3", line: "M4.5 16.5h11" },
      heading: "M5 3.5v13M15 3.5v13M5 10h10",
      quote: { one: "M8 5C5.2 5.8 3.25 8 3.25 11.75a2.4 2.4 0 1 0 2.4-2.4c-.9 0-1.6.35-2.1 1", two: "M16.75 5C13.95 5.8 12 8 12 11.75a2.4 2.4 0 1 0 2.4-2.4c-.9 0-1.6.35-2.1 1" },
      "align-left": { long: "M3 4h14M3 12h14", short: "M3 8h8M3 16h8" },
      "align-center": { long: "M3 4h14M3 12h14", short: "M6 8h8M6 16h8" },
      "align-right": { long: "M3 4h14M3 12h14", short: "M9 8h8M9 16h8" },
      "list-numbers": { one: "M3.25 4.5l1.5-1v4.25", two: "M3.25 13.1a1.4 1.4 0 1 1 2.5.9L3.25 16.75H6", three: "M9 5.75h8", four: "M9 14.75h8" },
    },
    "People and access": {
      "user-add": { head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37", body: "M2.5 17a5.5 5 0 0 1 11 0", sign: "M15 8v4.5M12.75 10.25h4.5" },
      "user-remove": { head: "M11.13 5.63A3.25 3.25 0 1 1 8.87 3.37", body: "M2.5 17a5.5 5 0 0 1 11 0", sign: "M12.75 10h4.5" },
      "sign-in": { box: "M12 3h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-2", arrow: "M3 10h9M8 6l4 4-4 4" },
      unlock: { shackle: "M6.5 8.5v-2a3.5 3.5 0 0 1 6.8-1.2", body: "M6.5 8.5h7A2.5 2.5 0 0 1 16 11M16 14.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 14.5V11a2.5 2.5 0 0 1 2.5-2.5" },
      password: { box: field, one: "M5.65 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", two: "M9.4 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", three: "M13.15 10a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0" },
      accessibility: { head: "M8.75 4.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0", left: "M4 8q3 .75 6 .75", right: "M16 8q-3 .75-6 .75", body: "M10 8.75v3.5L7 17M10 12.25L13 17" },
    },
    Development: {
      terminal: { frame: square, prompt: "M6.5 7.5L9 10l-2.5 2.5", cursor: "M11 12.5h2.75" },
      branch: { trunk: "M4.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M4.25 15a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0M6 6.75v6.5", limb: "M6 11.5h5a3 3 0 0 0 3-3V6.75", tip: "M12.25 5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0" },
      bug: { body: "M11.75 8.25H6V12.5a4 4.5 0 0 0 8 0V9.5M7.25 8.25a2.75 2.75 0 0 1 5.5 0", left: "M6 11.75H3M6 9L3.75 7M6.5 14.5L4.25 16.5", right: "M14 11.75h3M14 9l2.25-2M13.5 14.5l2.25 2" },
      plugin: "M6.75 16.5H5A1.5 1.5 0 0 1 3.5 15V6.25h3.4a1.9 1.9 0 1 1 3.4 0h3.45v3.4a1.9 1.9 0 1 1 0 3.4v3.45H10",
      bot: { head: "M15.4 7.75q.6.7.6 1.75v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3h5.25", antenna: "M10 6.5V3", eyes: "M7.75 10.75v1.5M12.25 10.75v1.5" },
    },
    "Weather and nature": {
      rain: { cloud: "M14.4 6.6A3 3 0 0 1 14 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1", one: "M6.75 15v1.75", two: "M10 15v1.75", three: "M13.25 15v1.75" },
      snow: { cloud: "M14.4 6.6A3 3 0 0 1 14 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1", one: "M6.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", two: "M9.4 17a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0", three: "M12.4 15.25a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0" },
      storm: { cloud: "M14.4 6.6A3 3 0 0 1 14 12.5M6.5 12.5H6a3 3 0 0 1-.6-5.95A4.6 4.6 0 0 1 12 4.1", bolt: "M10.75 9.5l-2 4h3l-2 4" },
      temperature: { glass: "M10 9.25v1.95a3.5 3.5 0 1 1-4 0V4.75a2 2 0 0 1 3.95-.45", one: "M13.25 11H16", two: "M13.25 8h1.5", three: "M13.25 5H16" },
      leaf: { blade: "M16.4 6.5c-.3 4.9-2.7 8.25-6.9 8.25-3 0-4.75-2-4.75-4.6C4.75 5.5 9.75 3.75 16.5 3.5", vein: "M3.5 17c1.5-3.75 4-6.25 7.5-7.75" },
    },
    "Health and food": {
      pulse: "M3 10h3l2.25-5.5 3.5 11L14 10h3",
      "first-aid": { bag: "M7.25 6V5a2 2 0 0 1 2-2h1.5a2 2 0 0 1 2 2v1M16.4 7.2q.6.7.6 1.8v4.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h7.25", cross: "M10 9v4.5M7.75 11.25h4.5" },
      pill: { one: "M12.3 12.3l2.75-2.75a3.25 3.25 0 0 0 .75-3.41M14.38 4.44a3.25 3.25 0 0 0-3.93.51L7.7 7.7", two: "M12.3 12.3l-2.75 2.75a3.25 3.25 0 0 1-4.6-4.6L7.7 7.7z" },
      coffee: { cup: "M10.5 8H4v4.5a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4V8M14 9.25h.9a2.1 2.1 0 0 1 0 4.2h-1", one: "M7.25 5.5V3", two: "M10.75 5.5V3" },
      meal: { fork: "M3.75 3v3.5a2.5 2.5 0 0 0 5 0V3M6.25 3v14", knife: "M15.5 17V3c-1.9.8-3.25 3.4-3.25 6v2.5h3.25" },
    },
  };
  const icons = Object.assign({}, ...Object.values(groups));
  // Drawings whose visual middle is off the grid's middle: [right, down]. Corrected so all icons sit level.
  const offset = { bell: [0, 0.9], edit: [-0.5, 0.5], users: [0, 0.4], "bell-off": [0, 0.9], bug: [0, 1], education: [0, -0.5] };
  const part = (name, d) => `<path class="i-${name}" pathLength="1" d="${d}"/>`;

  function markup(name) {
    // The theme switch: the sun's disc grows into the moon's edge while the rays go and the bite is drawn
    if (name === "theme") return `<circle class="i-disc" cx="10" cy="10" r="3.25" pathLength="1"/>${part("rays", icons.sun.rays)}${part("bite", "M8.2 3.5a5.5 5.5 0 0 0 8.3 8.3")}`;
    const icon = icons[name];
    if (!icon) return "";
    return typeof icon === "string" ? part("all", icon) : Object.entries(icon).map(([key, d]) => part(key, d)).join("");
  }

  function fill(svg) {
    const name = svg.querySelector("use")?.getAttribute("href")?.replace("#icon-", "");
    if (!name) return;
    svg.dataset.icon = name;
    svg.setAttribute("viewBox", `${(offset[name] ?? [0, 0]).join(" ")} 20 20`);
    svg.innerHTML = markup(name);
    if ("play" in svg.dataset) play(svg);
  }

  // Plays to the end even if the pointer leaves, so icons never snap back
  function play(svg) {
    if (svg.classList.contains("play")) return;
    svg.classList.add("play");
    Promise.allSettled(svg.getAnimations({ subtree: true }).map((animation) => animation.finished))
      .then(() => svg.classList.remove("play"));
  }

  const triggers = ".empty, .points > li, .drop, .files li, .notice, .avatar, .input-wrap, .page-header li, [role=\"option\"], a, button, label, summary, [data-animate]";
  const playIn = (trigger) => trigger?.querySelectorAll("svg[data-icon]").forEach((svg) => { if (svg.closest(triggers) === trigger) play(svg); }); // a button inside plays its own
  document.addEventListener("pointerover", (event) => {
    const trigger = event.target.closest(triggers);
    if (trigger && !trigger.contains(event.relatedTarget)) playIn(trigger);
  });
  document.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) playIn(event.target.closest(triggers));
  });

  const fillAll = (root) => root.querySelectorAll("svg:has(> use[href^='#icon-'])").forEach(fill);
  fillAll(document);
  new MutationObserver((changes) => {
    for (const change of changes) for (const node of change.addedNodes) if (node.nodeType === 1 && node.isConnected) fillAll(node.parentNode);
  }).observe(document.documentElement, { childList: true, subtree: true });

  window.playIcon = play;
  window.designIcons = Object.fromEntries(Object.entries(groups).map(([group, set]) => [group, Object.keys(set)]));
})();
