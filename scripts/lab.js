// Runs lab tooling through Node instead of `pnpm -r exec` / shell re-spawns of
// pnpm, which behave differently across platforms and PATH configurations
// (see scripts/typecheck.js for the same rationale).
//
//   node scripts/lab.js typecheck | build | dev
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawn } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const labDir = path.join(rootDir, "labs", "ui");
const mode = process.argv[2];
const binaries = {
  typecheck: ["typescript", "bin", "tsc"],
  build: ["vite", "bin", "vite.js"],
  dev: ["vite", "bin", "vite.js"],
};

if (!binaries[mode]) {
  throw new Error(`Unknown lab command: ${mode}. Expected typecheck | build | dev`);
}

const binary = path.join(labDir, "node_modules", ...binaries[mode]);
if (!fs.existsSync(binary)) throw new Error(`Missing lab tool: ${binary} (run pnpm install)`);

if (mode === "dev") {
  // Dev server runs indefinitely; inherit stdio and forward signals.
  const child = spawn(process.execPath, [binary], { cwd: labDir, stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 0));
} else {
  const args = mode === "typecheck" ? ["--project", path.join(labDir, "tsconfig.json")] : ["build"];
  execFileSync(process.execPath, [binary, ...args], { cwd: labDir, stdio: "inherit" });
}
