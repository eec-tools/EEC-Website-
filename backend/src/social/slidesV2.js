// The human post layouts (November 2026), restyled to the EEC Marketing Brain (December 2026):
// only the six brand colours, in four themes that rotate per channel; Newsreader headlines with an
// italic accent line, IBM Plex Mono for small labels and sources, Outfit for body text and numbers;
// the EEC emblem (cut from the master logo, never recoloured) placed inside the layout; no DM
// button; "Created using AI" on every generated photo.
//
// Every post follows the beats: the mistake the reader recognises, what it cost them, why it
// happens (explained simply), the exact fix, and a plain takeaway.
//
// Carousel slides
//   photo_cover      { kicker (a question to the reader), title, photo, cta? }          photo full-bleed
//   statement_cover  { kicker, title, accent?, cta? }                                    text only
//   why              { kicker?, title, accent?, good {title, items}, bad {title, items}, rule_label?, rule }
//   check            { step ("1 of 5"), name, icon?, title (the pain), body (why, in plain words),
//                      table? [{label, value}] | big? {value, caption} | swatches? [{color, label, note}] | good/bad?,
//                      ask_label?, ask }
//   saver            { kicker?, title, items }                                           plain takeaway
// Single images
//   mistake          { kicker, title, accent?, got_label?, got [..], why?, ask_label?, items [..], photo? }
//   ready            { kicker, title, accent?, intro?, items [..], photo? }
//   update           { badge, title, value (the date or number), meaning, source? }
//   quotes           { kicker, title, accent?, columns [a, b]?, rows [{label}], close }
//   goodbad          { kicker, title, accent?, good {title, text}, bad {title, text}, intro?, items?, photo? }
// Any slide: audience pill ("For buyers") comes from the post; theme (see THEMES) is set by the
// server when the post is saved, so each post looks different from the channel's previous one.
// Older slides may still carry keyword and offer: they are no longer drawn.

const fs = require("fs");
const path = require("path");

const W = 1080;
const H = 1350;
// The six EEC brand colours. Nothing else is used (tints are these colours with transparency).
const BRAND = {
  deepInk: "#102C2B",
  emeraldTeal: "#087F68",
  globalBlue: "#2D6CDF",
  freshLime: "#A5D65C",
  softMist: "#F3F5EF",
  mutedGold: "#C8A04A",
};
const tint = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
// Roles: bg page; ink main text; sub second text; accent kicker, accent line, steps and big numbers;
// dark the strong boxes, with white as their text and label as their small labels; acc buttons and
// highlights, with ink text on them (accInk); soft / badSoft the good and bad panels; badge number
// and icon circles; bad the cross circles (badGlyph inside) and badText for "wrong" labels; line rules.
// logo: where the emblem sits ("top" header, or "bottom" brand strip).
const B = BRAND;
const THEMES = {
  mist: {
    name: "Light on Soft Mist",
    bg: B.softMist, ink: B.deepInk, sub: tint(B.deepInk, 0.74), accent: B.emeraldTeal, dark: B.deepInk, white: B.softMist, label: B.freshLime,
    acc: B.freshLime, accInk: B.deepInk, soft: tint(B.emeraldTeal, 0.1), badSoft: tint(B.mutedGold, 0.18), badge: tint(B.freshLime, 0.42), badgeInk: B.deepInk,
    bad: B.mutedGold, badGlyph: B.deepInk, badText: B.deepInk, okMark: B.emeraldTeal, okGlyph: B.softMist, line: tint(B.deepInk, 0.14), panel: B.softMist, logo: "top",
  },
  ink: {
    name: "Dark on Deep Ink",
    bg: B.deepInk, ink: B.softMist, sub: tint(B.softMist, 0.78), accent: B.freshLime, dark: B.softMist, white: B.deepInk, label: B.emeraldTeal,
    acc: B.freshLime, accInk: B.deepInk, soft: tint(B.softMist, 0.08), badSoft: tint(B.mutedGold, 0.16), badge: tint(B.freshLime, 0.22), badgeInk: B.freshLime,
    bad: B.mutedGold, badGlyph: B.deepInk, badText: B.mutedGold, okMark: B.freshLime, okGlyph: B.deepInk, line: tint(B.softMist, 0.18), panel: B.deepInk, logo: "bottom",
  },
  blue: {
    name: "Blue-led on Soft Mist",
    bg: B.softMist, ink: B.deepInk, sub: tint(B.deepInk, 0.74), accent: B.globalBlue, dark: B.globalBlue, white: B.softMist, label: tint(B.softMist, 0.86),
    acc: B.freshLime, accInk: B.deepInk, soft: tint(B.globalBlue, 0.09), badSoft: tint(B.mutedGold, 0.18), badge: tint(B.globalBlue, 0.14), badgeInk: B.globalBlue,
    bad: B.mutedGold, badGlyph: B.deepInk, badText: B.deepInk, okMark: B.globalBlue, okGlyph: B.softMist, line: tint(B.deepInk, 0.14), panel: B.softMist, logo: "bottom",
  },
  teal: {
    name: "Teal-led on Soft Mist",
    bg: B.softMist, ink: B.deepInk, sub: tint(B.deepInk, 0.74), accent: B.emeraldTeal, dark: B.emeraldTeal, white: B.softMist, label: tint(B.softMist, 0.86),
    acc: B.mutedGold, accInk: B.deepInk, soft: tint(B.emeraldTeal, 0.1), badSoft: tint(B.mutedGold, 0.18), badge: tint(B.emeraldTeal, 0.14), badgeInk: B.emeraldTeal,
    bad: B.mutedGold, badGlyph: B.deepInk, badText: B.deepInk, okMark: B.emeraldTeal, okGlyph: B.softMist, line: tint(B.deepInk, 0.14), panel: B.softMist, logo: "top",
  },
};
const THEME_KEYS = Object.keys(THEMES);
const DEFAULT_THEME = "mist";
// The next theme after the channel's previous one, so two posts in a row never look the same.
function nextTheme(previous) {
  const i = THEME_KEYS.indexOf(previous);
  return THEME_KEYS[(i + 1) % THEME_KEYS.length];
}
const themeOf = (slides) => ((slides || []).find((x) => x && THEMES[x.theme]) || {}).theme || null;
// The palette in use. tree() sets it for each slide before the layout is built (synchronously).
let C = THEMES[DEFAULT_THEME];
const SERIF = "Newsreader";
const MONO = "IBM Plex Mono";
const TYPES = ["photo_cover", "statement_cover", "why", "check", "saver", "mistake", "ready", "update", "quotes", "goodbad"];
const SINGLE = ["mistake", "ready", "update", "quotes", "goodbad"];

