const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const packageNames = ["contracts", "platform", "ui"];
const requested = process.argv[2];
const packages = requested ? [requested] : packageNames;

if (packages.some((name) => !packageNames.includes(name))) {
  throw new Error(`Unknown package. Expected one of: ${packageNames.join(", ")}`);
}

function run(command, args, cwd) {
  execFileSync(command, args, { cwd, stdio: "inherit" });
}

for (const name of packages) {
  const packageDir = path.join(rootDir, "packages", name);
  const distDir = path.join(packageDir, "dist");
  fs.rmSync(distDir, { recursive: true, force: true });

  console.log(`[build] ${name}: TypeScript`);
  run(process.execPath, [
    path.join(packageDir, "node_modules", "typescript", "bin", "tsc"),
    "--project",
    path.join(packageDir, "tsconfig.build.json"),
  ], packageDir);

  if (name === "ui") {
    const cssDir = path.join(distDir, "styles");
    fs.mkdirSync(cssDir, { recursive: true });
    console.log("[build] ui: Tailwind CSS");
    run(
      process.execPath,
      [
        path.join(rootDir, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs"),
        "-i",
        path.join(packageDir, "src", "styles", "system.css"),
        "-o",
        path.join(cssDir, "system.css"),
        "--minify",
      ],
      packageDir
    );
  }
}
