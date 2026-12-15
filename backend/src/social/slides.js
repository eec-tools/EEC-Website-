// Renders structured slide data into 1080x1350 JPEGs in EEC brand colours.
// No browser: satori lays out the slide as SVG, resvg rasterises it, jpeg-js encodes it
// (Instagram's API only accepts JPEG). Slides are data, not HTML, so the layout can
// never overflow and every slide looks like it came from the same brand kit.
//
// Slide types:
//   cover { kicker?, title, body? }
//   point { number?, title, body }
//   list  { title, items: [..] }
//   stat  { value, label, source? }
//   cta   { title, body?, cta }
//   compare  { kicker?, title, columns: [a, b], rows: [{ label, a, b }] }   a/b: true, false or short text
//   question { kicker?, title (the question), body (the answer) }
//
// Every slide carries the EEC emblem and company name in the footer.

const fs = require("fs");
const path = require("path");
const satori = require("satori").default || require("satori");
const { Resvg } = require("@resvg/resvg-js");
const jpeg = require("jpeg-js");

const W = 1080;
const H = 1350;
// Earlier slide types (document posts) use the brand colours too: Deep Ink, Emerald Teal,
// Muted Gold and Soft Mist (EEC Marketing Brain, December 2026). The old navy and gold are retired.
const NAVY = "#102C2B";
const NAVY_2 = "#087F68";
const GOLD = "#C8A04A";
const GOLD_SOFT = "rgba(243,245,239,0.82)";
const WHITE = "#F3F5EF";
const MUTED = "rgba(243,245,239,0.72)";

let emblem = null;
function emblemUri() {
  if (!emblem) emblem = `data:image/png;base64,${fs.readFileSync(path.join(__dirname, "assets", "eec-emblem.png")).toString("base64")}`;
  return emblem;
}

let fonts = null;
function loadFonts() {
  if (fonts) return fonts;
  const dir = path.join(__dirname, "assets");
  fonts = [
    { name: "Inter", data: fs.readFileSync(path.join(dir, "inter-latin-400-normal.woff")), weight: 400, style: "normal" },
    { name: "Inter", data: fs.readFileSync(path.join(dir, "inter-latin-600-normal.woff")), weight: 600, style: "normal" },
    { name: "Inter", data: fs.readFileSync(path.join(dir, "inter-latin-800-normal.woff")), weight: 800, style: "normal" },
  ];
  return fonts;
}

const h = (type, style, ...children) => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) },
});

// Shrinks type for longer text so nothing overflows.
function sizeFor(text, steps) {
  const n = String(text || "").length;
  for (const [maxLen, size] of steps) if (n <= maxLen) return size;
  return steps[steps.length - 1][1];
}

function frame(content, { index, total }) {
  return h(
    "div",
    { width: W, height: H, flexDirection: "column", backgroundColor: NAVY, fontFamily: "Inter", color: WHITE, padding: "84px 88px 72px" },
    h("div", { width: 120, height: 8, backgroundColor: GOLD, marginBottom: 56 }),
    h("div", { flexDirection: "column", flexGrow: 1, justifyContent: "center" }, content),
    h(
      "div",
      { justifyContent: "space-between", alignItems: "center", borderTop: `2px solid ${NAVY_2}`, paddingTop: 32 },
      h(
        "div",
        { alignItems: "center" },
        h(
          "div",
          { width: 76, height: 76, borderRadius: 38, backgroundColor: WHITE, alignItems: "center", justifyContent: "center" },
          { type: "img", props: { src: emblemUri(), width: 70, height: 70 } }
        ),
        h(
          "div",
          { flexDirection: "column", marginLeft: 20 },
          h("div", { fontSize: 26, fontWeight: 800, color: WHITE, letterSpacing: 1 }, "Elan Exports Consultancy"),
          h("div", { fontSize: 22, color: MUTED, marginTop: 4 }, "eectrade.com")
        )
      ),
      total > 1 ? h("div", { fontSize: 24, color: MUTED }, `${index + 1} / ${total}`) : null
    )
  );
}

