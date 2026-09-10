const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { gunzipSync } = require("node:zlib");

const rootDir = path.resolve(__dirname, "..");
const artifactsDir = path.join(rootDir, "release-artifacts");
const packageNames = ["contracts", "platform", "ui"];

function run(command, args, cwd) {
  return execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

function packageInfo(name) {
  const dir = path.join(rootDir, "packages", name);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  return { dir, manifest };
}

function tarballPath(name) {
  const { manifest } = packageInfo(name);
  return path.join(
    artifactsDir,
    `${manifest.name.slice(1).replaceAll("/", "-")}-${manifest.version}.tgz`
  );
}

function parseTar(buffer) {
  const entries = new Map();
  for (let offset = 0; offset + 512 <= buffer.length;) {
    const header = buffer.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;
    const name = header.subarray(0, 100).toString("utf8").replace(/\0.*$/, "");
    const sizeText = header.subarray(124, 136).toString("ascii").replace(/\0.*$/, "").trim();
    const size = sizeText ? Number.parseInt(sizeText, 8) : 0;
    if (!Number.isSafeInteger(size)) throw new Error(`Invalid tar size for ${name}`);
    const start = offset + 512;
    entries.set(name, buffer.subarray(start, start + size));
    offset = start + Math.ceil(size / 512) * 512;
  }
  return entries;
}

function readTar(tarball) {
  return parseTar(gunzipSync(fs.readFileSync(tarball)));
}

function pack() {
  fs.rmSync(artifactsDir, { recursive: true, force: true });
  fs.mkdirSync(artifactsDir, { recursive: true });
  const tarballs = [];

  for (const name of packageNames) {
    const { dir, manifest } = packageInfo(name);
    console.log(`[pack] ${manifest.name}@${manifest.version}`);
    const npmArgs = ["pack", "--pack-destination", artifactsDir, "--json"];
    const npmCli = path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
    const output = process.platform === "win32"
      ? run(process.execPath, [npmCli, ...npmArgs], dir)
      : run("npm", npmArgs, dir);
    const result = JSON.parse(output)[0];
    const tarball = path.resolve(artifactsDir, result.filename);
    if (!fs.existsSync(tarball)) throw new Error(`npm pack did not create ${tarball}`);
    tarballs.push(tarball);
  }
  return tarballs;
}

function exportTargets(exportsMap) {
  return Object.values(exportsMap || {}).flatMap((value) => {
    if (typeof value === "string") return [value];
    if (!value || typeof value !== "object") return [];
    return Object.values(value).filter((target) => typeof target === "string");
  });
}

function validate(inputTarballs) {
  const tarballs = inputTarballs || packageNames.map(tarballPath);
  for (const tarball of tarballs) {
    if (!fs.existsSync(tarball)) throw new Error(`Missing package artifact: ${tarball}`);
    const entries = readTar(tarball);
    const packageJson = "package/package.json";
    if (!entries.has(packageJson)) throw new Error(`${tarball}: package.json is missing`);

    const manifest = JSON.parse(entries.get(packageJson).toString("utf8"));
    if (manifest.type !== "module") throw new Error(`${manifest.name}: package must declare ESM format`);
    if (!manifest.exports || !manifest.files?.includes("dist")) {
      throw new Error(`${manifest.name}: explicit exports and dist-only files are required`);
    }
    if (manifest.name === "@yansha-os/platform" && manifest.peerDependencies?.react !== ">=19.2.0 <20") {
      throw new Error("@yansha-os/platform: React peer contract is missing or changed");
    }
    if (manifest.name === "@yansha-os/ui" && manifest.peerDependencies?.react !== ">=19.2.0 <20") {
      throw new Error("@yansha-os/ui: React peer contract is missing or changed");
    }
    const required = ["package/dist/index.js", "package/dist/index.d.ts"];
    if (manifest.name === "@yansha-os/ui") {
      required.push("package/dist/styles/system.css");
      // Promoted primitives must ship as artifacts, not just as exports.
      required.push(
        "package/dist/navigation/SystemRing.js",
        "package/dist/navigation/SystemRing.d.ts",
        "package/dist/navigation/system-ring.js",
        "package/dist/navigation/system-ring.d.ts"
      );
    }
    for (const entry of required) {
      if (!entries.has(entry)) throw new Error(`${manifest.name}: required file missing ${entry}`);
    }

    for (const entry of entries.keys()) {
      if (!entry.startsWith("package/")) throw new Error(`${manifest.name}: unsafe entry ${entry}`);
      if (/\.(?:ts|tsx)$/.test(entry) && !/\.d\.ts$/.test(entry)) {
        throw new Error(`${manifest.name}: raw TypeScript leaked into artifact: ${entry}`);
      }
      if (manifest.name === "@yansha-os/ui" && entry.endsWith("styles/system.css")) {
        const css = entries.get(entry).toString("utf8");
        if (!css.includes(".system-ring")) {
          throw new Error("@yansha-os/ui: System Ring styles missing from stylesheet");
        }
      }
      if (/\/(?:src|archive|docs|node_modules)\//.test(entry) || /(?:\.test|__tests__|tsconfig)/.test(entry)) {
        throw new Error(`${manifest.name}: unintended published file ${entry}`);
      }
    }

    for (const target of exportTargets(manifest.exports)) {
      const targetEntry = `package/${target.replace(/^\.\//, "")}`;
      if (!entries.has(targetEntry)) throw new Error(`${manifest.name}: export target missing ${target}`);
    }
    console.log(`[validate] ${path.basename(tarball)}: ${entries.size} intentional files`);
  }
  return tarballs;
}

if (require.main === module) {
  const mode = process.argv[2] || "pack";
  if (mode === "pack") pack();
  else if (mode === "validate") validate();
  else if (mode === "pack-and-validate") validate(pack());
  else throw new Error(`Unknown package command: ${mode}`);
}

module.exports = { artifactsDir, packageNames, packageInfo, pack, validate, readTar, tarballPath };
