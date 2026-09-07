import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    // Date-key helpers in @yansha-os/platform are timezone-sensitive; a fixed
    // UTC clock keeps their tests deterministic on any machine.
    env: { TZ: "UTC" },
    // Historical tests under archive/ are not live pipeline content (see
    // archive/README.md) and reference packages that no longer exist.
    exclude: [...configDefaults.exclude, "archive/**", "docs/archive/**"],
  },
});