const path = require("node:path");
const { execFileSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const packageNames = ["contracts", "platform", "ui"];

function run(script, args = []) {
  execFileSync(process.execPath, [path.join(__dirname, script), ...args], {
    cwd: rootDir,
    stdio: "inherit",
  });
}

const requestedVersion = process.argv[2] || process.env.RELEASE_VERSION;
console.log("[release] building compiled package artifacts");
run("build.js");
console.log("[release] checking lockstep package versions");
run("check-version.js", requestedVersion ? [requestedVersion] : []);
console.log("[release] packing exact release tarballs");
run("package.js", ["pack"]);
console.log("[release] validating exact release tarballs");
run("package.js", ["validate"]);
console.log("[release] smoke-testing exact release tarballs");
run("consumer-smoke.js");
console.log(`[release] ${packageNames.length} packages are ready; no publication was performed`);
