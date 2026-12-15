// End-to-end tests for the EEC Social Engine, using the in-memory store and a fake Buffer.
// Run: JWT_SECRET=test node --test tests/social_engine.test.js
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
const test = require("node:test");
const assert = require("node:assert");

const emailService = require("../src/services/emailService");
const sentMail = [];
emailService.sendMail = async (m) => {
  sentMail.push(m);
  return true;
};

const { createMemoryStore, setStore } = require("../src/social/store");
const { setBuffer, BufferError, lit, createBufferClient } = require("../src/social/buffer");
const time = require("../src/social/time");
const rules = require("../src/social/rules");
const service = require("../src/social/service");
const { tick } = require("../src/social/tick");
const { handleRpc } = require("../src/social/mcp");
const seed = require("../src/social/seedData");

// ---------- fakes ----------
function fakeBuffer() {
  const calls = [];
  const posts = {};
  let n = 0;
  let nextError = null;
  return {
    calls,
    posts,
    failNext(err) {
      nextError = err;
    },
    async createPost(p) {
      calls.push(["create", p]);
      if (nextError) {
        const e = nextError;
        nextError = null;
        throw e;
      }
      const id = `buf_${++n}`;
      posts[id] = { id, status: "scheduled", dueAt: p.dueAt };
      return posts[id];
    },
    async deletePost(id) {
      calls.push(["delete", id]);
      delete posts[id];
      return true;
    },
    async getPost(id) {
      return posts[id] || null;
    },
    async getPostMetrics() {
      return { metrics: {} };
    },
    async organizations() {
      return [{ id: "org1", name: "EEC" }];
    },
    async channels() {
      return [];
    },
  };
}

let store;
let buffer;
let nowMs;
const setNow = (iso) => {
  nowMs = Date.parse(iso);
};

async function fresh({ dryRun = false } = {}) {
  store = createMemoryStore();
  setStore(store);
  buffer = fakeBuffer();
  setBuffer(buffer);
  service.setClock(() => new Date(nowMs));
  sentMail.length = 0;
  for (const [key, value] of seed.config) await store.insert("social_config", { key, value });
  await store.upsert("social_config", { key: "dry_run", value: dryRun });
  // The scheduling tests below were written for a fixed test cadence (LinkedIn Mon, Wed, Fri 09:30;
  // Instagram and Facebook Tue, Thu, Sat 18:30). They test the mechanics, not the live posting days.
  await store.upsert("social_config", { key: "cadence", value: TEST_CADENCE });
  await store.upsert("social_config", {
    key: "buffer_channels",
    value: { linkedin_company: "ch_li", instagram: "ch_ig", facebook: "ch_fb", linkedin_shirali: "" },
  });
  for (const [email, name, role] of [
    ["shirali@eectrade.com", "Shirali", "approver"],
    ["harshp.eec@gmail.com", "Harsh", "editor"],
    ["partners@eectrade.com", "Mohita", "viewer"],
  ])
    await store.insert("social_members", { email, name, role, active: true });
}

const TEST_CADENCE = {
  linkedin_company: { days: ["mon", "wed", "fri"], time: "09:30", max_per_week: 3 },
  instagram: { days: ["tue", "thu", "sat"], time: "18:30", max_per_week: 3 },
  facebook: { days: ["tue", "thu", "sat"], time: "18:30", max_per_week: 3 },
  linkedin_shirali: { days: [], time: "09:30", max_per_week: 0 },
};
const approver = { email: "shirali@eectrade.com", name: "Shirali", role: "approver" };
const editor = { email: "harshp.eec@gmail.com", name: "Harsh", role: "editor" };
const viewer = { email: "partners@eectrade.com", name: "Mohita", role: "viewer" };

const goodScores = { stop: 9, useful: 9, true: 10, human: 9, ours: 9, clean: 10 };
const src = [{ title: "IREF", url: "https://example.org/iref", date: "2026-10-20", claim: "prices" }];
const liBody = (topic) =>
  `𝗜𝗻𝗱𝗶𝗮'𝘀 ${topic} market is opening new options for buyers.\n\nCompare landed cost, specifications and supplier capability before you commit.\n\nAt EEC, we help buyers compare offers through our paid Supplier Background Check.\n\nEmail partners@eectrade.com or visit https://www.eectrade.com/services.\n\nEEC | Your India Sourcing Office\n\n#IndiaSourcing #Procurement #SupplyChain #FoodIngredients #InternationalTrade`;
const igBody = `A clear specification makes Indian spice quotes comparable.\n\nSwipe for the four points to put in your next enquiry.\n\nEmail partners@eectrade.com for the checklist.\n\neectrade.com\n\n#Sourcing #Procurement #Spices #SupplyChain #FoodIngredients`;
const slides = [
  { type: "statement_cover", kicker: "Buying spices?", title: "Two quotes. Same spice name.", accent: "Not the same spice.", cta: "2 checks that stop this" },
  { type: "check", step: "1 of 2", name: "Moisture", icon: "moisture", title: "Wet spice arrives mouldy.", body: "Dry spice keeps its colour at sea.", big: { value: "11%", caption: "moisture, at most" }, ask: "Moisture limit, tested before loading" },
  { type: "check", step: "2 of 2", name: "Grade", icon: "tag", title: "Same name, different grade.", body: "Ask for the grade by name.", table: [{ label: "Grade", value: "In writing" }], ask: "The grade and origin of this lot" },
  { type: "saver", title: "Before you compare prices:", items: ["Moisture limit", "Grade and origin"], offer: "Get our spice checklist", keyword: "SPICE" },
];
const card = (topic) => [{ type: "mistake", kicker: `Buying ${topic}?`, title: "You picked the cheaper quote.", accent: "Your customers noticed.", got: ["Lower grade than you expected"], why: "The same name can mean many grades.", items: ["The grade in writing"], keyword: "SPICE" }];

function weekBatch(extra = {}) {
  return {
    week_start: "2026-11-09",
    kind: "weekly",
    plan: { theme: "Opportunities in Indian food sourcing" },
    experiment: "Carousel vs single image on Instagram",
    posts: [
      { channel: "linkedin_company", date: "2026-11-09", kind: "image", format: "mistake_card", pillar: "Food and ingredients", topic: "Spice specifications", body: liBody("spice"), slides: card("spice"), alt: ["a"], sources: src, scores: goodScores },
      { channel: "linkedin_company", date: "2026-11-11", kind: "image", format: "mistake_card", pillar: "Agricultural commodities", topic: "Rice landed cost", body: liBody("rice"), slides: card("rice"), alt: ["a"], sources: src, scores: goodScores },
      { channel: "linkedin_company", date: "2026-11-13", kind: "image", format: "mistake_card", pillar: "Home textiles", topic: "Towel GSM checks", body: liBody("towel"), slides: card("towels"), alt: ["a"], sources: src, scores: goodScores },
      { channel: "instagram", date: "2026-11-10", kind: "carousel", format: "checks_carousel", pillar: "Food and ingredients", topic: "Spice specification carousel", body: igBody, slides, alt: ["a", "b", "c", "d"], scores: goodScores },
      { channel: "facebook", date: "2026-11-10", kind: "carousel", format: "checks_carousel", pillar: "Food and ingredients", topic: "Spice specification carousel", body: igBody.replace("#FoodIngredients", ""), slides, alt: ["a", "b", "c", "d"], scores: goodScores },
    ],
    ...extra,
  };
}

// ---------- pure helpers ----------
test("time: IST conversion, weekdays, quiet hours", () => {
  assert.equal(time.zonedToUtc("2026-11-09", "09:30", "Asia/Kolkata").toISOString(), "2026-11-09T04:00:00.000Z");
  assert.equal(time.weekdayOf("2026-11-09"), "mon");
  assert.equal(time.mondayOf("2026-11-13"), "2026-11-09");
  assert.equal(time.mondayOf("2026-11-08"), "2026-11-02");
  assert.equal(time.inQuietHours(new Date("2026-11-09T17:00:00Z"), "Asia/Kolkata", "22:00-07:00"), true); // 22:30 IST
  assert.equal(time.inQuietHours(new Date("2026-11-09T05:00:00Z"), "Asia/Kolkata", "22:00-07:00"), false); // 10:30 IST
  const slotsLi = time.cadenceSlots(seed.config.find((c) => c[0] === "cadence")[1], "linkedin_company", "2026-11-09", "Asia/Kolkata");
  assert.deepEqual(slotsLi.map((s) => s.date), ["2026-11-09", "2026-11-11", "2026-11-13"]);
});

test("rules: house style is enforced", () => {
  const ok = { channel: "linkedin_company", kind: "text", body: liBody("spice"), sources: src, scores: goodScores };
  assert.deepEqual(rules.lintPost(ok).filter((l) => l.level === "error"), []);
  const bad = rules.lintPost({ ...ok, body: ok.body.replace("At EEC, we help", "We're Mumbai-based and we've helped") + " — great" });
  const codes = bad.map((l) => l.code);
  for (const c of ["contractions", "dashes", "location"]) assert.ok(codes.includes(c), c);
  assert.ok(rules.lintPost({ ...ok, body: ok.body + " teak furniture" }).some((l) => l.code === "scope"));
  assert.ok(rules.lintPost({ ...ok, scores: { ...goodScores, true: 9 } }).some((l) => l.code === "scores"));
  assert.ok(rules.lintPost({ ...ok, body: ok.body + "\nPrices are almost 10% lower.", sources: [] }).some((l) => l.code === "sources"), "figures need sources");
  assert.ok(!rules.lintPost({ ...ok, sources: [] }).some((l) => l.code === "sources"), "no figures, no source needed");
  assert.ok(rules.lintPost({ channel: "instagram", kind: "image", body: igBody, scores: goodScores }).some((l) => l.code === "media"));
  assert.ok(!rules.lintPost(ok).some((l) => l.code === "contractions"), "possessives are fine");
  const tagged = rules.addUtm("See https://www.eectrade.com/services.", { channel: "linkedin_company", campaign: "wk20261109", content: "P1" });
  assert.equal(tagged, "See https://www.eectrade.com/services?utm_source=linkedin&utm_medium=social&utm_campaign=wk20261109&utm_content=P1.");
  assert.equal(rules.addUtm(tagged, { channel: "linkedin_company", campaign: "x" }), tagged, "never double-tags");
});

