const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { artifactsDir, packageNames, packageInfo, tarballPath, validate } = require("./package.js");

const rootDir = path.resolve(__dirname, "..");

function run(command, args, cwd) {
  execFileSync(command, args, {
    cwd,
    stdio: "inherit",
  });
}

function countReactInstallations(consumer) {
  const locations = new Set();
  const direct = path.join(consumer, "node_modules", "react");
  if (fs.existsSync(direct)) locations.add(fs.realpathSync(direct));
  const foundationDir = path.join(consumer, "node_modules", "@yansha-os");
  if (fs.existsSync(foundationDir)) {
    for (const packageName of fs.readdirSync(foundationDir)) {
      const nested = path.join(foundationDir, packageName, "node_modules", "react");
      if (fs.existsSync(nested)) locations.add(fs.realpathSync(nested));
    }
  }
  return locations;
}

function smoke() {
  const tarballs = packageNames.map(tarballPath);
  validate(tarballs);
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "yansha-foundation-consumer-"));
  try {
    const consumer = path.join(tempDir, "consumer");
    fs.mkdirSync(consumer);
    const dependencies = {
      react: "19.2.8",
      "react-dom": "19.2.8",
      typescript: "5.9.3",
      "@types/react": "19.2.18",
      "@types/react-dom": "19.2.7",
    };
    for (const name of packageNames) {
      const manifest = packageInfo(name).manifest;
      dependencies[manifest.name] = `file:${tarballPath(name).replaceAll("\\", "/")}`;
    }

    fs.writeFileSync(path.join(consumer, "package.json"), JSON.stringify({
      name: "yansha-foundation-consumer-smoke",
      private: true,
      type: "module",
      dependencies,
    }, null, 2));
    fs.writeFileSync(path.join(consumer, "tsconfig.json"), JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
      },
      include: ["consumer.tsx"],
    }, null, 2));
    fs.writeFileSync(path.join(consumer, "consumer.tsx"), `
import React from "react";
import type { YanshaOSManifest } from "@yansha-os/contracts";
import { keyToDate, mulberry32, safeJsonParse } from "@yansha-os/platform";
import { SystemButton, SystemRing } from "@yansha-os/ui";

const manifest: YanshaOSManifest = {
  id: "core",
  name: "Consumer",
  version: "0.1.0",
  description: "packed artifact smoke test",
  defaultRoute: "/",
};
const parsed = safeJsonParse<{ ok: boolean }>("{\\"ok\\":true}", { ok: false });
const random = mulberry32(0)();
const date = keyToDate("2026-09-07");
export const element = React.createElement(SystemButton, {
  "aria-label": manifest.name,
  children: parsed.ok ? String(random) : date.toISOString(),
});
export const ringElement = React.createElement(SystemRing, {
  items: [
    { id: "home", label: "Home" },
    { id: "library", label: "Library", children: [{ id: "browse", label: "Browse" }] },
  ],
  onSelect: () => {},
});
`);
    fs.writeFileSync(path.join(consumer, "runtime.mjs"), `
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { safeJsonParse } from "@yansha-os/platform";
import { SystemButton, SystemRing } from "@yansha-os/ui";
const cssEntry = await import.meta.resolve("@yansha-os/ui/styles");
if (!cssEntry.endsWith("/dist/styles/system.css")) throw new Error("CSS export did not resolve to the published stylesheet");
if (!safeJsonParse('{"ok":true}', {}).ok) throw new Error("platform runtime failed");
const html = renderToStaticMarkup(React.createElement(SystemButton, { children: "Packed" }));
if (!html.includes("system-btn") || !html.includes("Packed")) throw new Error("UI render failed");
// SystemRing is closed until summoned, so a static render must produce the
// boundary component with no menu chrome (no router, no runtime machinery).
const ringHtml = renderToStaticMarkup(React.createElement(SystemRing, { items: [{ id: "a", label: "A" }], onSelect: () => {} }));
if (ringHtml !== "") throw new Error("SystemRing unexpectedly rendered while closed");
`);
    fs.writeFileSync(path.join(consumer, "styles.css"), `@import "@yansha-os/ui/styles";\n:root { --color-accent: #ff00aa; }\n`);

    console.log("[smoke] installing exact package tarballs");
    if (process.platform === "win32") {
      const corepack = path.join(path.dirname(process.execPath), "node_modules", "corepack", "dist", "corepack.js");
      run(process.execPath, [corepack, "pnpm", "install", "--prefer-offline", "--ignore-scripts", "--no-frozen-lockfile"], consumer);
    } else {
      run("pnpm", ["install", "--prefer-offline", "--ignore-scripts", "--no-frozen-lockfile"], consumer);
    }
    console.log("[smoke] compiling consumer TypeScript/TSX");
    run(
      process.execPath,
      [path.join(consumer, "node_modules", "typescript", "bin", "tsc"), "--project", path.join(consumer, "tsconfig.json")],
      consumer
    );
    console.log("[smoke] rendering consumer-installed UI runtime");
    run(process.execPath, [path.join(consumer, "runtime.mjs")], consumer);

    const platformClient = fs.readFileSync(
      path.join(consumer, "node_modules", "@yansha-os", "platform", "dist", "clock", "useClock.js"),
      "utf8"
    );
    if (!platformClient.startsWith('"use client"')) throw new Error("platform client directive was not preserved");

    const css = fs.readFileSync(
      path.join(consumer, "node_modules", "@yansha-os", "ui", "dist", "styles", "system.css"),
      "utf8"
    );
    for (const required of ["--color-surface-base", "prefers-reduced-motion", "@keyframes system-fade", ".system-ring", "ring-materialize"]) {
      if (!css.includes(required)) throw new Error(`UI CSS is missing ${required}`);
    }
    if (css.includes("recharts-")) throw new Error("foreign Recharts CSS leaked into core CSS");
    if (!fs.readFileSync(path.join(consumer, "styles.css"), "utf8").includes('@yansha-os/ui/styles')) {
      throw new Error("documented CSS import was not exercised");
    }

    const reactInstallations = countReactInstallations(consumer);
    if (reactInstallations.size !== 1) {
      throw new Error(`expected one React installation, found ${reactInstallations.size}`);
    }
    console.log(`[smoke] exact tarballs passed; one React installation; CSS ${Buffer.byteLength(css)} bytes`);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

smoke();