function slideContent(s) {
  const type = s.type || "point";
  if (type === "cover") {
    return [
      s.kicker ? h("div", { fontSize: 30, fontWeight: 600, color: GOLD, letterSpacing: 3, textTransform: "uppercase", marginBottom: 36 }, s.kicker) : null,
      h("div", { fontSize: sizeFor(s.title, [[40, 92], [70, 78], [110, 66], [999, 56]]), fontWeight: 800, lineHeight: 1.1 }, s.title),
      s.body ? h("div", { fontSize: 36, color: MUTED, marginTop: 44, lineHeight: 1.4 }, s.body) : null,
    ];
  }
  if (type === "list") {
    return [
      h("div", { fontSize: sizeFor(s.title, [[40, 64], [80, 54], [999, 46]]), fontWeight: 800, lineHeight: 1.15, marginBottom: 48 }, s.title),
      ...(s.items || []).map((it) =>
        h(
          "div",
          { alignItems: "flex-start", marginBottom: 30 },
          h("div", { width: 18, height: 18, backgroundColor: GOLD, marginTop: 16, marginRight: 28, flexShrink: 0 }),
          h("div", { fontSize: sizeFor(it, [[60, 38], [120, 33], [999, 29]]), lineHeight: 1.35, color: WHITE }, it)
        )
      ),
    ];
  }
  if (type === "stat") {
    return [
      h("div", { fontSize: sizeFor(s.value, [[6, 200], [10, 150], [999, 110]]), fontWeight: 800, color: GOLD, lineHeight: 1 }, s.value),
      h("div", { fontSize: 44, fontWeight: 600, marginTop: 40, lineHeight: 1.25 }, s.label),
      s.source ? h("div", { fontSize: 24, color: MUTED, marginTop: 48 }, `Source: ${s.source}`) : null,
    ];
  }
  if (type === "compare") {
    const cols = (s.columns || ["", ""]).slice(0, 2);
    const cell = (v) =>
      h(
        "div",
        { width: 170, justifyContent: "center", alignItems: "center" },
        v === true
          ? h("div", { width: 30, height: 30, borderRadius: 15, backgroundColor: GOLD })
          : v === false || v == null || v === ""
            ? h("div", { width: 30, height: 4, backgroundColor: "#5B6A90" })
            : h("div", { fontSize: 26, color: GOLD_SOFT, textAlign: "center" }, String(v))
      );
    return [
      s.kicker ? h("div", { fontSize: 28, fontWeight: 600, color: GOLD, letterSpacing: 3, textTransform: "uppercase", marginBottom: 24 }, s.kicker) : null,
      h("div", { fontSize: sizeFor(s.title, [[50, 58], [90, 50], [999, 44]]), fontWeight: 800, lineHeight: 1.12, marginBottom: 40 }, s.title),
      h(
        "div",
        { borderBottom: `2px solid ${NAVY_2}`, paddingBottom: 14 },
        h("div", { flexGrow: 1 }),
        ...cols.map((c) => h("div", { width: 170, justifyContent: "center", fontSize: 24, color: MUTED, fontWeight: 600, textAlign: "center" }, c))
      ),
      ...(s.rows || []).slice(0, 7).map((r) =>
        h(
          "div",
          { alignItems: "center", paddingTop: 16, paddingBottom: 16, borderBottom: `1px solid ${NAVY_2}` },
          h("div", { flexGrow: 1, flexShrink: 1, fontSize: sizeFor(r.label, [[40, 31], [80, 27], [999, 24]]), lineHeight: 1.3, paddingRight: 16 }, r.label),
          cell(r.a),
          cell(r.b)
        )
      ),
    ];
  }
  if (type === "question") {
    return [
      h("div", { fontSize: 30, fontWeight: 600, color: GOLD, letterSpacing: 3, textTransform: "uppercase", marginBottom: 36 }, s.kicker || "A buyer asked us"),
      h("div", { fontSize: sizeFor(s.title, [[60, 66], [110, 56], [999, 48]]), fontWeight: 800, lineHeight: 1.15 }, `\u201c${s.title}\u201d`),
      h("div", { width: 90, height: 4, backgroundColor: GOLD, marginTop: 48, marginBottom: 40 }),
      s.body ? h("div", { fontSize: sizeFor(s.body, [[160, 38], [260, 33], [999, 29]]), color: GOLD_SOFT, lineHeight: 1.45 }, s.body) : null,
    ];
  }
  if (type === "cta") {
    return [
      h("div", { fontSize: sizeFor(s.title, [[40, 76], [80, 62], [999, 52]]), fontWeight: 800, lineHeight: 1.15 }, s.title),
      s.body ? h("div", { fontSize: 36, color: MUTED, marginTop: 40, lineHeight: 1.4 }, s.body) : null,
      h(
        "div",
        { marginTop: 64, backgroundColor: GOLD, color: NAVY, fontSize: 38, fontWeight: 800, padding: "28px 40px", alignSelf: "flex-start" },
        s.cta || "Message us at eectrade.com"
      ),
    ];
  }
  // point
  return [
    s.number ? h("div", { fontSize: 120, fontWeight: 800, color: GOLD, lineHeight: 1, marginBottom: 32 }, String(s.number)) : null,
    h("div", { fontSize: sizeFor(s.title, [[40, 68], [80, 56], [999, 48]]), fontWeight: 800, lineHeight: 1.15 }, s.title),
    s.body ? h("div", { fontSize: sizeFor(s.body, [[140, 40], [240, 35], [999, 31]]), color: GOLD_SOFT, marginTop: 40, lineHeight: 1.45 }, s.body) : null,
  ];
}