test("buffer: GraphQL input is built correctly", () => {
  assert.equal(lit({ a: "x\"y", n: 2, b: true, list: ["u"] }), '{ a: "x\\"y", n: 2, b: true, list: ["u"] }');
  const c = createBufferClient({ apiKey: "k" });
  const input = c.buildCreateInput({ channelId: "ch", channel: "instagram", kind: "carousel", text: "t", media: ["https://x/1.jpg", "https://x/2.jpg"], dueAt: "2026-11-10T13:00:00Z" });
  const s = lit(input);
  assert.match(s, /mode: customScheduled/);
  assert.match(s, /instagram: \{ type: post, shouldShareToFeed: true \}/);
  assert.match(s, /assets: \[\{ image: \{ url: "https:\/\/x\/1.jpg" \} \}/);
  assert.match(lit(c.buildCreateInput({ channelId: "ch", channel: "linkedin_company", kind: "text", text: "t" })), /mode: shareNow/);
});

// ---------- the whole flow ----------
test("submit: all or nothing, cadence, repeats and replacement", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const wrongDay = weekBatch();
  wrongDay.posts[0].date = "2026-11-10"; // Tuesday is not a LinkedIn day
  const bad = await service.submitBatch(wrongDay);
  assert.equal(bad.ok, false);
  assert.equal((await store.list("social_posts")).length, 0, "nothing saved when any post fails");

  const ok = await service.submitBatch(weekBatch());
  assert.equal(ok.ok, true, JSON.stringify(ok));
  const posts = await store.list("social_posts");
  assert.equal(posts.length, 5);
  assert.ok(posts.every((p) => p.status === "pending"));
  const li = posts.find((p) => p.slot_at === "2026-11-09T04:00:00.000Z");
  assert.match(li.body, /utm_source=linkedin&utm_medium=social&utm_campaign=wk20261109/);
  assert.ok(sentMail.some((m) => m.to === "shirali@eectrade.com" && /ready for approval/.test(m.subject)));

  const again = await service.submitBatch(weekBatch());
  assert.equal(again.ok, false, "same slots and ideas are rejected");
  const replaced = await service.submitBatch(weekBatch({ replace_pending: true }));
  assert.equal(replaced.ok, true, JSON.stringify(replaced));
  assert.equal(replaced.replaced.length, 5);
  const all = await store.list("social_posts");
  assert.equal(all.filter((p) => p.status === "dropped").length, 5);
  assert.equal(all.filter((p) => p.status === "pending").length, 5);
});

test("roles: only the approver approves; viewers only comment", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [p] = await store.list("social_posts", { order: ["slot_at", "asc"] });
  await assert.rejects(service.approvePost(editor, p.post_id), /Only approver/);
  await assert.rejects(service.editPost(viewer, p.post_id, { body: "x" }), /Only approver or editor/);
  await assert.rejects(service.dropPost(editor, p.post_id), /Only approver/);
  const c = await service.addComment(viewer, { post_id: p.post_id, body: "Looks good" });
  assert.equal(c.author_email, "partners@eectrade.com");
  assert.equal(await service.memberFor({ email: "stranger@x.com", role: "buyer" }), null);
});

test("approve schedules in Buffer once; edits pull it back", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const mon = (await store.list("social_posts", { where: { slot_at: "2026-11-09T04:00:00.000Z" } }))[0];
  const scheduled = await service.approvePost(approver, mon.post_id);
  assert.equal(scheduled.status, "scheduled");
  assert.equal(scheduled.buffer_id, "buf_1");
  const create = buffer.calls.find((c) => c[0] === "create")[1];
  assert.equal(create.channelId, "ch_li");
  assert.equal(new Date(create.dueAt).toISOString(), "2026-11-09T04:00:00.000Z");
  await assert.rejects(service.approvePost(approver, mon.post_id), /not waiting for approval/);

  const edited = await service.editPost(editor, mon.post_id, { body: mon.body.replace("new options", "practical options"), note: "softer" });
  assert.equal(edited.status, "pending");
  assert.equal(edited.version, 2);
  assert.ok(buffer.calls.some((c) => c[0] === "delete" && c[1] === "buf_1"), "removed from Buffer");
  const versions = await store.list("social_post_versions", { where: { post_id: mon.post_id } });
  assert.deepEqual(versions.map((v) => v.change_kind), ["created", "approver_edit"]);

  // Instagram carousel goes out with rendered slide URLs.
  const ig = (await store.list("social_posts", { where: { channel: "instagram" } }))[0];
  await service.approvePost(approver, ig.post_id);
  const igCreate = buffer.calls.filter((c) => c[0] === "create").pop()[1];
  assert.equal(igCreate.media.length, 4);
  assert.match(igCreate.media[0], /\/api\/social\/media\/P-20261110-ig-[0-9a-f]{4}\/1\/1\.jpg$/);
});

test("send back, revise through the connector, approve", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const wed = (await store.list("social_posts", { where: { slot_at: "2026-11-11T04:00:00.000Z" } }))[0];
  await service.requestChanges(approver, wed.post_id, "Lead with the opportunity, not the price");

  const q = await handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_work_queue", arguments: {} } });
  const queue = JSON.parse(q.result.content[0].text);
  assert.equal(queue.sent_back.length, 1);
  assert.equal(queue.sent_back[0].change_requests[0].request, "Lead with the opportunity, not the price");

  const stale = await service.submitRevision({ post_id: wed.post_id, from_version: 5, body: wed.body, note: "x" });
  assert.equal(stale.ok, false);
  const r = await service.submitRevision({ post_id: wed.post_id, from_version: 1, body: wed.body.replace("is opening", "keeps opening"), note: "Shirali asked to lead with the opportunity" });
  assert.equal(r.ok, true, JSON.stringify(r));
  const post = await store.get("social_posts", wed.post_id);
  assert.equal(post.status, "pending");
  assert.equal(post.version, 2);
  const open = await store.list("social_comments", { where: { post_id: wed.post_id, resolved: false } });
  assert.equal(open.length, 0, "change request resolved");
  const bad = await service.submitRevision({ post_id: wed.post_id, from_version: 2, body: post.body + " We're great", note: "x" });
  assert.equal(bad.ok, false, "revisions must pass the rules too");
});

test("never post twice: unclear Buffer answers are not retried", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [a, b] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });

  buffer.failNext(new BufferError("timeout", { kind: "network", ambiguous: true }));
  const fa = await service.approvePost(approver, a.post_id);
  assert.equal(fa.status, "failed");
  assert.match(fa.error, /Check the Buffer queue/);
  await tick();
  assert.equal((await store.get("social_posts", a.post_id)).status, "failed", "tick does not retry an unclear send");

  buffer.failNext(new BufferError("Buffer refused the post: image too small"));
  const fb = await service.approvePost(approver, b.post_id);
  assert.equal(fb.status, "approved");
  assert.match(fb.error, /image too small/);
  const s = await tick();
  assert.ok(s.scheduled.includes(b.post_id), "a clear refusal is retried by the clock");
  assert.equal((await store.get("social_posts", b.post_id)).status, "scheduled");
});

test("clock: posted, missed, late approval and reminders", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon, wed] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await service.approvePost(approver, mon.post_id);

  // Reminder: Sunday 10:00 IST, Monday's slot within 48h... the Wednesday post is waiting.
  setNow("2026-11-09T04:30:00Z"); // Mon 10:00 IST
  sentMail.length = 0;
  buffer.posts.buf_1.status = "sent";
  buffer.posts.buf_1.externalLink = "https://www.linkedin.com/feed/update/urn:li:share:1";
  const s1 = await tick();
  assert.deepEqual(s1.posted, [mon.post_id]);
  const posted = await store.get("social_posts", mon.post_id);
  assert.equal(posted.external_url, "https://www.linkedin.com/feed/update/urn:li:share:1");
  assert.ok(s1.reminded >= 1);
  assert.ok(sentMail.some((m) => /waiting for your approval/.test(m.subject)));

  // 23:30 IST: no reminder (more than 3 hours after the 18:30 one), and never the same one twice.
  setNow("2026-11-09T18:00:00Z");
  sentMail.length = 0;
  const s2 = await tick();
  assert.equal(s2.reminded, 0);

  // Wednesday approved 2 hours late: goes out now.
  setNow("2026-11-11T06:00:00Z"); // 11:30 IST, slot was 09:30
  const late = await service.approvePost(approver, wed.post_id);
  assert.equal(late.status, "scheduled");
  assert.equal(buffer.calls.filter((c) => c[0] === "create").pop()[1].dueAt, null, "shared now");

  // Friday never approved: missed after the 6-hour window.
  setNow("2026-11-13T11:00:00Z"); // slot 04:00Z + 7h
  const s3 = await tick();
  const fri = (await store.list("social_posts", { where: { slot_at: "2026-11-13T04:00:00.000Z" } }))[0];
  assert.equal(fri.status, "missed");
  assert.ok(s3.missed.includes(fri.post_id));
  await assert.rejects(service.approvePost(approver, fri.post_id), /not waiting for approval/);
});

