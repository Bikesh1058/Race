// Launch both Backend and Frontend concurrently using native Node.js child_process
import { spawn } from "node:child_process";

console.log("🏎️ Starting Apex Horizon: Overdrive (Backend + Frontend)...");

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

// 1. Start Backend API Server
const backend = spawn("node", ["backend/server.mjs"], {
  stdio: "inherit",
  shell: true,
});

// 2. Start Frontend Vite Server
const frontend = spawn(npmCmd, ["--prefix", "frontend", "run", "dev"], {
  stdio: "inherit",
  shell: true,
});

const cleanup = () => {
  console.log("\n🛑 Stopping all servers...");
  backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
process.on("exit", cleanup);
