const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const packageNames = ["contracts", "platform", "ui"];
const requested = process.argv[2];
const expected = process.argv[3];
const manifests = packageNames.map((name) => JSON.parse(fs.readFileSync(path.join(rootDir, "packages", name, "package.json"), "utf8")));
const versions = new Set(manifests.map((manifest) => manifest.version));

if (versions.size !== 1) {
  throw new Error(`Foundation packages must use lockstep versions: ${[...versions].join(", ")}`);
}

const actual = manifests[0].version;
if (requested && requested.replace(/^v/, "") !== actual) {
  throw new Error(`Release version ${requested} does not match package version ${actual}`);
}
if (expected && expected.replace(/^v/, "") !== actual) {
  throw new Error(`Expected version ${expected} does not match package version ${actual}`);
}

console.log(`[version] ${packageNames.length} packages agree on ${actual}`);