test("kill switch pulls queued posts and resumes them", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon, wed] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await service.approvePost(approver, mon.post_id);
  await assert.rejects(service.setPublishing(editor, true), /Only approver/);
  const paused = await service.setPublishing(editor, false);
  assert.deepEqual(paused.pulled, [mon.post_id]);
  assert.equal((await store.get("social_posts", mon.post_id)).status, "approved");
  const w = await service.approvePost(approver, wed.post_id);
  assert.equal(w.status, "approved", "approving while paused does not send");
  await assert.rejects(service.postNow(approver, wed.post_id), /paused/);
  const resumed = await service.setPublishing(approver, true);
  assert.equal(resumed.scheduled.length, 2);
  assert.equal((await store.get("social_posts", wed.post_id)).status, "scheduled");
});

test("dry run never calls Buffer", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh({ dryRun: true });
  await service.submitBatch(weekBatch());
  const [mon] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  const p = await service.approvePost(approver, mon.post_id);
  assert.equal(p.status, "scheduled");
  assert.match(p.buffer_id, /^dry-run-/);
  setNow("2026-11-09T05:00:00Z");
  await tick();
  assert.equal((await store.get("social_posts", mon.post_id)).status, "dropped");
  assert.equal(buffer.calls.length, 0);
});

test("connector: no approve or publish tools; context lists open slots", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const init = await handleRpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } });
  assert.equal(init.result.serverInfo.name, "eec-social-engine");
  assert.equal(await handleRpc({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
  const list = await handleRpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const names = list.result.tools.map((t) => t.name);
  assert.ok(names.includes("submit_batch") && names.includes("submit_revision"));
  assert.ok(!names.some((n) => /approve|publish|schedule|post_now/.test(n)), names.join(","));
  const ctx = JSON.parse((await handleRpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_context", arguments: {} } })).result.content[0].text);
  assert.equal(ctx.plan_from, "2026-11-06");
  assert.equal(ctx.plan_to, "2026-11-12");
  assert.deepEqual(ctx.open_slots.filter((s) => s.channel === "linkedin_company").map((s) => s.date), ["2026-11-09", "2026-11-11"], "today's 09:30 has passed; Friday 13 is outside the 7 days");
  assert.ok(Object.keys(ctx.formats).includes("checks_carousel") && !Object.keys(ctx.formats).includes("checklist"), "only current formats are offered");
  const check = JSON.parse((await handleRpc({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "check_posts", arguments: weekBatch() } })).result.content[0].text);
  assert.equal(check.ok, true, JSON.stringify(check));
  assert.equal((await store.list("social_posts")).length, 0, "check_posts saves nothing");
});

test("start_run: says exactly which jobs are due, and nothing twice", async () => {
  const call = async (name, args = {}) => JSON.parse((await handleRpc({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name, arguments: args } })).result.content[0].text);
  const jobs = async () => (await call("start_run")).jobs || [];

  // Tuesday 05:00 IST: too early for research, nothing else due.
  setNow("2026-11-02T23:30:00Z");
  await fresh();
  let r = await call("start_run");
  assert.deepEqual(r.jobs || [], []);
  assert.match(r.note, /Nothing is due/);

  // Tuesday 07:12 IST: research is due until finish_job is called.
  setNow("2026-11-03T01:42:00Z");
  assert.deepEqual((await jobs()).map((j) => j.job), ["research", "plan"], "an empty calendar is filled straight away");
  await call("finish_job", { job: "research", summary: "3 findings" });
  assert.deepEqual((await jobs()).map((j) => j.job), ["plan"]);

  // Friday 07:12 IST: research, outreach and the rolling plan (Friday 09:30 and Saturday's posts are still empty).
  setNow("2026-11-06T01:42:00Z");
  let due = await jobs();
  assert.deepEqual(due.map((j) => j.job), ["research", "outreach", "plan"]);
  assert.equal(due[2].plan_from, "2026-11-06");
  assert.equal(due[2].plan_to, "2026-11-12");
  assert.ok(due[2].empty_in_next_3_days >= 3);
  await call("finish_job", { job: "research" });
  await call("finish_job", { job: "outreach", mode: "find" });
  const fill = {
    week_start: "2026-11-06",
    kind: "rolling",
    posts: [
      { ...weekBatch().posts[0], date: "2026-11-06", topic: "Cardamom grades" },
      { ...weekBatch().posts[3], date: "2026-11-07", topic: "Rice checks" },
      { ...weekBatch().posts[4], date: "2026-11-07", topic: "Rice checks" },
    ],
  };
  const filled = await service.submitBatch(fill);
  assert.equal(filled.ok, true, JSON.stringify(filled));
  assert.ok(!(await jobs()).some((j) => j.job === "plan"), "nothing empty in the next 3 days: no plan");
  await service.submitBatch(weekBatch());

  // A post sent back makes revise due first.
  const [p] = await store.list("social_posts", { order: ["slot_at", "asc"] });
  await service.requestChanges(approver, p.post_id, "Make the opening shorter");
  due = await jobs();
  assert.equal(due[0].job, "revise");
  assert.equal(due[0].sent_back, 1);

  // Sunday 18:12 IST: the weekly report until it is emailed.
  setNow("2026-11-08T12:42:00Z");
  due = await jobs();
  const rep = due.find((j) => j.job === "report");
  assert.ok(rep, JSON.stringify(due));
  assert.equal(rep.from, "2026-11-01T18:30:00.000Z");
  await call("send_notice", { kind: "report", subject: "Weekly report", html: "<p>ok</p>" });
  assert.ok(!(await jobs()).some((j) => j.job === "report"));

  // Monday: no report catch-up because Sunday's went out.
  setNow("2026-11-09T01:42:00Z");
  assert.ok(!(await jobs()).some((j) => j.job === "report"));

  // Lean views: revise context carries no posts or research.
  const ctx = await call("get_context", { view: "revise" });
  assert.ok(ctx.today && !ctx.recent_posts && !ctx.research && !ctx.open_slots);
});

test("lint: platform rules (hashtag cap, hook length, engagement bait, links)", () => {
  const ig = (body) => rules.lintPost({ channel: "instagram", kind: "image", body, slides: [{ type: "cover", title: "t" }], alt: ["a"] });
  const codes = (l) => l.map((x) => `${x.level}:${x.code}`);
  assert.ok(codes(ig("Short hook.\n\n#A #B #C #D #E #F")).includes("error:hashtags"), "Instagram caps hashtags at 5");
  assert.ok(codes(ig("Short hook.\n\nComment RICE and we will send it.\n\n#A #B #C")).includes("error:engagement_bait"));
  assert.ok(!codes(ig("Short hook.\n\nMessage us RICE and we will send it.\n\n#A #B #C")).some((c) => c.endsWith("engagement_bait")));
  assert.ok(codes(ig(`${"x".repeat(130)}\n\n#A #B #C`)).includes("warn:hook_length"));
  // Links are allowed on Facebook and LinkedIn; Instagram captions get a note because links cannot be clicked there.
  const fb = rules.lintPost({ channel: "facebook", kind: "text", body: "Hook.\n\nSee https://www.eectrade.com/services\n\n#Sourcing" });
  assert.ok(!codes(fb).includes("warn:link_in_body"));
  assert.ok(codes(ig("Short hook.\n\nSee https://www.eectrade.com/services\n\n#A #B #C")).includes("warn:link_in_body"));
  const li = rules.lintPost({ channel: "linkedin_company", kind: "text", body: "Hook.\n\nAgree?\n\nEEC | Your India Sourcing Office\n\n#A #B #C" });
  assert.ok(codes(li).includes("warn:engagement_bait"));
});

test("buffer input: Instagram carousel is a multi-image post; first comment only when enabled", async () => {
  const c = createBufferClient({ apiKey: "x" });
  const ig = c.buildCreateInput({ channelId: "c", channel: "instagram", text: "t", kind: "carousel", media: ["https://a/1.jpg", "https://a/2.jpg"] });
  assert.match(lit(ig), /type: post/);
  assert.equal(ig.assets.length, 2);
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const batch = weekBatch();
  batch.posts.find((p) => p.channel === "facebook").first_comment = "More at https://www.eectrade.com/services";
  await service.submitBatch(batch);
  const fb = (await store.list("social_posts", { where: { channel: "facebook" } }))[0];
  await service.approvePost(approver, fb.post_id);
  const sent = buffer.calls.find((x) => x[0] === "create" && x[1].channel === "facebook")[1];
  assert.equal(sent.firstComment, undefined, "free Buffer plan: no first comment");
});

test("sync: posted on time, deleted in Buffer, post now picked up at once", async () => {
  const { quickSync } = require("../src/social/tick");
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const li = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  const a = await service.approvePost(approver, li[0].post_id);
  const b = await service.approvePost(approver, li[1].post_id);
  // Monday 09:31 IST: the first has been sent by Buffer, the second was deleted in Buffer.
  setNow("2026-11-09T04:01:30Z");
  buffer.posts[a.buffer_id].status = "sent";
  buffer.posts[a.buffer_id].externalLink = "https://www.linkedin.com/feed/update/x";
  delete buffer.posts[b.buffer_id];
  setNow("2026-11-11T04:01:30Z");
  await quickSync({ minGapMs: 0 });
  assert.equal((await store.get("social_posts", a.post_id)).status, "posted");
  assert.equal((await store.get("social_posts", b.post_id)).status, "dropped");
  // Post now: the post's time becomes now, so the next sync sees it.
  setNow("2026-11-11T05:00:00Z");
  const c = await service.postNow(approver, li[2].post_id);
  assert.ok(Date.parse((await store.get("social_posts", c.post_id)).slot_at) <= Date.parse("2026-11-11T05:00:00Z"));
  buffer.posts[c.buffer_id].status = "sent";
  setNow("2026-11-11T05:01:30Z");
  await quickSync({ minGapMs: 0 });
  assert.equal((await store.get("social_posts", c.post_id)).status, "posted");
});

test("fact checker: recheck before posting, verdicts saved, approver told, unverifiable blocks", async () => {
  const call = async (name, args = {}) => JSON.parse((await handleRpc({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name, arguments: args } })).result.content[0].text);
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await service.approvePost(approver, mon.post_id);

  // Sunday 20:00 IST: Monday's post goes out within 36 hours and has sources, so it is due a recheck.
  setNow("2026-11-08T14:30:00Z");
  const due = (await call("start_run")).jobs.find((j) => j.job === "recheck");
  assert.ok(due && due.post_ids.includes(mon.post_id), JSON.stringify(due));

  sentMail.length = 0;
  const r = await call("record_fact_check", {
    post_id: mon.post_id,
    checks: [
      { text: "Indian rice is about 10% more competitive", verdict: "confirmed", source: "https://example.org/iref", date: "2026-10-20" },
      { text: "Duty falls to zero on 1 January", verdict: "corrected", corrected_text: "Duty falls to zero on 1 April", source: "https://example.org/gov" },
    ],
  });
  assert.equal(r.problems, 1);
  const p = await store.get("social_posts", mon.post_id);
  assert.equal(p.status, "scheduled", "the post itself is untouched");
  assert.equal(p.claims.length, 2);
  const notes = await store.list("social_comments", { where: { post_id: mon.post_id } });
  assert.ok(notes.some((c) => c.author_name === "Fact checker" && c.processed_at), "comment saved, not fed back to the learner");
  assert.ok(sentMail.some((m) => /check a fact/.test(m.subject)));
  assert.ok(!(await call("start_run")).jobs.some((j) => j.job === "recheck"), "checked recently: not due again");

  // An unverifiable fact is a blocking error in the post check.
  const lint = rules.lintPost({ ...p, claims: [{ text: "x", verdict: "unverifiable" }] });
  assert.ok(lint.some((l) => l.level === "error" && l.code === "fact_unverified"));
});

