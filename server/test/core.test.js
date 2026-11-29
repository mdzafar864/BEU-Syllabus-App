"use strict";

// Run with: npm test   (Node's built-in test runner, no extra packages and no
// database needed: the handler is exercised against a tiny in-memory fake).

const test = require("node:test");
const assert = require("node:assert/strict");

const { parseTrackBody, parseUserBody, cleanData } = require("../src/validate");
const { createHandler, createLimiter } = require("../src/app");
const { loadConfig } = require("../src/config");
const {
  toMinorUnits,
  fromMinorUnits,
  hmacHex,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} = require("../src/payments");

const VISITOR = "visitor-1234567890";

// ---------------------------------------------------------------- validate
test("parseTrackBody accepts a normal batch and keeps the leave flag", () => {
  const body = JSON.stringify({
    visitorId: VISITOR,
    sessionId: "session-1234567890",
    leave: true,
    meta: { displayMode: "standalone", lang: "en-IN", screen: "360x800" },
    events: [{ type: "click", name: "donate-btn", ts: Date.now(), data: {} }],
  });
  const parsed = parseTrackBody(body);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.leave, true);
  assert.equal(parsed.events.length, 1);
  assert.equal(parsed.meta.displayMode, "standalone");
});

test("parseTrackBody treats an empty events array as a heartbeat", () => {
  const parsed = parseTrackBody({ visitorId: VISITOR, events: [] });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.events.length, 0);
  assert.equal(parsed.leave, false);
});

test("parseTrackBody rejects bad ids, bad JSON and non-objects", () => {
  assert.equal(parseTrackBody({ visitorId: "x" }).error, "invalid_visitor_id");
  assert.equal(parseTrackBody("{nope").error, "invalid_json");
  assert.equal(parseTrackBody([]).error, "invalid_body");
});

test("cleanData drops operator-like and dotted keys", () => {
  const out = cleanData({
    ok: "yes",
    $set: "bad",
    "a.b": "bad",
    __proto__: "bad",
    n: 5,
    nested: { x: 1 },
  });
  assert.deepEqual(out, { ok: "yes", n: 5 });
});

test("parseUserBody validates the id", () => {
  assert.equal(parseUserBody({ userId: VISITOR }).ok, true);
  assert.equal(parseUserBody({ userId: "a b" }).error, "invalid_user_id");
  assert.equal(parseUserBody("nope").error, "invalid_json");
});

// ---------------------------------------------------------------- limiter
test("createLimiter blocks after max hits and resets after the window", () => {
  const check = createLimiter({ windowMs: 1000, max: 2 });
  assert.equal(check("ip", 0), 0);
  assert.equal(check("ip", 1), 0);
  assert.ok(check("ip", 2) > 0);
  assert.equal(check("ip", 1500), 0);
});

// ---------------------------------------------------------------- payments
test("rupees convert to paise with integers only", () => {
  assert.equal(toMinorUnits(50), 5000);
  assert.equal(fromMinorUnits(5000), 50);
  assert.throws(() => toMinorUnits(1.5));
  assert.throws(() => toMinorUnits(10, "USD"));
});

test("checkout signature: valid passes, tampered or malformed fails", () => {
  const secret = "test_secret";
  const sig = hmacHex(secret, "order_abc123|pay_abc123");
  const args = { orderId: "order_abc123", paymentId: "pay_abc123" };
  assert.equal(verifyCheckoutSignature({ ...args, signature: sig }, secret), true);
  assert.equal(
    verifyCheckoutSignature({ ...args, paymentId: "pay_other1", signature: sig }, secret),
    false,
  );
  assert.equal(verifyCheckoutSignature({ ...args, signature: "short" }, secret), false);
  assert.equal(verifyCheckoutSignature({ ...args, signature: sig }, ""), false);
});

test("webhook signature is checked against the raw body", () => {
  const raw = '{"event":"payment.captured"}';
  const sig = hmacHex("whsec", raw);
  assert.equal(verifyWebhookSignature(raw, sig, "whsec"), true);
  assert.equal(verifyWebhookSignature(raw + " ", sig, "whsec"), false);
  assert.equal(verifyWebhookSignature(raw, sig, ""), false);
});