const ICONS = {
  size: '<path d="M4 20 20 4M4 20v-6M4 20h6M20 4h-6M20 4v6"/>',
  colour: '<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>',
  weight: '<path d="M12 3v18M6 21h12M4 7h16"/><path d="M4 7 1.5 13a3 3 0 0 0 5 0zM20 7l-2.5 6a3 3 0 0 0 5 0z"/>',
  moisture: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  pack: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  lab: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  document: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>',
  ship: '<path d="M3 17l2 4h14l2-4H3zM5 17V11h14v6M9 11V6h6v5M12 3v3"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  wash: '<path d="M3 7h18l-2 13H5z"/><path d="M7 11c1.5 1.5 3 1.5 5 0s3.5-1.5 5 0"/>',
  thermometer: '<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
};
const ICON_KEYS = Object.keys(ICONS);
const GLYPH = { tick: '<path d="m5 12 5 5 9-10"/>', cross: '<path d="M6 6l12 12M18 6 6 18"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
const svgUri = (inner, color) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
  ).toString("base64")}`;

let emblem = null;
const emblemUri = () => emblem || (emblem = `data:image/png;base64,${fs.readFileSync(path.join(__dirname, "assets", "eec-emblem.png")).toString("base64")}`);

let fonts = null;
function loadFonts() {
  if (fonts) return fonts;
  const dir = path.join(__dirname, "assets");
  const font = (name, file, weight, style = "normal") => ({ name, data: fs.readFileSync(path.join(dir, file)), weight, style });
  fonts = [
    ...[400, 500, 600, 700, 800].map((w) => font("Outfit", `outfit-latin-${w}-normal.woff`, w)),
    font(SERIF, "newsreader-latin-500-normal.woff", 500),
    font(SERIF, "newsreader-latin-400-italic.woff", 400, "italic"),
    font(SERIF, "newsreader-latin-500-italic.woff", 500, "italic"),
    font(MONO, "ibm-plex-mono-latin-400-normal.woff", 400),
  ];
  return fonts;
}

const h = (type, style, ...children) => ({
  type,
  props: { style: { display: "flex", flexShrink: 0, ...style }, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== "") },
});
const img = (src, w, ht, style = {}) => ({ type: "img", props: { src, width: w, height: ht, style } });
function sizeFor(text, steps) {
  const n = String(text || "").length;
  for (const [maxLen, size] of steps) if (n <= maxLen) return size;
  return steps[steps.length - 1][1];
}

// ---------- parts ----------
// The emblem with the company name. It always sits inside the layout (the header, or a brand strip
// at the foot of the page), never as a floating white badge. On a dark page the strip is Soft Mist,
// so the emblem keeps its own colours.
function lockup({ ink = C.ink, line = C.line, size = 76 } = {}) {
  return h(
    "div",
    { alignItems: "center" },
    img(emblemUri(), size, size),
    h(
      "div",
      { flexDirection: "column", marginLeft: 16, paddingLeft: 16, borderLeft: `2px solid ${line}`, fontSize: 25, fontWeight: 700, color: ink, lineHeight: 1.15 },
      h("div", {}, "Élan Exports"),
      h("div", {}, "Consultancy")
    )
  );
}
// The foot of the page: the emblem when the theme puts it at the bottom, and the website.
function brandStrip({ site = true, style = {} } = {}) {
  const darkPage = C.bg === BRAND.deepInk;
  const siteText = site ? h("div", { fontSize: 28, color: darkPage ? tint(BRAND.deepInk, 0.74) : C.sub }, "More at ", h("div", { fontWeight: 800, color: darkPage ? BRAND.deepInk : C.ink, marginLeft: 8 }, "eectrade.com")) : h("div", {});
  if (C.logo !== "bottom") return site ? h("div", { marginTop: "auto", justifyContent: "flex-end", borderTop: `2px solid ${C.line}`, paddingTop: 28, ...style }, siteText) : null;
  return h(
    "div",
    {
      marginTop: "auto",
      alignItems: "center",
      justifyContent: "space-between",
      ...(darkPage ? { backgroundColor: BRAND.softMist, borderRadius: 24, padding: "18px 28px" } : { borderTop: `2px solid ${C.line}`, paddingTop: 26 }),
      ...style,
    },
    lockup(darkPage ? { ink: BRAND.deepInk, line: tint(BRAND.deepInk, 0.14), size: 68 } : { size: 68 }),
    siteText
  );
}
const pill = (text) => h("div", { backgroundColor: C.dark, color: C.white, fontFamily: MONO, fontSize: 22, fontWeight: 400, letterSpacing: 3, textTransform: "uppercase", padding: "12px 22px", borderRadius: 40 }, text);
const kicker = (text, style = {}) => (text ? h("div", { fontFamily: MONO, fontSize: 26, fontWeight: 400, letterSpacing: 3, textTransform: "uppercase", color: C.accent, ...style }, text) : null);
// Headlines in Newsreader 500; the accent line in Newsreader italic.
function headline(title, accent, { big = [[30, 96], [50, 86], [80, 76], [999, 66]], style = {} } = {}) {
  const size = sizeFor(`${title || ""} ${accent || ""}`, big);
  return h(
    "div",
    { flexDirection: "column", fontFamily: SERIF, fontSize: size, fontWeight: 500, lineHeight: 1.06, letterSpacing: -1, color: C.ink, ...style },
    h("div", { flexDirection: "column" }, ...lines(title)),
    accent ? h("div", { flexDirection: "column", color: C.accent, fontStyle: "italic" }, ...lines(accent)) : null
  );
}
// Small uppercase labels in IBM Plex Mono.
const label = (text, style = {}) => h("div", { fontFamily: MONO, fontSize: 22, fontWeight: 400, letterSpacing: 3, textTransform: "uppercase", ...style }, text);
// Every generated photo carries this label (EEC Marketing Brain, December 2026).
const AI_LABEL = "Created using AI";
const aiTag = (style = {}) =>
  h("div", { position: "absolute", right: 18, bottom: 18, backgroundColor: tint(BRAND.deepInk, 0.78), color: BRAND.softMist, fontFamily: MONO, fontSize: 20, letterSpacing: 1, padding: "8px 14px", borderRadius: 10, ...style }, AI_LABEL);
const subText = (text, style = {}) => (text ? h("div", { fontSize: sizeFor(text, [[90, 40], [160, 36], [999, 32]]), lineHeight: 1.3, color: C.sub, fontWeight: 500, ...style }, text) : null);
function askBox(boxLabel, text, style = {}) {
  if (!text) return null;
  return h(
    "div",
    { flexDirection: "column", backgroundColor: C.dark, color: C.white, borderRadius: 28, padding: "34px 42px", ...style },
    label(boxLabel || "Ask for", { color: C.label, marginBottom: 12 }),
    h("div", { fontSize: sizeFor(text, [[50, 42], [100, 38], [999, 34]]), lineHeight: 1.25, fontWeight: 600 }, text)
  );
}
function numbered(items, { size = 38, numBg = C.badge, numInk = C.badgeInk } = {}) {
  return h(
    "div",
    { flexDirection: "column", width: "100%", flexShrink: 1 },
    ...(items || []).slice(0, 5).map((t, i, a) =>
      h(
        "div",
        { alignItems: "center", padding: "20px 0", borderBottom: i < a.length - 1 ? `2px solid ${C.line}` : "none" },
        h("div", { width: 58, height: 58, borderRadius: 29, backgroundColor: numBg, color: numInk, fontSize: 28, fontWeight: 800, alignItems: "center", justifyContent: "center", flexShrink: 0, marginRight: 24 }, String(i + 1)),
        h("div", { fontSize: sizeFor(t, [[40, size], [70, size - 4], [999, size - 8]]), fontWeight: 600, color: C.ink, lineHeight: 1.25, flexShrink: 1 }, t)
      )
    )
  );
}
function glyph(name, color, size) {
  return img(svgUri(GLYPH[name].replace("<path", '<path stroke-width="3"'), color), size, size);
}
function mark(ok, size = 54) {
  return h("div", { width: size, height: size, borderRadius: size / 2, backgroundColor: ok ? C.okMark : C.bad, alignItems: "center", justifyContent: "center", flexShrink: 0 }, glyph(ok ? "tick" : "cross", ok ? C.okGlyph : C.badGlyph, Math.round(size * 0.55)));
}
// "\n" in a title starts a new line where the writer wants it.
const lines = (t) => String(t || "").split(/\n/).map((x) => h("div", {}, x.trim()));
function panels(good, bad, { text = true } = {}) {
  const panel = (ok, p) =>
    h(
      "div",
      { flexDirection: "column", flexGrow: 1, flexShrink: 1, flexBasis: 0, backgroundColor: ok ? C.soft : C.badSoft, borderRadius: 26, padding: "30px 32px", marginLeft: ok ? 0 : 22 },
      h("div", { alignItems: "center", fontSize: 36, fontWeight: 800, color: C.ink }, mark(ok, 50), h("div", { marginLeft: 14 }, (p && p.title) || (ok ? "Good" : "Bad"))),
      text && p && p.text ? h("div", { fontSize: 32, color: C.sub, marginTop: 14, lineHeight: 1.3 }, p.text) : null,
      p && p.items ? h("div", { flexDirection: "column", marginTop: 12 }, ...p.items.slice(0, 4).map((t) => h("div", { fontSize: 32, color: C.sub, lineHeight: 1.4 }, t))) : null
    );
  return h("div", { width: "100%" }, panel(true, good), panel(false, bad));
}
// The foot of a one-image card: no DM button (retired December 2026), only the brand strip.
function ctaRow() {
  return brandStrip({ style: { marginTop: "auto" } });
}
function dots(index, total) {
  return h(
    "div",
    { justifyContent: "center", marginTop: 30 },
    ...Array.from({ length: total }, (_, k) => h("div", { width: k === index ? 34 : 12, height: 12, borderRadius: 6, backgroundColor: k === index ? C.accent : C.line, marginLeft: 5, marginRight: 5 }))
  );
}
function photoBand(src, height, ctx) {
  const w = (ctx.w || W) - 168;
  return src ? h("div", { width: "100%", height, borderRadius: 26, overflow: "hidden", marginTop: 34, position: "relative" }, img(src, w, height, { objectFit: "cover", width: w, height }), aiTag()) : null;
}
// The same words twice in a row read as a mistake: drop a default label the headline already says.
const same = (a, b) => {
  const n = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  return n(a) && n(b) && (n(a) === n(b) || n(b).startsWith(n(a)) || n(a).startsWith(n(b)));
};

// ---------- slides ----------
// ctx.w / ctx.h: the size the slide is laid out at (larger than 1080x1350 when the text is scaled
// down to fit). ctx.measure: height follows the content, so the renderer can see whether it fits.
function page(children, { index, total, audience, single, w = W, h: ht = H, measure }) {
  const right = single || total <= 1 ? (audience ? pill(audience) : null) : h("div", { fontFamily: MONO, fontSize: 24, color: C.sub, letterSpacing: 2 }, `${index + 1} / ${total}`);
  const top = C.logo !== "bottom";
  return h(
    "div",
    { width: w, ...(measure ? {} : { height: ht }), flexDirection: "column", backgroundColor: C.bg, fontFamily: "Outfit", color: C.ink, padding: "72px 84px 70px" },
    h("div", { alignItems: "center", justifyContent: top ? "space-between" : "flex-end", minHeight: 76 }, top ? lockup() : null, right),
    h("div", { flexDirection: "column", flexGrow: measure ? 0 : 1, flexShrink: measure ? 0 : 1 }, ...children),
    // Carousel pages: the brand strip sits above the dots when the theme puts the emblem at the bottom.
    !single && !top ? brandStrip({ site: false, style: { marginTop: 28 } }) : null,
    !single && total > 1 ? dots(index, total) : null
  );
}

function photoCover(s, ctx) {
  const shade = `linear-gradient(180deg, ${tint(BRAND.deepInk, 0.82)} 0%, ${tint(BRAND.deepInk, 0.74)} 30%, ${tint(BRAND.deepInk, 0)} 62%)`;
  const w = ctx.w || W;
  const ht = ctx.h || H;
  return h(
    "div",
    { width: w, height: ht, position: "relative", backgroundColor: BRAND.deepInk, fontFamily: "Outfit" },
    ctx.photo ? img(ctx.photo, w, ht, { position: "absolute", left: 0, top: 0, objectFit: "cover", width: w, height: ht }) : null,
    h("div", { position: "absolute", left: 0, top: 0, width: w, height: ht, backgroundImage: shade }),
    h(
      "div",
      { position: "absolute", left: 0, top: 0, width: w, height: ht, flexDirection: "column", padding: "72px 84px 0" },
      h("div", { alignItems: "center", justifyContent: "flex-end", minHeight: 60 }, ctx.audience ? pill(ctx.audience) : null),
      s.kicker ? h("div", { marginTop: 40 }, h("div", { backgroundColor: C.acc, color: C.accInk, fontFamily: MONO, fontSize: 34, letterSpacing: 2, textTransform: "uppercase", padding: "12px 24px" }, s.kicker)) : null,
      h(
        "div",
        { marginTop: 28, color: BRAND.softMist, fontFamily: SERIF, fontSize: sizeFor(`${s.title || ""} ${s.accent || ""}`, [[40, 96], [60, 88], [90, 76], [999, 66]]), fontWeight: 500, lineHeight: 1.04, letterSpacing: -1, maxWidth: w - 168, flexDirection: "column" },
        ...lines(s.title),
        s.accent ? h("div", { flexDirection: "column", color: BRAND.freshLime, fontStyle: "italic" }, ...lines(s.accent)) : null
      ),
      h("div", { width: 120, height: 6, backgroundColor: C.acc, marginTop: 34, borderRadius: 3 })
    ),
    ctx.photo ? aiTag({ right: 24, bottom: 172 }) : null,
    // Brand strip across the foot of the photo: the emblem on Soft Mist, and the swipe prompt.
    h(
      "div",
      { position: "absolute", left: 0, bottom: 0, width: w, height: 150, backgroundColor: BRAND.softMist, alignItems: "center", justifyContent: "space-between", padding: "0 84px" },
      lockup({ ink: BRAND.deepInk, line: tint(BRAND.deepInk, 0.14), size: 80 }),
      ctx.total > 1
        ? h(
            "div",
            { alignItems: "center", color: BRAND.deepInk, fontFamily: MONO, fontSize: 24, letterSpacing: 3, textTransform: "uppercase" },
            s.cta || "Swipe",
            h("div", { width: 68, height: 68, borderRadius: 34, backgroundColor: C.acc, alignItems: "center", justifyContent: "center", marginLeft: 16 }, glyph("arrow", C.accInk, 34))
          )
        : null
    )
  );
}

function statementCover(s, ctx) {
  return page(
    [
      kicker(s.kicker, { marginTop: 110 }),
      headline(s.title, s.accent, { big: [[40, 96], [70, 90], [100, 80], [999, 70]], style: { marginTop: 24 } }),
      ctx.total > 1
        ? h(
            "div",
            { marginTop: "auto", alignItems: "center", fontFamily: MONO, fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color: C.ink },
            h("div", { width: 76, height: 76, borderRadius: 38, backgroundColor: C.acc, alignItems: "center", justifyContent: "center", fontSize: 38, marginRight: 18 }, glyph("arrow", C.accInk, 38)),
            s.cta || "Swipe"
          )
        : null,
    ],
    { ...ctx, total: ctx.total }
  );
}

function why(s, ctx) {
  return page(
    [
      kicker(s.kicker || (same("Why it happens", s.title) ? null : "Why it happens"), { marginTop: 90 }),
      headline(s.title, s.accent, { big: [[40, 80], [70, 72], [999, 64]], style: { marginTop: 22 } }),
      h("div", { marginTop: 50 }, panels(s.good, s.bad)),
      askBox(s.rule_label || "The rule", s.rule, { marginTop: 40 }),
    ],
    ctx
  );
}

function visual(s) {
  if (Array.isArray(s.table) && s.table.length)
    return h(
      "div",
      { flexDirection: "column", marginTop: 30 },
      ...s.table.slice(0, 4).map((r) =>
        h("div", { justifyContent: "space-between", padding: "20px 0", borderBottom: `2px solid ${C.line}`, fontSize: 38 }, h("div", { fontWeight: 700, flexShrink: 1 }, r.label || ""), h("div", { fontWeight: 600, flexShrink: 1, marginLeft: 20 }, r.value || ""))
      )
    );
  if (s.big && s.big.value)
    return h(
      "div",
      { alignItems: "flex-end", marginTop: 20 },
      h("div", { fontSize: sizeFor(s.big.value, [[4, 230], [7, 180], [999, 130]]), fontWeight: 800, letterSpacing: -8, color: C.accent, lineHeight: 1 }, s.big.value),
      s.big.caption ? h("div", { fontSize: 34, color: C.sub, fontWeight: 500, marginLeft: 24, marginBottom: 24, maxWidth: 360, lineHeight: 1.2 }, s.big.caption) : null
    );
  if (Array.isArray(s.swatches) && s.swatches.length)
    return h(
      "div",
      { marginTop: 24 },
      ...s.swatches.slice(0, 3).map((w, i) =>
        h(
          "div",
          { flexDirection: "column", alignItems: "center", flexGrow: 1, flexShrink: 1, flexBasis: 0, marginLeft: i ? 22 : 0 },
          h("div", { width: "100%", height: 150, borderRadius: 22, backgroundColor: /^#[0-9a-f]{6}$/i.test(w.color || "") ? w.color : C.soft }),
          h("div", { fontSize: 32, fontWeight: 700, marginTop: 14 }, w.label || ""),
          w.note ? h("div", { fontSize: 28, color: C.sub }, w.note) : null
        )
      )
    );
  if (s.good || s.bad)
    return h(
      "div",
      { flexDirection: "column", marginTop: 20 },
      ...[
        [true, s.good],
        [false, s.bad],
      ]
        .filter(([, p]) => p)
        .map(([ok, p]) =>
          h(
            "div",
            { alignItems: "center", padding: "26px 30px", borderRadius: 22, backgroundColor: ok ? C.soft : C.badSoft, fontSize: 38, fontWeight: 600, marginTop: ok ? 0 : 16 },
            mark(ok, 56),
            p.title && p.text
              ? h(
                  "div",
                  { flexDirection: "column", marginLeft: 22, flexShrink: 1 },
                  label(p.title, { color: ok ? C.accent : C.badText }),
                  h("div", { marginTop: 6, lineHeight: 1.25 }, p.text)
                )
              : h("div", { marginLeft: 22, flexShrink: 1 }, p.text || p.title || "")
          )
        )
    );
  return null;
}

function check(s, ctx) {
  const icon = ICONS[s.icon] ? svgUri(ICONS[s.icon], C.badgeInk) : null;
  return page(
    [
      h(
        "div",
        { alignItems: "center", marginTop: 70 },
        icon ? h("div", { width: 92, height: 92, borderRadius: 46, backgroundColor: C.badge, alignItems: "center", justifyContent: "center", marginRight: 24 }, img(icon, 48, 48)) : null,
        h(
          "div",
          { flexDirection: "column" },
          s.step ? label(`Check ${s.step}`, { fontSize: 24, color: C.accent }) : null,
          s.name ? h("div", { fontSize: 46, fontWeight: 700, color: C.accent, lineHeight: 1.1 }, s.name) : null
        )
      ),
      h("div", { marginTop: 40, fontFamily: SERIF, fontSize: sizeFor(s.title, [[28, 84], [45, 74], [999, 64]]), fontWeight: 500, lineHeight: 1.06, letterSpacing: -1, color: C.ink, flexDirection: "column" }, ...lines(s.title)),
      subText(s.body, { marginTop: 22 }),
      visual(s),
      askBox(s.ask_label || "Ask for", s.ask, { marginTop: "auto" }),
    ],
    ctx
  );
}

function saver(s, ctx) {
  return page(
    [
      kicker(s.kicker || (/^(save this|the takeaway)/i.test(s.title || "") ? null : "The takeaway"), { marginTop: 100 }),
      h(
        "div",
        { flexDirection: "column", marginTop: 36, backgroundColor: C.dark, borderRadius: 32, padding: "52px 50px", color: C.white },
        h("div", { fontFamily: SERIF, fontSize: sizeFor(s.title, [[30, 62], [60, 54], [999, 46]]), fontWeight: 500, lineHeight: 1.15 }, s.title || ""),
        h(
          "div",
          { flexDirection: "column", marginTop: 20 },
          ...(s.items || []).slice(0, 5).map((t, i) => h("div", { fontSize: sizeFor(t, [[30, 44], [60, 38], [999, 34]]), lineHeight: 1.55, fontWeight: 600 }, h("div", { color: C.label, marginRight: 18 }, String(i + 1)), h("div", { flexShrink: 1 }, t)))
        )
      ),
      // A plain takeaway: no DM button, keyword or offer (EEC Marketing Brain, December 2026).
      C.logo === "bottom"
        ? null
        : h("div", { marginTop: "auto", justifyContent: "center" }, h("div", { fontSize: 30, color: C.sub }, "More at ", h("div", { fontWeight: 800, color: C.ink, marginLeft: 8 }, "eectrade.com"))),
    ],
    ctx
  );
}

function mistake(s, ctx) {
  return page(
    [
      kicker(s.kicker, { marginTop: 54 }),
      headline(s.title, s.accent, { big: [[40, 84], [70, 78], [999, 68]], style: { marginTop: 16 } }),
      ctx.photo ? photoBand(ctx.photo, 340, ctx) : null,
      (s.got || []).length
        ? h(
            "div",
            { flexDirection: "column", marginTop: 30, backgroundColor: C.badSoft, borderRadius: 26, padding: "26px 34px" },
            label(s.got_label || "What you got", { color: C.badText }),
            ...s.got.slice(0, ctx.photo ? 2 : 3).map((t) => h("div", { alignItems: "center", padding: "8px 0", fontSize: 36, fontWeight: 600 }, mark(false, 48), h("div", { marginLeft: 20, flexShrink: 1 }, t)))
          )
        : null,
      s.why ? h("div", { marginTop: 22, fontSize: 34, color: C.sub, lineHeight: 1.3 }, h("div", { fontWeight: 800, color: C.ink, marginRight: 10 }, "Why:"), h("div", { flexShrink: 1 }, s.why)) : null,
      (s.items || []).length
        ? h(
            "div",
            { flexDirection: "column", marginTop: 22, backgroundColor: C.dark, borderRadius: 26, padding: "28px 34px", color: C.white },
            label(s.ask_label || "Do this instead", { color: C.label }),
            ...s.items.slice(0, 3).map((t, i) => h("div", { fontSize: 36, fontWeight: 600, lineHeight: 1.5 }, h("div", { marginRight: 14 }, String(i + 1)), h("div", { flexShrink: 1 }, t)))
          )
        : null,
      ctaRow(),
    ],
    { ...ctx, single: true }
  );
}

function ready(s, ctx) {
  return page(
    [
      kicker(s.kicker, { marginTop: 90 }),
      headline(s.title, s.accent, { big: [[40, 86], [70, 80], [999, 70]], style: { marginTop: 20 } }),
      ctx.photo ? photoBand(ctx.photo, 340, ctx) : null,
      subText(s.intro, { marginTop: 40 }),
      h("div", { marginTop: 14 }, numbered((s.items || []).slice(0, ctx.photo ? 3 : 4))),
      ctaRow(),
    ],
    { ...ctx, single: true }
  );
}

function update(s, ctx) {
  return page(
    [
      h("div", { marginTop: 70 }, h("div", { backgroundColor: C.acc, color: C.accInk, fontFamily: MONO, fontSize: 24, letterSpacing: 3, textTransform: "uppercase", padding: "12px 24px", borderRadius: 12 }, s.badge || "Official update")),
      h("div", { marginTop: 34, fontFamily: SERIF, fontSize: sizeFor(s.title, [[40, 88], [70, 76], [999, 64]]), fontWeight: 500, lineHeight: 1.06, letterSpacing: -1 }, s.title || ""),
      s.value ? h("div", { fontSize: sizeFor(s.value, [[7, 200], [10, 160], [999, 120]]), fontWeight: 800, letterSpacing: -8, lineHeight: 1, color: C.accent, marginTop: 6 }, s.value) : null,
      askBox("What it means for you", s.meaning, { marginTop: 40 }),
      s.source ? h("div", { fontFamily: MONO, fontSize: 22, color: C.sub, marginTop: 22 }, `Source: ${s.source}`) : null,
      ctaRow(),
    ],
    { ...ctx, single: true }
  );
}

function quotes(s, ctx) {
  const cols = (s.columns && s.columns.length === 2 ? s.columns : ["Quote A", "Quote B"]).slice(0, 2);
  const rows = (s.rows || []).slice(0, 4).map((r) => (typeof r === "string" ? r : r.label));
  const cell = (child, style = {}) => h("div", { width: 190, flexShrink: 0, justifyContent: "center", alignItems: "center", ...style }, child);
  const q = h("div", { width: 52, height: 52, borderRadius: 26, backgroundColor: C.badSoft, color: C.badText, fontSize: 32, fontWeight: 800, alignItems: "center", justifyContent: "center" }, "?");
  return page(
    [
      kicker(s.kicker, { marginTop: 80 }),
      headline(s.title, s.accent, { big: [[40, 88], [70, 80], [999, 70]], style: { marginTop: 20 } }),
      h(
        "div",
        { flexDirection: "column", marginTop: 48, backgroundColor: C.panel, border: `2px solid ${C.line}`, borderRadius: 26, padding: "18px 30px" },
        h(
          "div",
          { alignItems: "center", padding: "14px 0" },
          label("Ask both for", { flexGrow: 1, flexShrink: 1, color: C.sub }),
          ...cols.map((c) => cell(c, { fontSize: 30, fontWeight: 800, textAlign: "center" }))
        ),
        ...rows.map((r) =>
          h(
            "div",
            { alignItems: "center", padding: "18px 0", borderTop: `2px solid ${C.line}` },
            h("div", { flexGrow: 1, flexShrink: 1, fontSize: 34, fontWeight: 600, lineHeight: 1.25, paddingRight: 16 }, r),
            cell(q),
            cell(q)
          )
        )
      ),
      s.close ? h("div", { marginTop: 34, fontSize: 38, lineHeight: 1.3, color: C.sub, fontWeight: 500 }, s.close) : null,
      ctaRow(),
    ],
    { ...ctx, single: true }
  );
}

function goodbad(s, ctx) {
  return page(
    [
      kicker(s.kicker, { marginTop: 90 }),
      headline(s.title, s.accent, { big: [[40, 84], [70, 80], [999, 70]], style: { marginTop: 20 } }),
      ctx.photo ? photoBand(ctx.photo, 340, ctx) : null,
      h("div", { marginTop: 44 }, panels(s.good, s.bad)),
      subText(s.intro, { marginTop: 40 }),
      (s.items || []).length ? h("div", { marginTop: 10 }, numbered(s.items.slice(0, ctx.photo ? 2 : 3), { size: 36 })) : null,
      ctaRow(),
    ],
    { ...ctx, single: true }
  );
}

const RENDER = { photo_cover: photoCover, statement_cover: statementCover, why, check, saver, mistake, ready, update, quotes, goodbad };

function tree(s, ctx) {
  C = THEMES[ctx.theme] || THEMES[s.theme] || THEMES[DEFAULT_THEME];
  return RENDER[s.type](s, ctx);
}

module.exports = { TYPES, SINGLE, ICON_KEYS, THEMES, THEME_KEYS, BRAND, AI_LABEL, nextTheme, themeOf, tree, loadFonts, W, H };