// ---------- Studio feedback (November 2026) ----------
const { settle } = require("../src/social/defer");
const studioData = require("../src/social/studioData");
const { buildPdf } = require("../src/social/pdf");
const rpc = async (name, args = {}) => JSON.parse((await handleRpc({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name, arguments: args } })).result.content[0].text);

test("request a change: only that post is held, pulled from Buffer, changed, then approved by hand", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon, wed] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await service.approvePost(approver, mon.post_id);
  await service.approvePost(approver, wed.post_id);
  const before = await store.get("social_posts", mon.post_id);
  assert.equal(before.status, "scheduled");

  await assert.rejects(service.requestChange(viewer, mon.post_id, { note: "shorter caption" }), /Only approver or editor/);
  const r = await service.requestChange(editor, mon.post_id, { note: "Shorter caption, warmer ending" });
  assert.equal(r.held.length, 1, "only this post");
  assert.ok(Date.parse(r.ready_by) > Date.parse("2026-11-06T05:00:00Z"));
  assert.ok(buffer.calls.some((c) => c[0] === "delete" && c[1] === before.buffer_id), "pulled out of Buffer");
  const held = await store.get("social_posts", mon.post_id);
  assert.equal(held.status, "changes_requested");
  assert.equal(held.change_request.state, "open");
  assert.equal((await store.get("social_posts", wed.post_id)).status, "scheduled", "everything else posts as normal");
  await assert.rejects(service.approvePost(approver, mon.post_id), /A change was requested/);

  // The writer picks it up at the next run.
  const queue = await rpc("get_work_queue");
  assert.equal(queue.sent_back[0].request.note, "Shorter caption, warmer ending");
  const rev = await rpc("submit_revision", { post_id: mon.post_id, from_version: 1, body: liBody("spice").replace("Compare landed cost, specifications and supplier capability before you commit.\n\n", ""), scores: goodScores, note: "Shortened the caption" });
  assert.equal(rev.ok, true, JSON.stringify(rev));
  const done = await store.get("social_posts", mon.post_id);
  assert.equal(done.status, "pending");
  assert.equal(done.change_request.state, "done", "Changed on your request. Check it, then approve it.");

  // Nothing posts until the approver taps Approve this post.
  const ok = await service.approvePost(approver, mon.post_id);
  assert.equal(ok.status, "scheduled");
  assert.equal((await store.get("social_posts", mon.post_id)).change_request, null);
});

test("request a change on shared slides holds the whole day; failure, request again, post it as it was, cancel", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const ig = (await store.list("social_posts", { where: { channel: "instagram" } }))[0];
  const fb = (await store.list("social_posts", { where: { channel: "facebook" } }))[0];
  await service.approvePost(approver, fb.post_id);

  const r = await service.requestChange(editor, ig.post_id, { note: "Fewer slides", visuals: true });
  assert.deepEqual(r.held.map((h) => h.channel).sort(), ["facebook", "instagram"], "both posts sharing the slides wait");
  assert.equal((await store.get("social_posts", fb.post_id)).status, "changes_requested");

  // The writer cannot do it.
  await rpc("fail_change", { post_id: ig.post_id, reason: "Needs photos the library does not have yet" });
  const failed = await store.get("social_posts", ig.post_id);
  assert.equal(failed.change_request.state, "failed");
  assert.equal((await store.get("social_posts", fb.post_id)).change_request.state, "failed", "same request, same result");
  assert.ok(!(await rpc("start_run")).jobs.some((j) => j.job === "revise"), "a failed request is not retried on its own");
  assert.ok(sentMail.some((m) => /could not be made/.test(m.subject)));

  await service.retryChange(editor, ig.post_id, { note: "Fewer slides, keep the cover" });
  assert.equal((await store.get("social_posts", ig.post_id)).change_request.state, "open");
  assert.ok((await rpc("start_run")).jobs.some((j) => j.job === "revise"));

  // Post it as it was (approver only), and cancel on the other.
  await rpc("fail_change", { post_id: ig.post_id, reason: "Still no photos" });
  const kept = await service.approvePost(approver, ig.post_id, { keep_original: true });
  assert.equal(kept.status, "scheduled");
  await service.cancelChange(editor, fb.post_id);
  const fbNow = await store.get("social_posts", fb.post_id);
  assert.equal(fbNow.status, "pending", "back to waiting for approval");
  assert.equal(fbNow.change_request, null);
});

test("a held post not approved in time is marked missed, never posted", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await service.requestChange(editor, mon.post_id, { note: "Different example" });
  setNow("2026-11-09T11:00:00Z"); // 09:30 IST slot + 7 hours
  await tick();
  assert.equal((await store.get("social_posts", mon.post_id)).status, "missed");
});

test("approve answers at once and Buffer follows in the background", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const [mon] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  const r = await service.approvePost(approver, mon.post_id, { background: true });
  assert.equal(r.status, "approved");
  assert.equal(r.sending, true);
  await settle();
  assert.equal((await store.get("social_posts", mon.post_id)).status, "scheduled");
});

test("reminders: one digest at 09:30 and one at 18:30, each once", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await service.submitBatch(weekBatch());
  const digests = () => sentMail.filter((m) => /waiting for your approval/.test(m.subject)).length;
  setNow("2026-11-07T04:05:00Z"); // 09:35 IST
  sentMail.length = 0;
  await tick();
  await tick();
  assert.equal(digests(), 1, "once for the morning");
  setNow("2026-11-07T08:00:00Z"); // 13:30 IST: nothing
  await tick();
  assert.equal(digests(), 1);
  setNow("2026-11-07T13:10:00Z"); // 18:40 IST
  await tick();
  assert.equal(digests(), 2, "evening digest");
  assert.match(sentMail.find((m) => /waiting for your approval/.test(m.subject)).subject, /first goes out in/);
});

test("LinkedIn document posts: PDF built from the slides and sent as a document", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const doc = {
    channel: "linkedin_company",
    date: "2026-11-09",
    kind: "document",
    format: "document",
    segment: "importer_distributor",
    pillar: "Food and ingredients",
    topic: "Five details that make spice quotes comparable",
    body: "Spice quotes are only comparable when they quote the same specification.\n\nThe five details are in the document.\n\nMessage the EEC page with SPICE or email partners@eectrade.com.\n\nEEC | Your India Sourcing Office\n\n#IndiaSourcing #Spices #Procurement",
    slides: [
      { type: "cover", title: "Five details that make spice quotes comparable" },
      { type: "compare", title: "What FOB includes and landed cost adds", columns: ["FOB", "Landed"], rows: [{ label: "Product cost", a: true, b: true }, { label: "Ocean freight", a: false, b: true }] },
      { type: "question", title: "Can a small store order a mixed container?", body: "Often, yes. Ask each supplier for minimum orders per product." },
      { type: "cta", title: "Sourcing spices from India?", cta: "Email partners@eectrade.com" },
    ],
    scores: goodScores,
  };
  const res = await service.submitBatch({ week_start: "2026-11-09", kind: "fast_lane", posts: [doc] });
  assert.equal(res.ok, true, JSON.stringify(res));
  const p = await store.get("social_posts", res.posts[0].post_id);
  assert.equal(p.format, "document");
  assert.equal(p.segment, "importer_distributor");
  assert.deepEqual(service.mediaUrls(p), [service.documentUrl(p)]);
  await service.approvePost(approver, p.post_id);
  const sent = buffer.calls.find((c) => c[0] === "create")[1];
  assert.equal(sent.document.url, service.documentUrl(p));
  assert.equal(sent.document.thumbnailUrl, service.slideUrl(p, 1));
  assert.deepEqual(sent.media, []);
  const input = createBufferClient({ apiKey: "x" }).buildCreateInput({ channelId: "c", channel: "linkedin_company", text: "t", kind: "document", document: sent.document });
  assert.equal(input.assets[0].document.title, "Five details that make spice quotes comparable");

  // The renderer draws the new slide types and the PDF wraps them.
  const { renderSlide } = require("../src/social/slides");
  const pages = [];
  for (let i = 0; i < doc.slides.length; i++) pages.push(await renderSlide(doc.slides, i));
  const pdf = buildPdf(pages, { title: doc.topic });
  assert.equal(pdf.slice(0, 5).toString(), "%PDF-");
  assert.match(pdf.slice(-6).toString(), /%%EOF/);
  // Documents are LinkedIn only.
  assert.ok(rules.lintPost({ ...p, channel: "instagram" }).some((l) => l.code === "document_channel"));
});