// ---------------------------------------------------------------- handler
function fakeDb() {
  const visitors = new Map();
  const counters = new Map();
  const events = [];
  const users = new Map();

  const apply = (map, filter, update, { upsert }) => {
    let doc = map.get(filter._id);
    let upsertedCount = 0;
    if (!doc) {
      if (!upsert) {
        return { matchedCount: 0, upsertedCount: 0 };
      }
      doc = { _id: filter._id, ...(update.$setOnInsert || {}) };
      map.set(filter._id, doc);
      upsertedCount = 1;
    }
    Object.assign(doc, update.$set || {});
    for (const [k, v] of Object.entries(update.$inc || {})) {
      doc[k] = (doc[k] || 0) + v;
    }
    return { matchedCount: 1, upsertedCount };
  };

  const collections = {
    visitors: {
      updateOne: async (f, u, o) => apply(visitors, f, u, o),
      estimatedDocumentCount: async () => visitors.size,
      countDocuments: async (q) =>
        [...visitors.values()].filter(
          (v) =>
            v.lastSeen >= q.lastSeen.$gte && (q.online.$ne === false ? v.online !== false : true),
        ).length,
      createIndex: async () => "ok",
    },
    counters: {
      updateOne: async (f, u, o) => apply(counters, f, u, o),
      findOne: async (f) => counters.get(f._id) || null,
    },
    events: {
      insertMany: async (docs) => events.push(...docs),
      createIndex: async () => "ok",
    },
    users: { updateOne: async (f, u, o) => apply(users, f, u, o) },
  };
  return { collection: (name) => collections[name], _visitors: visitors, _events: events };
}

function call(handler, { method = "POST", url, body, origin } = {}) {
  return new Promise((resolve, reject) => {
    const req = {
      method,
      url,
      headers: { ...(origin ? { origin } : {}), "user-agent": "node-test" },
      body: body === undefined ? undefined : JSON.stringify(body),
      socket: { remoteAddress: "127.0.0.1" },
    };
    const res = {
      headersSent: false,
      writeHead(status, headers) {
        this.status = status;
        this.headers = headers;
      },
      end(payload) {
        resolve({ status: this.status, headers: this.headers, body: payload ? JSON.parse(payload) : null });
      },
    };
    Promise.resolve(handler(req, res)).catch(reject);
  });
}

function makeHandler(db) {
  const config = loadConfig({ MONGODB_URI: "x", NODE_ENV: "production" });
  return createHandler({ config, getDb: async () => db });
}

test("a leave beacon with no events marks the visitor offline right away", async () => {
  const db = fakeDb();
  const handler = makeHandler(db);
  const origin = "https://mdzafar864.github.io";

  // heartbeat: counted as active
  let r = await call(handler, { url: "/api/track", origin, body: { visitorId: VISITOR, events: [] } });
  assert.equal(r.status, 204);
  r = await call(handler, { method: "GET", url: "/api/stats", origin });
  assert.equal(r.body.activeUsers, 1);

  // leave marker with an empty batch: no longer active
  r = await call(handler, { url: "/api/track", origin, body: { visitorId: VISITOR, leave: true, events: [] } });
  assert.equal(r.status, 204);
  r = await call(handler, { method: "GET", url: "/api/stats", origin });
  assert.equal(r.body.activeUsers, 0);
  assert.equal(r.body.totalUsers, 1);
});

test("downloads are counted from syllabus_download actions", async () => {
  const db = fakeDb();
  const handler = makeHandler(db);
  await call(handler, {
    url: "/api/track",
    body: {
      visitorId: VISITOR,
      events: [{ type: "action", name: "syllabus_download", ts: Date.now(), data: {} }],
    },
  });
  const r = await call(handler, { method: "GET", url: "/api/stats" });
  assert.equal(r.body.totalDownloads, 1);
});

test("/api/users answers 201 for a new id and 200 for a repeat", async () => {
  const handler = makeHandler(fakeDb());
  let r = await call(handler, { url: "/api/users", body: { userId: VISITOR } });
  assert.equal(r.status, 201);
  r = await call(handler, { url: "/api/users", body: { userId: VISITOR } });
  assert.equal(r.status, 200);
});

test("origins that are not allowed get 403", async () => {
  const handler = makeHandler(fakeDb());
  const r = await call(handler, {
    method: "GET",
    url: "/api/stats",
    origin: "https://evil.example",
  });
  assert.equal(r.status, 403);
});