const v2 = require("./slidesV2");
const photos = require("./photos");
// Posts are for buyers only; earlier supplier posts re-render without a pill.
const AUDIENCE = { buyer: "For buyers" };

// Long words must never spill over the keyword button or off the page. The slide is laid out with
// its height following the content; if that is taller than the page, it is laid out again on a
// larger canvas (the same text, smaller once scaled to 1080 wide). On one-image cards the optional
// photo goes first, before any text gets smaller.
const SCALES = [1, 0.92, 0.85, 0.78, 0.72, 0.66];
// Lays the slide out on a canvas wider and taller than the page; anything drawn right of the page
// (a line that did not wrap) counts as not fitting, otherwise the height is where the page ends.
async function contentHeight(s, ctx) {
  const tall = Math.round(ctx.h * 2.2);
  const wide = Math.round(ctx.w * 1.4);
  const node = { type: "div", props: { style: { display: "flex", flexDirection: "column", alignItems: "flex-start", width: wide, height: tall }, children: [v2.tree(s, { ...ctx, measure: true })] } };
  const svg = await satori(node, { width: wide, height: tall, fonts: v2.loadFonts() });
  const scale = 4;
  const r = new Resvg(svg, { fitTo: { mode: "width", value: Math.round(wide / scale) } }).render();
  const px = r.pixels;
  const unit = wide / r.width;
  const edge = Math.ceil(ctx.w / unit) + 1;
  for (let y = 0; y < r.height; y++) {
    const row = y * r.width * 4;
    for (let x = edge; x < r.width; x++) if (px[row + x * 4 + 3] > 0) return Infinity;
  }
  for (let y = r.height - 1; y >= 0; y--) {
    const row = y * r.width * 4;
    for (let x = 0; x < edge; x++) if (px[row + x * 4 + 3] > 0) return (y + 1) * unit;
  }
  return 0;
}
async function fitLayout(s, ctx) {
  if (s.type === "photo_cover") return { ...ctx, w: W, h: H };
  const tries = [];
  for (const k of SCALES) {
    if (ctx.photo && v2.SINGLE.includes(s.type)) tries.push({ k, photo: ctx.photo });
    tries.push({ k, photo: v2.SINGLE.includes(s.type) ? null : ctx.photo });
  }
  // keep the photo only at full size; after that the text matters more
  const order = tries.filter((t, i) => !(t.photo && v2.SINGLE.includes(s.type) && t.k < 1));
  let last;
  for (const t of order) {
    const w = Math.round(W / t.k);
    const fit = { ...ctx, photo: t.photo, w, h: Math.round((w * H) / W) };
    last = fit;
    if ((await contentHeight(s, fit)) + 24 <= fit.h) return fit;
  }
  return last;
}

// opts.audience: the post's audience (buyer/supplier/both), shown as a pill on the new layouts.
// opts.width: output width (default 1080; previews for the writer use a smaller one).
// Returns the JPEG plus what the fit had to do: text_scale (1 = as designed) and whether the
// optional photo was kept.
async function renderSlideInfo(slides, index, { quality = 88, audience, width = W } = {}) {
  const s = slides[index];
  if (!s) throw new Error(`No slide ${index + 1}`);
  const isNew = v2.TYPES.includes(s.type);
  let svg;
  const info = { text_scale: 1, photo: s.photo ? "kept" : "none" };
  if (isNew) {
    const ctx = { index, total: slides.length, audience: AUDIENCE[audience] || null, theme: v2.themeOf(slides), photo: s.photo ? await photos.dataUri(s.photo) : null };
    if (s.photo && !ctx.photo) info.photo = "missing";
    const fit = await fitLayout(s, ctx);
    info.text_scale = Math.round((W / fit.w) * 100) / 100;
    if (ctx.photo && !fit.photo) info.photo = "dropped: no room on the card";
    svg = await satori(v2.tree(s, fit), { width: fit.w, height: fit.h, fonts: v2.loadFonts() });
  } else {
    svg = await satori(frame(slideContent(s), { index, total: slides.length }), { width: W, height: H, fonts: loadFonts() });
  }
  const img = new Resvg(svg, { fitTo: { mode: "width", value: width } }).render();
  const { data } = jpeg.encode({ data: Buffer.from(img.pixels), width: img.width, height: img.height }, quality);
  return { data, ...info };
}
async function renderSlide(slides, index, opts = {}) {
  return (await renderSlideInfo(slides, index, opts)).data;
}

module.exports = { renderSlide, renderSlideInfo, W, H };