test("tone checks: bold Unicode, hype, exclamation marks", () => {
  const lint = (body) => rules.lintPost({ channel: "linkedin_company", kind: "text", body });
  const codes = lint(liBody("spice").replace("before you commit.", "before you commit. Unlock savings now!")).map((l) => `${l.level}:${l.code}`);
  for (const c of ["warn:hype", "error:exclamation"]) assert.ok(codes.includes(c), c);
  // Bold Unicode is fine on a short heading line, not in a long line or on figures.
  assert.ok(!codes.includes("warn:unicode_bold"), "a short bold heading line is allowed");
  const longBold = liBody("spice").replace("Compare landed cost", "𝗖𝗼𝗺𝗽𝗮𝗿𝗲 𝗹𝗮𝗻𝗱𝗲𝗱 𝗰𝗼𝘀𝘁");
  assert.ok(lint(longBold).some((l) => l.code === "unicode_bold"), "bold in a long line warns");
  assert.ok(lint(liBody("spice").replace("market is", "market is 𝟭𝟮%")).some((l) => l.code === "unicode_bold"), "bold figures warn");
  const boldOn = (t) => lint(`${t}\n\n${liBody("spice")}`).some((l) => l.code === "unicode_bold");
  assert.ok(!boldOn("𝗪𝗵𝗮𝘁 𝗯𝘂𝘆𝗲𝗿𝘀 𝘀𝗵𝗼𝘂𝗹𝗱 𝗰𝗵𝗲𝗰𝗸"), "short bold heading is fine");
  assert.ok(boldOn("𝗙𝗿𝗼𝗺 𝟯𝟬 𝗗𝗲𝗰𝗲𝗺𝗯𝗲𝗿"), "bold date");
  assert.ok(boldOn("𝗗𝗲𝗮𝗱𝗹𝗶𝗻𝗲 𝗶𝗻 𝗗𝗲𝗰𝗲𝗺𝗯𝗲𝗿"), "bold month name");
  assert.ok(boldOn("See 𝗲𝗲𝗰𝘁𝗿𝗮𝗱𝗲.𝗰𝗼𝗺"), "bold link");
  assert.ok(boldOn("Tags #𝗦𝗼𝘂𝗿𝗰𝗶𝗻𝗴"), "bold hashtag");
  // Only the brand's emojis.
  assert.ok(!lint(liBody("spice").replace("before you commit.", "before you commit. 📈 ⚠️ ✓")).some((l) => l.code === "emoji"));
  assert.ok(lint(liBody("spice").replace("before you commit.", "before you commit. 🚀")).some((l) => l.code === "emoji"));
  // More hype words; "leading to" is ordinary English.
  assert.ok(lint(liBody("spice").replace("before you commit.", "A world-class, one-stop shop.")).some((l) => l.code === "hype"));
  assert.ok(!lint(liBody("spice").replace("before you commit.", "Delays are leading to higher costs.")).some((l) => l.code === "hype"));
});

test("EEC Marketing Brain checks (Dec 2026): out of scope, banned calls to action, sign-offs, lengths", () => {
  const lint = (body, channel = "linkedin_company") => rules.lintPost({ channel, kind: "text", body, scores: goodScores });
  const errs = (l) => l.filter((x) => x.level === "error").map((x) => x.code);
  const end = "\n\nEEC | Your India Sourcing Office\n\n#Procurement #SupplyChain #Sourcing";
  // How to check it is done, point 1: seafood, "DM us" and the retired sign-off are blocked.
  assert.ok(errs(lint(`Buying seafood from India?${end}`)).includes("scope"));
  assert.ok(errs(lint(`Want the list? DM us.${end}`)).includes("banned_phrase"));
  assert.ok(errs(lint("Plain post.\n\nEEC | Your Global Sourcing Partner\n\n#Procurement #SupplyChain #Sourcing")).includes("retired_sign_off"));
  assert.ok(errs(lint("Plain post.\n\nEEC | Your Asia Sourcing Partner\n\n#Procurement #SupplyChain #Sourcing")).includes("retired_sign_off"));
  // Point 2: a LinkedIn draft with a website link and the new sign-off passes without warnings.
  const ok = lint("Read the guide at https://www.eectrade.com/guides\n\nEEC | Trusted Trade Intelligence. Your Sourcing Partner in Asia.\n\n#Procurement #SupplyChain #Sourcing");
  assert.deepEqual(ok, [], JSON.stringify(ok));
  // The other out-of-scope products and banned phrases.
  for (const w of ["shrimp", "prawns", "fish", "glucose syrup", "canola", "home decor", "footwear", "personal care", "handicrafts"])
    assert.ok(errs(lint(`About ${w} sourcing.${end}`)).includes("scope"), w);
  for (const w of ["Message us RICE.", "Inbox us.", "Book a call today.", "Free consultation.", "Chat on WhatsApp.", "Call +65 8678 4216.", "We are commission-free.", "No commission.", "We are exclusively fee-based.", "Elan Exports can help."])
    assert.ok(errs(lint(`${w}${end}`)).includes("banned_phrase"), w);
  assert.ok(!errs(lint(`Elan Exports Consultancy can help.${end}`)).includes("banned_phrase"));
  assert.ok(!errs(lint(`Prices rose 12% in the DMCC zone.${end}`)).includes("banned_phrase"), "DMCC is not DM");
  // A DM keyword on a slide is caught too.
  const withSlide = rules.lintPost({ channel: "instagram", kind: "image", body: "Short hook.\n\n#A #B #C", slides: [{ type: "mistake", title: "t", keyword: "RICE", items: ["DM RICE for the list"] }], alt: ["a"] });
  assert.ok(errs(withSlide).includes("banned_phrase"));
  // New length targets (warnings only).
  assert.ok(lint(`${"Word ".repeat(270)}${end}`).some((l) => l.code === "long" && l.level === "warn"), "LinkedIn over 1300");
  assert.ok(lint(`${"Word ".repeat(125)}\n\n#A`, "facebook").some((l) => l.code === "long"), "Facebook over 600");
});

test("competitors, enquiries, engagers and the run log", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  await assert.rejects(studioData.saveCompetitor(viewer, "companies", { name: "QIMA" }), /Only approver or editor/);
  await studioData.saveCompetitor(editor, "companies", { name: "QIMA", linkedin_url: "https://www.linkedin.com/company/qima" });
  await studioData.saveCompetitor(editor, "people", { name: "A. Sourcing Head", company: "Example Ltd" });
  const post = await studioData.saveCompetitor(editor, "posts", { author: "QIMA", author_type: "company", format: "Document", body: "Eight audit findings..." });
  let all = await studioData.listCompetitors();
  assert.equal(all.companies.length, 1);
  assert.equal(all.people.length, 1);

  // A posted EEC post with keyword SHRIMP, and an engager list pasted from the notifications.
  await service.submitBatch(weekBatch());
  const [mon] = await store.list("social_posts", { where: { channel: "linkedin_company" }, order: ["slot_at", "asc"] });
  await store.update("social_posts", { post_id: mon.post_id }, { status: "posted", body: `${mon.body}\nMessage the EEC page with SHRIMP.` });
  const enq = await studioData.saveEnquiry(editor, { channel: "linkedin", keyword: "shrimp", company: "Example Foods LLC", country: "UAE", audience: "buyer" });
  assert.equal(enq.post_id, mon.post_id, "keyword links the enquiry to its post");
  const people = await studioData.addEngagers(editor, { post_id: mon.post_id, text: "Asha Rao - Procurement Manager at Example Foods\nRavi K | Export Manager, Spice Mills\n" });
  assert.equal(people.length, 2);
  assert.equal(people[1].headline, "Export Manager, Spice Mills");

  // The notes job: the engine notes the competitor post and sorts the people.
  const run = await rpc("start_run");
  const notes = run.jobs.find((j) => j.job === "notes");
  assert.ok(notes && notes.competitor_posts === 1 && notes.engagers === 2, JSON.stringify(run));
  const q = await rpc("get_notes_queue");
  assert.equal(q.competitor_posts[0].id, post.id);
  await rpc("save_competitor_note", { id: post.id, why_it_works: "One concrete finding per page, ends with a checklist." });
  await rpc("classify_engagers", { items: [{ id: people[0].id, type: "buyer", role: "Procurement Manager", company: "Example Foods", follow_up: true }, { id: people[1].id, type: "supplier" }] });
  await rpc("finish_job", { job: "notes", summary: "1 note, 2 people sorted", sources: [{ title: "QIMA post", url: "https://www.linkedin.com/posts/x", used_for: "competitor note" }, { url: "not a url" }] });
  assert.ok(!(await rpc("start_run")).jobs.some((j) => j.job === "notes"));

  const activity = await studioData.listActivity();
  assert.equal(activity[0].job, "notes");
  assert.equal(activity[0].sources.length, 1, "only real links are kept");

  const extra = await studioData.insightsExtra(await store.list("social_posts"));
  assert.equal(extra.per_post[mon.post_id].enquiries, 1);
  assert.equal(extra.per_post[mon.post_id].buyer, 1);
  assert.equal(extra.by_format.mistake_card.enquiries, 1);
  all = await studioData.listCompetitors();
  assert.ok(all.posts[0].why_it_works);
  const ctx = await rpc("get_context", { view: "plan" });
  assert.equal(ctx.competitor_posts.length, 1);
  assert.ok(ctx.formats.checks_carousel);
});

