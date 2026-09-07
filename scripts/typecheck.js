// Runs `tsc --noEmit` in every workspace package.
//
// Deliberately invokes each package's own typescript binary through Node
// instead of `pnpm -r exec` / `pnpm run`: recursive pnpm execution behaves
// differently across platforms and PATH configurations (on Windows, a root
// script that re-spawns `pnpm` can fail to find it), while this works
// identically everywhere and needs nothing but Node plus the already-installed
// typescript devDependency.
const fs = require("fs");
const { execSync } = require("child_process");
const path = require("path");

const packagesDir = path.join(path.resolve(__dirname, ".."), "packages");
const packages = fs
  .readdirSync(packagesDir, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isDirectory() &&
      fs.existsSync(path.join(packagesDir, entry.name, "package.json"))
  )
  .map((entry) => entry.name)
  .sort();

let failed = false;

for (const pkg of packages) {
  const cwd = path.join(packagesDir, pkg);
  const tsc = path.join(cwd, "node_modules", "typescript", "bin", "tsc");
  process.stdout.write(`\n[typecheck] ${pkg}\n`);
  try {
    execSync(`node ${JSON.stringify(tsc)} --noEmit`, { cwd, stdio: "inherit" });
  } catch {
    failed = true;
  }
}

if (failed) process.exit(1);