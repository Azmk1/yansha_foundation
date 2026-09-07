const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const expectedVersion = process.argv[2] || process.env.RELEASE_VERSION || process.env.GITHUB_REF_NAME;
if (!expectedVersion) {
  throw new Error("Release preflight requires a version argument or RELEASE_VERSION/GITHUB_REF_NAME");
}

const versionScript = path.join(__dirname, "check-version.js");
execFileSync(process.execPath, [versionScript, expectedVersion], { cwd: rootDir, stdio: "inherit" });
console.log(`[preflight] release ${expectedVersion} matches all Foundation packages`);