test("database update not run yet: reads stay working and writes say what to run", async () => {
  const { isMissingSchema, MESSAGE } = require("../src/social/dbCheck");
  const { errorHandler } = require("../src/middleware/errorHandler");
  const data = require("../src/social/studioData");
  const store = createMemoryStore();
  setStore(store);
  // Simulate Supabase without the new tables.
  const missing = new Set(["social_competitor_people", "social_competitor_posts", "social_enquiries", "social_engagers"]);
  const real = store.list.bind(store);
  store.list = async (table, opts) => {
    if (missing.has(table)) {
      const e = new Error(`Could not find the table 'public.${table}' in the schema cache`);
      e.code = "PGRST205";
      throw e;
    }
    return real(table, opts);
  };
  await store.insert("social_competitors", { name: "QIMA", active: true });
  const c = await data.listCompetitors();
  assert.equal(c.companies.length, 1);
  assert.deepEqual(c.people, []);
  assert.equal(c.db_update_needed, true);
  const extra = await data.insightsExtra([{ post_id: "P1", status: "posted", format: "checklist", metrics: { impressions: 100 } }]);
  assert.equal(extra.db_update_needed, true);
  assert.equal(extra.by_format.checklist.posts, 1);
  assert.deepEqual(await data.listEnquiries(), []);

  const err = new Error('relation "social_engagers" does not exist');
  err.code = "42P01";
  assert.ok(isMissingSchema(err));
  assert.ok(!isMissingSchema(new Error("Buffer is down")));
  let status, body;
  const res = { status: (s) => ((status = s), res), json: (b) => ((body = b), res) };
  errorHandler(err, { method: "POST", originalUrl: "/api/studio/engagers" }, res, () => {});
  assert.equal(status, 503);
  assert.equal(body.detail, MESSAGE);
});

const rpcRaw = async (name, args = {}) => (await handleRpc({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name, arguments: args } })).result;

test("learning: the writer decides social rules itself; business rules wait for the team", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const learning = require("../src/social/learning");
  // Social candidate -> writer decides with a reason.
  const soc = await rpc("save_rule", { rule_type: "hook", rule_text: "Open with the most specific number.", status: "candidate" });
  assert.equal(soc.domain, "social");
  // Business rule asked for as 'active' without a team comment -> saved as a candidate for the team.
  const biz = await rpc("save_rule", { rule_type: "claims", rule_text: "Never mention years of experience.", status: "active" });
  assert.equal(biz.domain, "business");
  assert.equal(biz.status, "candidate");
  // ...but standing when a team member asked for it in a comment.
  await store.insert("social_comments", { comment_id: "c1", author_email: editor.email, author_name: "Harsh", body: "Always say Singapore-headquartered.", created_at: "2026-11-06T04:00:00Z" });
  const asked = await rpc("save_rule", { rule_type: "brand", rule_text: "Always say Singapore-headquartered.", status: "active", requested_in_comment_id: "c1" });
  assert.equal(asked.status, "active");
  assert.equal((await store.get("social_preferences", asked.id)).decided_by, editor.email);

  const q = await rpc("get_learning_queue");
  assert.deepEqual(q.rules.map((r) => r.id), [soc.id], "only social items reach the writer");
  assert.equal(q.pending_for_business_team, 1);

  const run = await rpc("start_run");
  assert.ok(run.jobs.some((j) => j.job === "learning" && j.social_to_decide === 1));

  const d = await rpc("decide_learning", {
    items: [
      { kind: "rule", id: soc.id, decision: "confirm", reason: "Our two best LinkedIn posts opened with a number." },
      { kind: "rule", id: biz.id, decision: "confirm", reason: "Writer tries to decide a business rule." },
    ],
  });
  assert.equal(d.results[0].ok, true);
  assert.equal(d.results[1].ok, false);
  assert.match(d.results[1].message, /business team/);
  const r1 = await store.get("social_preferences", soc.id);
  assert.equal(r1.status, "active");
  assert.equal(r1.decided_by, "writer");
  assert.match(r1.decision_note, /best LinkedIn posts/);
  assert.equal((await store.get("social_preferences", biz.id)).status, "candidate");

  // update_rule cannot sidestep the team, except to retire a merged duplicate.
  const blocked = await rpcRaw("update_rule", { id: biz.id, status: "active" });
  assert.match(blocked.content[0].text, /business team/);
  const merged = await rpc("update_rule", { id: biz.id, status: "retired", merged_into: asked.id });
  assert.equal(merged.ok, true);

  // The team can undo the writer's decision.
  await learning.decide("rule", soc.id, "discard", "We prefer question hooks.", editor.email);
  const r2 = await store.get("social_preferences", soc.id);
  assert.equal(r2.status, "retired");
  assert.equal(r2.decided_by, editor.email);

  // The team's list stays short: at most 10 business learnings wait at once.
  for (let i = 0; i < 10; i++) await store.insert("social_preferences", { rule_type: "tone", rule_text: `tone ${i}`, status: "candidate", domain: "business", updated_at: "2026-11-06T04:00:00Z" });
  const full = await rpcRaw("save_rule", { rule_type: "tone", rule_text: "One more tone rule.", status: "candidate" });
  assert.match(full.content[0].text, /already wait for the team/);
});

test("learning: undecided social learnings are set aside after a week; the team can undo it", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const learning = require("../src/social/learning");
  const [old] = await store.insert("social_preferences", { rule_type: "length", rule_text: "Shorter captions.", status: "candidate", domain: "social", updated_at: "2026-10-27T00:00:00Z" });
  const [recent] = await store.insert("social_preferences", { rule_type: "length", rule_text: "Even shorter captions.", status: "candidate", domain: "social", updated_at: "2026-11-05T00:00:00Z" });
  const [biz] = await store.insert("social_preferences", { rule_type: "claims", rule_text: "No years of experience.", status: "candidate", domain: "business", updated_at: "2026-10-01T00:00:00Z" });
  const n = await learning.expireSocial(new Date("2026-11-06T05:00:00Z"));
  assert.equal(n, 1);
  assert.equal((await store.get("social_preferences", old.id)).status, "retired");
  assert.match((await store.get("social_preferences", old.id)).decision_note, /Not decided within 7 days/);
  assert.equal((await store.get("social_preferences", recent.id)).status, "candidate");
  assert.equal((await store.get("social_preferences", biz.id)).status, "candidate", "business items are never set aside automatically");
});

test("competitor watch: the writer updates details, adds posts and files learnings to approve or discard", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const learning = require("../src/social/learning");
  await store.insert("social_competitors", { name: "QIMA", url: "https://www.qima.com", focus: "Audits", notes: "Team note", active: true });
  await store.insert("social_competitors", { name: "Vega Sourcing", active: true, checked_at: "2026-11-05T05:00:00Z" });
  await store.insert("social_competitor_people", { name: "A. Person", role: "Head of sourcing", active: true });

  const run = await rpc("start_run");
  const job = run.jobs.find((j) => j.job === "competitors");
  assert.ok(job, "competitors job is due");
  assert.deepEqual(job.competitors.sort(), ["A. Person", "QIMA"], "Vega was checked yesterday");
  assert.ok(run.jobs.some((j) => j.job === "learning"), "learning runs after the watch");

  const queue = await rpc("get_competitor_queue");
  const person = queue.competitors.find((c) => c.kind === "person");

  const saved = await rpc("save_competitor_findings", {
    competitor: "QIMA",
    kind: "company",
    profile: { focus: "Supplier audits and lab testing, monthly webinars", url: "not a url", linkedin_url: "https://www.linkedin.com/company/qima" },
    summary: "Monthly webinars on food testing; a new India lab announced.",
    posts: [
      { url: "https://www.qima.com/blog/india-lab", posted_on: "2026-11-02", format: "article", hook: "Our new lab in India", summary: "Announces a lab.", why_it_works: "Concrete news with a photo; short." },
      { url: "https://www.qima.com/blog/india-lab", summary: "Duplicate link" },
      { url: "", summary: "No link" },
    ],
    learnings: [
      { text: "Short webinar recaps as document posts get shared by buyers.", domain: "social", channel: "linkedin_company", rule_type: "format", evidence: [{ title: "Webinar recap", url: "https://www.qima.com/blog/recap" }] },
      { text: "They lead with lab testing; EEC could explain how it works with labs.", domain: "business", rule_type: "service", evidence: [{ title: "India lab", url: "https://www.qima.com/blog/india-lab" }] },
      { text: "No evidence here.", domain: "social", evidence: [] },
    ],
  });
  assert.equal(saved.posts_added, 1);
  assert.deepEqual(saved.updated_fields.sort(), ["focus", "linkedin_url"], "bad link ignored");
  assert.equal(saved.learnings_added.length, 2);
  assert.ok(saved.skipped.some((x) => /already saved/.test(x.reason)));
  assert.ok(saved.skipped.some((x) => /evidence/.test(x.reason)));
  const q = await store.get("social_competitors", "QIMA");
  assert.equal(q.notes, "Team note", "the team's notes are never overwritten");
  assert.ok(q.checked_at);
  const post = (await store.list("social_competitor_posts", {}))[0];
  assert.equal(post.source, "engine");
  assert.ok(post.why_it_works);

  // A person is checked too (records the check even with nothing new).
  await rpc("save_competitor_findings", { competitor: person.name, kind: "person", id: String(person.id), profile: { role: "VP Sourcing" }, summary: "Spoke at a trade fair." });
  assert.equal((await store.get("social_competitor_people", person.id)).role, "VP Sourcing");

  // Same learning again is not filed twice.
  const again = await rpc("save_competitor_findings", { competitor: "QIMA", kind: "company", summary: "x", learnings: [{ text: "Short webinar recaps as document posts get shared by buyers.", domain: "social", evidence: [{ url: "https://x.org" }] }] });
  assert.equal((again.learnings_added || []).length, 0);

  // The writer decides the social one; the business one waits for the team.
  const lq = await rpc("get_learning_queue");
  assert.equal(lq.competitor.length, 1);
  const [soc, biz] = saved.learnings_added;
  const d = await rpc("decide_learning", { items: [{ kind: "competitor", id: soc.id, decision: "confirm", reason: "Seen in two competitor posts and fits our document format." }] });
  assert.equal(d.results[0].ok, true);
  assert.equal((await store.get("social_competitor_learnings", soc.id)).status, "approved");
  await learning.decide("competitor", biz.id, "discard", "Not a service we offer.", approver.email);
  assert.equal((await store.get("social_competitor_learnings", biz.id)).status, "discarded");

  // Approved learnings reach the weekly plan; the Studio lists them all.
  const ctx = await rpc("get_context", { view: "plan" });
  assert.equal(ctx.competitor_learnings.length, 1);
  const list = await studioData.listCompetitors();
  assert.equal(list.learnings.length, 2);

  // finish_job closes the watch for today; nothing new is due.
  await rpc("finish_job", { job: "competitors", summary: "Checked QIMA and A. Person" });
  const later = await rpc("start_run");
  assert.ok(!later.jobs.some((j) => j.job === "competitors"));
});

