// Apex Horizon: Overdrive — Dedicated Game Backend Server
// Provides REST APIs for global leaderboards, cloud profiles, telemetry, and health monitoring
// Built using native Node.js (zero external dependencies required)

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = Number(process.env.PORT) || 5001;
const DATA_DIR = path.join(__dirname, "data");

// In-Memory Leaderboard store seeded with competitive festival records
const LEADERBOARD_STORE = {
  "festival-circuit": [
    { rank: 1, playerName: "Marcus Vance", carName: "Solaris Spectre RS", time: 78.42, date: "2026-11-20" },
    { rank: 2, playerName: "Victor Stone", carName: "Apex Vortex GT", time: 79.15, date: "2026-11-22" },
    { rank: 3, playerName: "Elena Rostova", carName: "Neo Cyber X-1", time: 80.04, date: "2026-11-25" },
    { rank: 4, playerName: "Kaito Tanaka", carName: "Shadow Drift TS-R", time: 81.65, date: "2026-11-26" },
  ],
  "neon-city-street": [
    { rank: 1, playerName: "Kaito Tanaka", carName: "Shadow Drift TS-R", time: 94.22, date: "2026-11-24" },
    { rank: 2, playerName: "Elena Rostova", carName: "Neo Cyber X-1", time: 95.80, date: "2026-11-25" },
    { rank: 3, playerName: "Victor Stone", carName: "Apex Vortex GT", time: 96.11, date: "2026-11-27" },
  ],
  "coastal-highway-sprint": [
    { rank: 1, playerName: "Victor Stone", carName: "Apex Vortex GT", time: 108.35, date: "2026-11-21" },
    { rank: 2, playerName: "Marcus Vance", carName: "Solaris Spectre RS", time: 110.12, date: "2026-11-23" },
  ],
  "industrial-drift-yard": [
    { rank: 1, playerName: "Kaito Tanaka", carName: "Shadow Drift TS-R", score: 84500, date: "2026-11-26" },
    { rank: 2, playerName: "Jax Sterling", carName: "Dominator 69 RT", score: 72100, date: "2026-11-27" },
  ],
};

// In-Memory Player Profile store
let PLAYER_PROFILE_STORE = {
  playerLevel: 1,
  credits: 35000,
  unlockedCarIds: ["apex-vortex-gt", "solaris-spectre"],
  lastSynced: new Date().toISOString(),
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(data));
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.socket.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;

  // Handle CORS Pre-flight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    return res.end();
  }

  // 1. Health check
  if (pathname === "/api/health") {
    return sendJson(res, 200, {
      status: "online",
      game: "APEX HORIZON: OVERDRIVE",
      version: "1.0.0",
      timestamp: Date.now(),
      uptime: process.uptime(),
    });
  }

  // 2. Leaderboard API
  if (pathname.startsWith("/api/leaderboard")) {
    if (req.method === "GET") {
      const eventId = parsedUrl.searchParams.get("eventId");
      if (eventId && LEADERBOARD_STORE[eventId]) {
        return sendJson(res, 200, { eventId, records: LEADERBOARD_STORE[eventId] });
      }
      return sendJson(res, 200, { leaderboards: LEADERBOARD_STORE });
    }

    if (req.method === "POST") {
      try {
        const payload = await parseJsonBody(req);
        const { eventId, playerName, carName, time, score } = payload;

        if (!eventId || !playerName) {
          return sendJson(res, 400, { error: "Missing required fields: eventId, playerName" });
        }

        if (!LEADERBOARD_STORE[eventId]) {
          LEADERBOARD_STORE[eventId] = [];
        }

        const newEntry = {
          playerName,
          carName: carName || "Custom Ride",
          time: time || null,
          score: score || null,
          date: new Date().toISOString().split("T")[0],
        };

        LEADERBOARD_STORE[eventId].push(newEntry);

        // Sort: if time exists, sort ascending (faster is better); if score, sort descending
        if (time !== undefined && time !== null) {
          LEADERBOARD_STORE[eventId].sort((a, b) => a.time - b.time);
        } else if (score !== undefined) {
          LEADERBOARD_STORE[eventId].sort((a, b) => b.score - a.score);
        }

        // Reassign ranks
        LEADERBOARD_STORE[eventId].forEach((entry, idx) => {
          entry.rank = idx + 1;
        });

        // Top 10 only
        LEADERBOARD_STORE[eventId] = LEADERBOARD_STORE[eventId].slice(0, 10);

        return sendJson(res, 201, {
          success: true,
          message: "Score submitted successfully",
          rankings: LEADERBOARD_STORE[eventId],
        });
      } catch (e) {
        return sendJson(res, 400, { error: "Invalid JSON body" });
      }
    }
  }

  // 3. Cloud Profile Sync API
  if (pathname === "/api/profile") {
    if (req.method === "GET") {
      return sendJson(res, 200, PLAYER_PROFILE_STORE);
    }
    if (req.method === "POST") {
      try {
        const payload = await parseJsonBody(req);
        PLAYER_PROFILE_STORE = {
          ...PLAYER_PROFILE_STORE,
          ...payload,
          lastSynced: new Date().toISOString(),
        };
        return sendJson(res, 200, { success: true, profile: PLAYER_PROFILE_STORE });
      } catch (e) {
        return sendJson(res, 400, { error: "Invalid JSON body" });
      }
    }
  }

  // Fallback 404
  return sendJson(res, 404, { error: "Route not found", path: pathname });
});

let currentPort = DEFAULT_PORT;

function startServer(portToTry) {
  server.listen(portToTry, () => {
    console.log(`\n======================================================`);
    console.log(`  APEX HORIZON: OVERDRIVE — BACKEND SERVER`);
    console.log(`  Running at: http://localhost:${portToTry}`);
    console.log(`  Health Check: http://localhost:${portToTry}/api/health`);
    console.log(`  Leaderboards: http://localhost:${portToTry}/api/leaderboard`);
    console.log(`======================================================\n`);
  });
}

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.warn(`Port ${currentPort} is busy. Trying port ${currentPort + 1}...`);
    currentPort += 1;
    startServer(currentPort);
  } else {
    console.error("Server error:", err);
  }
});

startServer(currentPort);
