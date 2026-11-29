#!/usr/bin/env node
"use strict";

// Writes user-stats.json with the total user count from MongoDB.
//
//   MONGODB_URI=... node scripts/update-user-stats.js
//   (or, locally)  cd server && npm i && cd .. && node --env-file=server/.env scripts/update-user-stats.js
//
// Counts the same way the API's /api/stats does: documents in `visitors`.
// Only aggregate numbers are written; no visitor ids or other data.
// If the database is unreachable the existing file is left untouched and the
// script exits 0, so a DB outage never blocks a site deploy (use --strict to
// fail instead).

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const outPath = path.join(root, "user-stats.json");
const strict = process.argv.includes("--strict");

function loadMongo() {
  // The driver lives in server/node_modules (see server/package.json).
  try {
    return require(path.join(root, "server", "node_modules", "mongodb"));
  } catch {
    return require("mongodb");
  }
}

function fail(message) {
  console.error(`[user-stats] ${message}`);
  if (strict) {
    process.exit(1);
  }
  console.error("[user-stats] keeping the existing user-stats.json");
  process.exit(0);
}

(async () => {
  const uri = (process.env.MONGODB_URI || "").trim();
  const dbName = process.env.MONGODB_DB || "beu_syllabus";
  if (!uri) {
    return fail("MONGODB_URI is not set.");
  }

  let client;
  try {
    const { MongoClient } = loadMongo();
    client = new MongoClient(uri, {
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      appName: "beu-user-stats-script",
    });
    await client.connect();
    const db = client.db(dbName);

    const [totalUsers, downloads] = await Promise.all([
      db.collection("visitors").estimatedDocumentCount(),
      db.collection("counters").findOne({ _id: "downloads" }),
    ]);

    const payload = {
      totalUsers,
      totalDownloads: downloads && downloads.value ? downloads.value : 0,
      updatedAt: new Date().toISOString(),
    };

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
    console.log(`[user-stats] wrote ${path.relative(root, outPath)}`, payload);
  } catch (err) {
    return fail(`could not read the database: ${err.message}`);
  } finally {
    if (client) {
      await client.close().catch(() => {});
    }
  }
})();