test("outreach: the writer drafts LinkedIn comments on buyers' posts; the team posts them and marks the result", async () => {
  setNow("2026-11-06T05:00:00Z"); // Friday 10:30 IST, an outreach day
  await fresh();
  const outreach = require("../src/social/outreach");
  const at = (iso) => (BigInt(Date.parse(iso)) << 22n).toString();
  const post = (slug, iso) => `https://www.linkedin.com/posts/${slug}-activity-${at(iso)}-abcd`;
  await store.insert("social_competitors", { name: "QIMA", linkedin_url: "https://www.linkedin.com/company/qima", active: true });

  // The post time is read from the link itself.
  assert.equal(outreach.postTime(post("x", "2026-11-05T16:47:47Z")), "2026-11-05T16:47:47.000Z");

  // Targets: competitors and duplicates are refused.
  const t = await rpc("save_outreach_targets", {
    targets: [
      { name: "Veetee Group", linkedin_url: "https://uk.linkedin.com/company/veetee-foods-ltd?trk=x", market: "UK", category: "basmati rice", reason: "UK rice brand, posts weekly" },
      { name: "Veetee again", linkedin_url: "https://www.linkedin.com/company/veetee-foods-ltd/", market: "UK", reason: "dup" },
      { name: "QIMA", linkedin_url: "https://www.linkedin.com/company/qima", market: "EU", reason: "competitor" },
      { name: "Hotel Group", linkedin_url: "https://www.linkedin.com/company/hotel-group", market: "Middle East", category: "towels", reason: "Hotel chain" },
    ],
  });
  assert.equal(t.added.length, 2, JSON.stringify(t));
  assert.ok(t.skipped.some((x) => /already on the list/.test(x.reason)));
  assert.ok(t.skipped.some((x) => /Competitors tab/.test(x.reason)));

  const run = await rpc("start_run");
  const job = run.jobs.find((j) => j.job === "outreach");
  assert.ok(job && job.comments_to_find === 10, JSON.stringify(run.jobs));
  const q = await rpc("get_outreach_queue");
  assert.equal(q.targets_to_read.length, 2);
  assert.ok(q.never_comment_on.includes("QIMA"));
  const veetee = q.targets_to_read.find((x) => x.name === "Veetee Group");
  const hotel = q.targets_to_read.find((x) => x.name === "Hotel Group");

  const good = "Good to see the harvest update. For UK private-label buyers, asking for the moisture and broken-grain figures on the new crop sample early saves a lot of back and forth later.";
  const r = await rpc("submit_outreach_comments", {
    checked_targets: [{ id: veetee.id, latest_post_url: post("veetee", "2026-11-05T16:47:47Z") }, { id: hotel.id }],
    comments: [
      { target_id: veetee.id, post_url: post("veetee-foods-ltd_harvest", "2026-11-05T16:47:47Z") + "?utm=1", post_excerpt: "Harvest update.", why_picked: "UK rice brand", angle: "tip", comment: good, reactions: 103, comments: 5 },
      { target_id: veetee.id, post_url: post("veetee-foods-ltd_other", "2026-11-04T10:00:00Z"), post_excerpt: "x", why_picked: "x", angle: "tip", comment: good + " Second." },
      { target_id: hotel.id, post_url: post("hotel_old", "2026-10-01T10:00:00Z"), post_excerpt: "x", why_picked: "x", angle: "question", comment: "How are you finding towel GSM consistency across reorders from your current mills this year?" },
      { target_id: hotel.id, post_url: post("hotel_new", "2026-11-04T10:00:00Z"), post_excerpt: "x", why_picked: "x", angle: "tip", comment: "Great post! DM us for sourcing, we offer audits at www.eectrade.com — don't miss it." },
      { author: "QIMA", post_url: post("qima_post", "2026-11-04T10:00:00Z"), post_excerpt: "x", why_picked: "x", angle: "question", comment: "Which inspection stage do your clients ask for most often when they move a textile order to India?" },
      { target_id: hotel.id, post_url: post("hotel_fact", "2026-11-05T10:00:00Z"), post_excerpt: "x", why_picked: "x", angle: "fact", comment: "India extended its raw cotton import duty exemption to 31 December 2026, which may ease yarn costs for towel mills this season." },
    ],
  });
  assert.equal(r.saved, 1, JSON.stringify(r.refused));
  const reasons = r.refused.map((x) => x.problems.join(" | "));
  assert.ok(reasons.some((x) => /one comment per target per run/.test(x)));
  assert.ok(reasons.some((x) => /older than 10 days/.test(x)));
  assert.ok(reasons.some((x) => /selling/.test(x) && /links/.test(x) && /dash/.test(x) && /Contraction/.test(x)));
  assert.ok(reasons.some((x) => /competitors/.test(x)));
  assert.ok(reasons.some((x) => /source link/.test(x)));
  const saved = (await store.list("social_outreach_comments", {}))[0];
  assert.ok(!saved.post_url.includes("?"), "tracking stripped from the link");
  assert.equal(saved.post_posted_at, "2026-11-05T16:47:47.000Z");
  assert.ok((await store.get("social_outreach_targets", hotel.id)).checked_at, "a page read with nothing to comment on is recorded");
  assert.equal(((await rpc("get_outreach_queue")).targets_to_read || []).length, 0, "both pages rest for two days");

  // The Studio: ask for another version; the writer rewrites it at its next run (any day).
  const me = { email: approver.email, role: "approver" };
  await outreach.act(me, saved.id, "rewrite", { request: "Make it a question" });
  const due = await rpc("start_run");
  assert.equal(due.jobs.find((j) => j.job === "outreach").rewrites, 1);
  const rq = await rpc("get_outreach_queue");
  assert.equal(rq.rewrites[0].request, "Make it a question");
  const rv = await rpc("revise_outreach_comments", { items: [{ id: saved.id, angle: "question", comment: "Congratulations on the harvest. Are UK shoppers moving towards smaller packs this year, or is the 5 kg bag still the main seller for you?" }] });
  assert.equal(rv.results[0].ok, true);
  const after = await store.get("social_outreach_comments", saved.id);
  assert.equal(after.status, "ready");
  assert.equal(after.previous.length, 1);

  // Mark posted (with a last edit), then the result.
  await outreach.act(me, saved.id, "posted", { comment: after.comment + " Thank you for sharing." });
  const posted = await store.get("social_outreach_comments", saved.id);
  assert.equal(posted.status, "posted");
  assert.equal(posted.edited, true);
  assert.ok((await store.get("social_outreach_targets", veetee.id)).last_commented_at);
  await outreach.act(me, saved.id, "outcome", { outcome: "reply", note: "Their brand manager replied" });
  const st = await outreach.stats(service.now());
  assert.equal(st.replies, 1);
  assert.equal(st.by_angle.question.replies, 1);
  await assert.rejects(() => outreach.act({ email: "v@x.com", role: "viewer" }, saved.id, "skip", {}), /approver or editor/);

  // The team adds a target by hand.
  await outreach.addTarget(me, { name: "Spice Importer", linkedin_url: "https://www.linkedin.com/company/spice-importer", market: "EU" });
  await assert.rejects(() => outreach.addTarget(me, { name: "Bad", linkedin_url: "https://example.com" }), /LinkedIn/);

  // Finished for today: no new search until Monday.
  await rpc("finish_job", { job: "outreach", mode: "find", summary: "1 comment" });
  assert.ok(!(await rpc("start_run")).jobs.some((j) => j.job === "outreach"));
  setNow("2026-11-07T05:00:00Z"); // Saturday
  assert.ok(!(await rpc("start_run")).jobs.some((j) => j.job === "outreach"));

  // A ready comment nobody posted is set aside after 4 days.
  await store.insert("social_outreach_comments", { post_url: post("old", "2026-11-06T01:00:00Z"), target_name: "X", comment: good, status: "ready", created_at: "2026-11-06T05:00:00Z", batch_date: "2026-11-06" });
  setNow("2026-11-10T06:00:00Z");
  assert.equal(await outreach.expire(service.now()), 1);
  const list = await outreach.list(service.now());
  assert.equal(list.targets.length, 3);
  assert.equal(list.stats.expired, 1);
});

