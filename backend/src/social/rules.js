// Deterministic checks every post must pass on the server, whatever the writer and the
// checker said. "error" blocks submission and approval (the approver can override with a
// reason, which is logged); "warn" is shown on the Studio page.

// Platform facts behind these numbers are in docs/social-engine/platform-playbook.md.
// hookMax: characters visible before "see more" / "more" on a phone.
// tagCap: hard platform limit (Instagram allows 5 hashtags per post since December 2025).
const CHANNEL_RULES = {
// softMax (warning only) follows the EEC Marketing Brain, December 2026.
  linkedin_shirali: { maxChars: 3000, softMax: 1300, tags: [3, 5], signOff: true, needsMedia: false, hookMax: 200 },
  linkedin_company: { maxChars: 3000, softMax: 1300, tags: [3, 5], signOff: true, needsMedia: false, hookMax: 200 },
  instagram: { maxChars: 2200, softMax: 600, tags: [3, 5], tagCap: 5, signOff: false, needsMedia: true, hookMax: 125 },
  facebook: { maxChars: 5000, softMax: 600, tags: [1, 3], signOff: false, needsMedia: false, hookMax: 125 },
};

// Engagement bait: asking for a comment word, a tag, a like or a share to push reach.
// Instagram says such posts may not be recommended; LinkedIn and Facebook demote it too.
const COMMENT_KEYWORD = /\b(?:[Cc]omment|[Tt]ype|[Dd]rop|[Rr]eply)\s+(?:with\s+)?(?:the\s+word\s+)?["“'‘]?[A-Z0-9]{2,}["”'’]?(?=[\s.,!:]|$)/;
const BAIT = /\b(?:like|share|repost|tag)\s+(?:this|if\b|someone|a friend|a colleague|\d+|two|three)|\bagree\s*\?|\bcomment\s+below\b|\bdrop\s+an?\s+emoji\b/i;

const SCORE_MIN = { stop: 8, useful: 8, true: 10, human: 8, ours: 9, clean: 10 };
// Either sign-off is accepted (EEC Marketing Brain, December 2026). SIGN_OFF stays the default.
const SIGN_OFFS = ["EEC | Your India Sourcing Office", "EEC | Trusted Trade Intelligence. Your Sourcing Partner in Asia."];
const SIGN_OFF = SIGN_OFFS[0];
const RETIRED_SIGN_OFF = /your global sourcing partner|your asia sourcing partner/gi;

const CONTRACTION =
  /\b(?:\w+n['’]t|I['’](?:m|ve|ll|d)|(?:you|we|they|who|what|where|there|that|it|he|she|let|here|how)['’](?:re|ve|ll|d|s))\b/gi;
const OUT_OF_SCOPE =
  /\b(furniture|timber|wooden decor|wood decor|pharmaceutical|pharma|medical devices?|seafood|shrimps?|prawns?|fish|glucose syrup|canola|home decor|footwear|personal care|handicrafts?)\b/gi;
// Calls to action and claims the EEC Marketing Brain does not allow (December 2026): no DM or
// chat-app routes, no sales calls or free consultations, no commission claims, and the company
// name always in full. EEC's contact route in posts is email or the website.
const BANNED_PHRASES = [
  [/\bDMs?\b|\bdm\s+(?:us|me)\b/g, "DM"],
  [/\bmessage\s+us\b/gi, "message us"],
  [/\binbox\s+us\b/gi, "inbox us"],
  [/\bbook\s+a\s+call\b/gi, "book a call"],
  [/\bfree\s+consultations?\b/gi, "free consultation"],
  [/\bwhats\s?app\b/gi, "WhatsApp"],
  [/\+?\s?65[\s-]*8678[\s-]*4216/g, "+65 8678 4216"],
  [/\bcommission[- ]free\b/gi, "commission-free"],
  [/\bno\s+commissions?\b/gi, "no commission"],
  [/\bexclusively\s+fee[- ]based\b/gi, "exclusively fee-based"],
  [/\bElan\s+Exports\b(?!\s+Consultancy)/gi, '"Elan Exports" without "Consultancy"'],
];
const BAD_LOCATION = /\b(mumbai[- ]based|india[- ]headquartered|singapore[- ]registered|headquartered in mumbai|headquartered in india)\b/gi;
const ABSOLUTE = /\b(all (?:our |of our )?suppliers (?:are|hold|have)|fully certified suppliers|100% (?:verified|compliant|guaranteed))\b/gi;
const GUARANTEE = /\bguarantee(?:d|s)?\b/gi;
const { FORMAT_KEYS, FORMAT_SLIDES } = require("./formats");
// Words that make a post read as advertising rather than a serious B2B note.
// "leading" counts only as an adjective ("a leading supplier"), not in "leading to" or "leading up to".
const HYPE =
  /\b(game[- ]?changer|unlock|secret|hack|skyrocket|supercharge|revolutioni[sz]e|revolutionary|don't miss|must[- ]have|mind[- ]blowing|insane|crushing it|10x|world[- ]class|best[- ]in[- ]class|leading(?!\s+(?:to|up)\b)|cutting[- ]edge|seamless(?:ly)?|unparalleled|one[- ]stop[- ]shop|unbeatable|risk[- ]free|hassle[- ]free|lowest\s+prices?|exclusive\s+access|verified\s+at\s+every\s+step|guaranteed\s+savings)\b/gi;
// Mathematical bold / sans-serif bold letters. Allowed only on short heading lines.
const UNICODE_BOLD = /[\u{1D400}-\u{1D7FF}]/u;
const BOLD_HEADING_MAX = 60;
// A run of bold letters (with the spaces and punctuation between them), read back as plain text
// with NFKC so dates, figures, links and hashtags written in bold can be spotted.
const BOLD_RUN = /[\u{1D400}-\u{1D7FF}](?:[\u{1D400}-\u{1D7FF}\s'\u2019.,:%\/&()-]*[\u{1D400}-\u{1D7FF}])?/gu;
const MONTH = /\b(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?)\b/i;
function boldProblems(body) {
  const found = new Set();
  for (const line of body.split("\n")) {
    if (!UNICODE_BOLD.test(line)) continue;
    if ([...line.trim()].length > BOLD_HEADING_MAX) found.add(`a line over ${BOLD_HEADING_MAX} characters`);
    for (const m of line.matchAll(BOLD_RUN)) {
      const plain = m[0].normalize("NFKC");
      const before = line.slice(0, m.index).slice(-1);
      if (/\d/.test(plain)) found.add("figures");
      if (MONTH.test(plain)) found.add("dates");
      if (/https?:|www\.|\.(com|org|net|in|sg)\b/i.test(plain)) found.add("links");
      if (before === "#") found.add("hashtags");
    }
  }
  return [...found];
}
// The only emojis the brand allows (EEC Marketing Brain, December 2026). Variation selectors are ignored.
const ALLOWED_EMOJI = ["\u2713", "\u{1F539}", "\u{1F4CA}", "\u{1F310}", "\u{1F4CC}", "\u{1F4C8}", "\u{1F4A1}", "\u26A0"];
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

function hashtags(text) {
  return (text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).map((t) => t.trim());
}

// All words on the slides, for the checks that apply to text anywhere in the post.
function slidesText(slides) {
  const panel = (p) => (p ? [p.title, p.text, ...(p.items || [])] : []);
  return (slides || [])
    .flatMap((s) => [
      s.kicker, s.title, s.accent, s.body, s.cta, ...(s.items || []), s.value, s.label, s.name, s.ask, s.ask_label, s.rule, s.rule_label, s.offer, s.keyword, s.why,
      s.intro, s.close, s.badge, s.meaning, s.source, s.got_label, ...(s.got || []), ...(s.table || []).flatMap((r) => [r.label, r.value]), s.big && s.big.value,
      s.big && s.big.caption, ...panel(s.good), ...panel(s.bad), ...(s.columns || []), ...(s.rows || []).flatMap((r) => [r.label, typeof r.a === "string" ? r.a : "", typeof r.b === "string" ? r.b : ""]),
    ])
    .filter(Boolean)
    .join("\n");
}

function lintPost(post) {
  const out = [];
  const add = (level, code, message) => out.push({ level, code, message });
  const body = String(post.body || "");
  const rules = CHANNEL_RULES[post.channel];
  if (!rules) {
    add("error", "channel", `Unknown channel "${post.channel}"`);
    return out;
  }

  if (!body.trim()) add("error", "empty", "The post has no text.");
  if (body.length > rules.maxChars) add("error", "too_long", `${body.length} characters; the ${post.channel} limit is ${rules.maxChars}.`);
  else if (body.length > rules.softMax) add("warn", "long", `${body.length} characters; aim for under ${rules.softMax}.`);

  const contractions = [...new Set((body.match(CONTRACTION) || []).map((s) => s.toLowerCase()))];
  if (contractions.length) add("error", "contractions", `Contractions are not used in EEC writing: ${contractions.join(", ")}`);
  if (/[–—]/.test(body)) add("error", "dashes", "Em or en dash found. Use a colon, comma or full stop instead.");

  const loc = body.match(BAD_LOCATION);
  if (loc) add("error", "location", `EEC is Singapore-headquartered with an India procurement and operations team. Found: ${[...new Set(loc)].join(", ")}`);
  const allText = `${body}\n${slidesText(post.slides)}`;
  const scope = allText.match(OUT_OF_SCOPE);
  if (scope) add("error", "scope", `Outside EEC's categories (needs Shirali's confirmation first): ${[...new Set(scope.map((s) => s.toLowerCase()))].join(", ")}`);
  const banned = BANNED_PHRASES.filter(([re]) => {
    re.lastIndex = 0;
    return re.test(allText);
  }).map(([, label]) => label);
  if (banned.length)
    add("error", "banned_phrase", `Not used in EEC posts: ${banned.join(", ")}. Point readers to partners@eectrade.com or eectrade.com instead.`);
  const retired = allText.match(RETIRED_SIGN_OFF);
  if (retired) add("error", "retired_sign_off", `Retired sign-off "${retired[0]}". Use "${SIGN_OFFS[0]}" or "${SIGN_OFFS[1]}".`);
  const abs = body.match(ABSOLUTE);
  if (abs) add("error", "absolute_claim", `Absolute certification or verification language: ${[...new Set(abs)].join(", ")}`);
  if (GUARANTEE.test(body)) add("warn", "guarantee", "Mentions a guarantee. EEC never guarantees delivery, savings or results.");

  const tags = hashtags(body);
  const [lo, hi] = rules.tags;
  if (rules.tagCap && tags.length > rules.tagCap) add("error", "hashtags", `${tags.length} hashtags; ${post.channel} allows at most ${rules.tagCap}.`);
  else if (tags.length < lo || tags.length > hi) add(tags.length > hi + 3 ? "error" : "warn", "hashtags", `${tags.length} hashtags; ${post.channel} uses ${lo} to ${hi}.`);

  const firstLine = (body.split("\n").find((l) => l.trim()) || "").trim();
  if (rules.hookMax && [...firstLine].length > rules.hookMax)
    add("warn", "hook_length", `The opening line is ${[...firstLine].length} characters; only about ${rules.hookMax} show before "more" on a phone. Put the most useful point first and keep it shorter.`);

  if (COMMENT_KEYWORD.test(body))
    add(post.channel === "instagram" ? "error" : "warn", "engagement_bait", 'Asks for a comment keyword ("Comment RICE"). Platforms treat this as engagement bait and may stop recommending the post. Point readers to partners@eectrade.com or eectrade.com instead.');
  else if (BAIT.test(body)) add("warn", "engagement_bait", "Asks for likes, shares, tags or agreement. Ask a genuine question or give one clear next step instead.");

  // Links are allowed on LinkedIn and Facebook (EEC Marketing Brain, December 2026). Instagram captions
  // cannot be clicked, so a note only.
  const links = body.match(/https?:\/\/\S+/g) || [];
  if (post.channel === "instagram" && links.length)
    add("warn", "link_in_body", "Links in Instagram captions cannot be clicked. Write eectrade.com in the text instead.");

  if (rules.signOff && !SIGN_OFFS.some((so) => body.includes(so))) add("warn", "sign_off", `Missing a sign-off line: "${SIGN_OFFS[0]}" or "${SIGN_OFFS[1]}".`);
  const badBold = boldProblems(body);
  if (badBold.length)
    add(
      "warn",
      "unicode_bold",
      `Bold Unicode letters are only for short heading lines (up to about ${BOLD_HEADING_MAX} characters), never on figures, dates, links or hashtags. Found bold on: ${badBold.join(", ")}.`
    );
  const hype = [...new Set((body.match(HYPE) || []).map((h) => h.toLowerCase()))];
  if (hype.length) add("warn", "hype", `${hype.map((h) => `"${h}"`).join(", ")} ${hype.length > 1 ? "read" : "reads"} as hype. Keep the tone serious and specific.`);
  if (/!/.test(allText.replace(/https?:\/\/\S+/g, ""))) add("error", "exclamation", "No exclamation marks: keep the tone measured.");
  let stripped = body.replace(/\uFE0F/g, "");
  for (const e of ALLOWED_EMOJI) stripped = stripped.split(e).join("");
  const otherEmoji = [...new Set(stripped.match(EMOJI) || [])];
  if (otherEmoji.length) add("warn", "emoji", `Only these emojis are used: ${ALLOWED_EMOJI.join(" ")} (\u26A0\uFE0F). Found: ${otherEmoji.join(" ")}`);
  if (post.format && !FORMAT_KEYS.includes(post.format)) add("error", "format", `Unknown format "${post.format}".`);

  const imageCount = (post.slides || []).length || (post.media || []).length;
  if (rules.needsMedia && !imageCount) add("error", "media", "Instagram posts need at least one image, a carousel or a reel.");
  if (post.kind === "carousel") {
    if (imageCount < 2 || imageCount > 10) add("error", "carousel_size", `A carousel needs 2 to 10 slides; this one has ${imageCount}.`);
  }
  if (post.kind === "document") {
    if (!String(post.channel).startsWith("linkedin")) add("error", "document_channel", "Document (PDF) posts are for LinkedIn only.");
    if (imageCount < 3 || imageCount > 12) add("error", "document_size", `A document needs 3 to 12 pages; this one has ${imageCount}.`);
    if (!(post.slides || []).length) add("error", "document_slides", "A document is built from slides; add the pages as slides.");
  }
  if (post.kind === "reel" && !(post.media || []).some((m) => /\.(mp4|mov)(\?|$)/i.test(m.url || m))) add("error", "reel_video", "A reel needs a public video URL (.mp4 or .mov).");
  if ((post.kind === "image" || post.kind === "carousel") && imageCount) {
    const alts = post.alt || [];
    if (alts.filter((a) => a && String(a).trim()).length < imageCount) add("warn", "alt_text", "Every image should have alt text.");
  }

  for (const [i, s] of (post.slides || []).entries()) {
    const words = (x) => String(x || "").split(/\s+/).filter(Boolean).length;
    if (words(s.title) > 14) add("error", "slide_title", `Slide ${i + 1}: title has ${words(s.title)} words (max 14).`);
    if (words(s.body) > 45) add("error", "slide_body", `Slide ${i + 1}: body has ${words(s.body)} words (max 45).`);
    if ((s.items || []).length > 5) add("error", "slide_items", `Slide ${i + 1}: more than 5 list items.`);
    if (s.type === "compare" && (!(s.rows || []).length || (s.rows || []).length > 7)) add("error", "slide_rows", `Slide ${i + 1}: a comparison needs 1 to 7 rows.`);
    const panel = (p) => (p ? [p.title, p.text, ...(p.items || [])] : []);
    const slideText = [
      s.kicker, s.title, s.accent, s.body, s.cta, ...(s.items || []), s.value, s.label, s.name, s.ask, s.rule, s.offer, s.why, s.intro, s.close, s.badge, s.meaning,
      ...(s.got || []), ...(s.table || []).flatMap((r) => [r.label, r.value]), s.big && s.big.caption, ...panel(s.good), ...panel(s.bad),
      ...(s.columns || []), ...(s.rows || []).flatMap((r) => [r.label, typeof r.a === "string" ? r.a : "", typeof r.b === "string" ? r.b : ""]),
    ].filter(Boolean).join(" ");
    if (CONTRACTION.test(slideText)) add("error", "slide_contractions", `Slide ${i + 1}: contains a contraction.`);
    CONTRACTION.lastIndex = 0;
    if (/[–—]/.test(slideText)) add("error", "slide_dashes", `Slide ${i + 1}: contains an em or en dash.`);
  }

  out.push(...lintHuman(post));

  const hasFigure = /\d[\d,.]*\s?(%|percent|million|billion|tonnes|crore|lakh)|\$\s?\d|\b(19|20)\d{2}\b/i.test(body);
  if (hasFigure && !(post.sources || []).length) add("error", "sources", "The post states figures or dates but lists no sources.");

  const claims = post.claims || [];
  const unverified = claims.filter((c) => c.verdict === "unverifiable");
  if (unverified.length) add("error", "fact_unverified", `The fact checker could not verify: ${unverified.map((c) => `"${c.text}"`).join("; ")}. Rewrite or remove it.`);
  if (hasFigure && !claims.some((c) => c.verdict)) add("warn", "fact_check", "The post states figures or dates that have not been through the fact checker.");

  const scores = post.scores || {};
  const low = Object.entries(SCORE_MIN).filter(([k, min]) => !(Number(scores[k]) >= min));
  if (low.length) add("error", "scores", `Checker scores below the minimum: ${low.map(([k, min]) => `${k} ${scores[k] ?? "missing"} (min ${min})`).join(", ")}`);

  CONTRACTION.lastIndex = 0;
  GUARANTEE.lastIndex = 0;
  return out;
}

// The human post formats (November 2026): the right layouts in the right order, short plain lines,
// a photo on every photo cover, and a short caption.
const words = (x) => String(x || "").replace(/\n/g, " ").split(/\s+/).filter(Boolean).length;
function lintHuman(post) {
  const out = [];
  const add = (level, code, message) => out.push({ level, code, message });
  const spec = FORMAT_SLIDES[post.format];
  if (!spec) return out;
  const slides = post.slides || [];
  const types = slides.map((x) => x.type);
  if (spec.only) {
    if (post.kind !== "image" || slides.length !== 1 || types[0] !== spec.only)
      add("error", "format_layout", `A ${post.format} post is one image (kind "image") with one "${spec.only}" slide.`);
  } else {
    if (!["carousel", "document"].includes(post.kind)) add("error", "format_layout", `A ${post.format} post is a carousel (Instagram, Facebook) or a document (LinkedIn).`);
    if (slides.length < 4 || slides.length > 8) add("error", "format_layout", `A ${post.format} has 4 to 8 slides: a cover, 2 to 6 middle slides and a saver; this one has ${slides.length}.`);
    if (!spec.first.includes(types[0])) add("error", "format_layout", `Slide 1 must be a cover (${spec.first.join(" or ")}).`);
    if (types[types.length - 1] !== "saver") add("error", "format_layout", 'The last slide must be a "saver".');
    const mid = types.slice(1, -1);
    if (mid.some((t) => !spec.middle.includes(t))) add("error", "format_layout", `Middle slides must be ${spec.middle.join(" or ")}.`);
  }
  for (const [i, x] of slides.entries()) {
    const n = i + 1;
    if (x.type === "photo_cover" && !x.photo) add("error", "photo_missing", `Slide ${n}: a photo cover needs a photo. Generate one and put its link in "photo".`);
    if (x.type === "check" && !x.ask) add("error", "ask_missing", `Slide ${n}: every check ends with the exact thing to ask for ("ask").`);
    const limits = [
      ["title", 12],
      ["accent", 8],
      ["body", 25],
      ["ask", 20],
      ["why", 20],
      ["meaning", 28],
      ["rule", 22],
    ];
    for (const [f, max] of limits) if (words(x[f]) > max) add("error", "too_many_words", `Slide ${n}: "${f}" has ${words(x[f])} words; keep it to ${max} or fewer. Short, plain lines.`);
    for (const it of [...(x.items || []), ...(x.got || [])]) if (words(it) > 10) add("error", "too_many_words", `Slide ${n}: "${it}" is over 10 words.`);
  }
  if (String(post.body || "").length > 700) add("warn", "caption_long", "Caption over 700 characters. The image does the work: two or three short lines, then the keyword.");
  return out;
}

const hasErrors = (lint) => lint.some((l) => l.level === "error");

// Adds UTM tags to eectrade.com links that do not have them, so site visits can be traced to a post.
function addUtm(body, { channel, campaign, content }) {
  const source = channel.startsWith("linkedin") ? "linkedin" : channel;
  return String(body).replace(/https?:\/\/(?:www\.)?eectrade\.com[^\s)\]]*/gi, (url) => {
    if (/[?&]utm_source=/.test(url)) return url;
    const trail = url.match(/[.,;:!?]+$/);
    const clean = trail ? url.slice(0, -trail[0].length) : url;
    const sep = clean.includes("?") ? "&" : "?";
    return `${clean}${sep}utm_source=${source}&utm_medium=social&utm_campaign=${encodeURIComponent(campaign)}${content ? `&utm_content=${encodeURIComponent(content)}` : ""}${trail ? trail[0] : ""}`;
  });
}

function ideaKey(topic) {
  return String(topic || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

module.exports = { lintPost, hasErrors, addUtm, ideaKey, hashtags, SCORE_MIN, CHANNEL_RULES, SIGN_OFF, SIGN_OFFS };