test("human posts: layouts, generated photos kept on the server, picture added by a change request, team feedback, reset", async () => {
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const photos = require("../src/social/photos");
  const { renderSlide } = require("../src/social/slides");
  // A small real PNG stands in for the generated photo.
  const { Resvg } = require("@resvg/resvg-js");
  const png = new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#6a9a3a"/></svg>').render().asPng();
  const realFetch = global.fetch;
  let downloads = 0;
  global.fetch = async (url) => {
    downloads += 1;
    if (String(url).includes("broken")) return { ok: false, status: 404, headers: { get: () => null } };
    return { ok: true, status: 200, headers: { get: () => String(png.length) }, arrayBuffer: async () => png.buffer.slice(png.byteOffset, png.byteOffset + png.length) };
  };
  try {
    const cover = { type: "photo_cover", kicker: "Buying cardamom?", title: "The cheaper quote\nis often the expensive one.", photo: "https://cdn.example.com/cardamom.png" };
    const post = {
      channel: "instagram", date: "2026-11-10", kind: "carousel", format: "checks_carousel", audience: "buyer",
      pillar: "Food and ingredients", topic: "Cardamom checks", body: igBody,
      slides: [cover, slides[1], slides[2], slides[3]], alt: ["a", "b", "c", "d"], scores: goodScores,
    };

    // Layout rules.
    const lint = (p) => rules.lintPost(p).filter((l) => l.level === "error").map((l) => l.code);
    assert.deepEqual(lint(post), []);
    assert.ok(lint({ ...post, slides: [{ ...cover, photo: undefined }, ...post.slides.slice(1)] }).includes("photo_missing"));
    assert.ok(lint({ ...post, slides: post.slides.slice(0, 3) }).includes("format_layout"), "a carousel ends with a saver");
    assert.ok(lint({ ...post, slides: [cover, { ...slides[1], ask: undefined }, slides[2], slides[3]] }).includes("ask_missing"));
    assert.ok(lint({ ...post, slides: [cover, { ...slides[1], title: "This headline is far too long for anyone to read in three quick seconds" }, slides[2], slides[3]] }).includes("too_many_words"));
    assert.ok(lint({ ...post, format: "mistake_card" }).includes("format_layout"), "a card is one image");
    const old = await service.checkPosts({ week_start: "2026-11-06", kind: "rolling", posts: [{ ...post, format: "checklist" }] });
    assert.ok(old.posts[0].errors.some((e) => e.code === "format"), "retired formats are refused");

    // The photo is downloaded once and kept; the slide then points at the stored copy.
    const res = await service.submitBatch({ week_start: "2026-11-06", kind: "rolling", posts: [post] });
    assert.equal(res.ok, true, JSON.stringify(res));
    const saved = await store.get("social_posts", res.posts[0].post_id);
    assert.match(saved.slides[0].photo, /^photo:[0-9a-f]{20}$/);
    const kept = await store.get("social_photos", saved.slides[0].photo.slice(6));
    assert.ok(kept && kept.data.length > 100 && kept.width === 400);
    assert.equal(downloads, 1);
    const bad = await service.submitBatch({ week_start: "2026-11-06", kind: "rolling", posts: [{ ...post, date: "2026-11-12", topic: "Other", slides: [{ ...cover, photo: "https://cdn.example.com/broken.png" }, ...post.slides.slice(1)] }] });
    assert.equal(bad.ok, false);
    assert.match(bad.message, /Slide 1: Could not download the photo/);

    // The slides render with the stored photo and the audience pill.
    const jpg = await renderSlide(saved.slides, 0, { audience: "buyer" });
    assert.ok(jpg.length > 20000 && jpg[0] === 0xff && jpg[1] === 0xd8);
    for (let i = 1; i < saved.slides.length; i++) assert.ok((await renderSlide(saved.slides, i)).length > 10000);

    // A LinkedIn card; the team asks for a picture. The writer adds one in its revision.
    const li = await service.submitBatch({ week_start: "2026-11-06", kind: "rolling", posts: [{ ...weekBatch().posts[0], audience: "buyer" }] });
    const card = await store.get("social_posts", li.posts[0].post_id);
    await service.requestChange(approver, card.post_id, { note: "Add a picture of the spice, people like pictures", visuals: true });
    const ctx = await rpc("get_context", { view: "plan" });
    assert.ok(ctx.team_feedback.some((f) => /people like pictures/.test(f.feedback) && f.kind === "change request"), "every change request is feedback for new posts");
    assert.ok((await rpc("get_context", { view: "revise" })).team_feedback.length >= 1);
    const withPhoto = [{ ...card.slides[0], photo: "https://cdn.example.com/spice.png" }];
    const rev = await rpc("submit_revision", { post_id: card.post_id, from_version: card.version, body: card.body, slides: withPhoto, note: "Added a photo of the spice, as asked" });
    assert.equal(rev.ok, true, JSON.stringify(rev));
    const after = await store.get("social_posts", card.post_id);
    assert.match(after.slides[0].photo, /^photo:/);
    assert.equal(after.change_request.state, "done");
    assert.ok((await renderSlide(after.slides, 0, { audience: "buyer" })).length > 20000);

    // The owner's reset: every unpublished post goes, published ones stay.
    await store.update("social_posts", { post_id: saved.post_id }, { status: "posted" });
    const refused = await rpcRaw("clear_old_posts", { confirm: "yes", reason: "x" });
    assert.ok(refused.isError && /REMOVE ALL UNPUBLISHED POSTS/.test(refused.content[0].text));
    const cleared = await rpc("clear_old_posts", { confirm: "REMOVE ALL UNPUBLISHED POSTS", reason: "New post format from 11 Nov" });
    assert.equal(cleared.removed, 1);
    assert.equal((await store.get("social_posts", saved.post_id)).status, "posted");
    assert.equal((await store.get("social_posts", card.post_id)).status, "dropped");
  } finally {
    global.fetch = realFetch;
  }
});

test("preview_post shows the slides as images and says when text had to shrink", async () => {
  const short = await rpcRaw("preview_post", {
    audience: "buyer",
    slides: [{ type: "quotes", kicker: "Buying cashews?", title: "You chose the cheaper quote.", rows: [{ label: "Broken nuts allowed (%)" }, { label: "Harvest year" }], close: "Ask both. Then compare.", keyword: "CASHEW" }],
  });
  assert.equal(short.content[0].type, "text");
  const info = JSON.parse(short.content[0].text);
  assert.equal(info.ok, true);
  assert.equal(info.slides[0].text_scale, 1);
  assert.equal(short.content[1].type, "image");
  assert.equal(short.content[1].mimeType, "image/jpeg");
  const jpg = Buffer.from(short.content[1].data, "base64");
  assert.equal(jpg[0], 0xff);

  const long = "Fabric fibre content and weight in grams per square metre, with an allowed range checked on bulk";
  const crowded = await rpcRaw("preview_post", {
    slides: [{ type: "ready", kicker: "Selling T-shirts to Europe?", title: "You sent your price.\nThe buyer never replied.\nThey needed the details\nbefore they could order.", accent: "Send these with every price.", intro: "Have these ready, every time:", items: [long, long, long, long, long] }],
  });
  const crowdedInfo = JSON.parse(crowded.content[0].text);
  assert.ok(crowdedInfo.slides[0].text_scale < 1, "crowded card shrinks to fit");
  if (crowdedInfo.slides[0].text_scale < 0.9) assert.match(crowdedInfo.slides[0].fix, /shorten/);

  const none = await rpc("preview_post", { post_id: "P-none" });
  assert.equal(none.ok, false);
});

test("slides: brand themes rotate per channel, no DM button, buyers-only readers (Dec 2026)", async () => {
  const v2 = require("../src/social/slidesV2");
  const { SEGMENTS, PILLARS } = require("../src/social/formats");
  // Only the six brand colours, never the old navy or gold.
  const allowed = new Set(Object.values(v2.BRAND).map((c) => c.toLowerCase()));
  for (const t of Object.values(v2.THEMES))
    for (const [k, v] of Object.entries(t)) if (/^#/.test(String(v))) assert.ok(allowed.has(String(v).toLowerCase()), `${t.name}: ${k} ${v}`);
  assert.equal(v2.THEME_KEYS.length, 4);
  for (const k of v2.THEME_KEYS) assert.notEqual(v2.nextTheme(k), k);
  // The planning view's readers are buyers only; the five pillars are offered.
  assert.ok(!("small_store" in SEGMENTS) && !("manufacturer" in SEGMENTS));
  assert.ok(Object.values(SEGMENTS).every((s) => s.audience === "buyer"));
  assert.equal(PILLARS.length, 5);
  assert.ok(!seed.config.find((c) => c[0] === "services")[1].some((s) => /pre-shipment/i.test(s)));
  assert.ok(!seed.config.find((c) => c[0] === "content_scope")[1].some((s) => /seafood/i.test(s)));

  // Two posts in a row on a channel get different themes; a keyword sent by the writer is dropped.
  setNow("2026-11-06T05:00:00Z");
  await fresh();
  const card = (day, topic) => ({
    channel: "linkedin_company", date: day, kind: "image", format: "mistake_card", segment: "importer_distributor", audience: "buyer", pillar: "Commercial Decision-Making", topic,
    body: `Plain opening line about ${topic}.\n\nEEC | Your India Sourcing Office\n\n#Procurement #SupplyChain #Sourcing`,
    slides: [{ type: "mistake", kicker: "Buying rice?", title: "You picked the cheaper quote.", got: ["Lower grade"], items: ["The grade in writing"], keyword: "RICE" }],
    alt: ["a"], scores: goodScores,
  });
  const res = await service.submitBatch({ week_start: "2026-11-09", kind: "fast_lane", posts: [card("2026-11-09", "Rice grade one"), card("2026-11-11", "Rice grade two")] });
  assert.equal(res.ok, true, JSON.stringify(res));
  const [a, b] = await Promise.all(res.posts.map((p) => store.get("social_posts", p.post_id)));
  assert.ok(v2.themeOf(a.slides) && v2.themeOf(b.slides));
  assert.notEqual(v2.themeOf(a.slides), v2.themeOf(b.slides));
  assert.equal(a.slides[0].keyword, undefined, "keyword field is dropped");
  // New posts can no longer be written for suppliers.
  let refused = false;
  try {
    const r = await service.submitBatch({ week_start: "2026-11-09", kind: "fast_lane", posts: [{ ...card("2026-11-13", "Rice grade three"), audience: "supplier" }] });
    refused = r.ok === false;
  } catch (e) {
    refused = /audience/.test(e.message);
  }
  assert.ok(refused, "a supplier post is refused");
});
