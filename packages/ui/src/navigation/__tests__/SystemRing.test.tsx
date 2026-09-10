import { describe, expect, it } from "vitest";
// React 19's act() requires explicit opt-in outside react-dom/test-utils.
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
import { act } from "react";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SystemRing } from "../SystemRing.js";

// jsdom does not implement matchMedia; the ring consults it only to decide
// whether pointer summoning should register (it must not on coarse pointers).
if (typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

const ITEMS = [
  { id: "home", label: "Home" },
  { id: "library", label: "Library", children: [{ id: "browse", label: "Browse" }] },
];

function mount(open?: boolean) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => {
    root.render(createElement(SystemRing, { items: ITEMS, open }));
  });
  return { host, root };
}

describe("SystemRing controlled opening", () => {
  it("renders nothing while closed by default", () => {
    const { host, root } = mount();
    expect(host.querySelector(".system-ring")).toBeNull();
    act(() => root.unmount());
    host.remove();
  });

  it("opens programmatically via the controlled open prop", () => {
    const { host, root } = mount(true);
    const ring = host.querySelector(".system-ring");
    expect(ring).not.toBeNull();
    expect(ring?.getAttribute("role")).toBe("menu");
    expect(host.querySelectorAll("[role='menuitem']").length).toBe(2);
    act(() => root.unmount());
    host.remove();
  });

  it("clears the ring when the controlled prop returns to false", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => {
      root.render(createElement(SystemRing, { items: ITEMS, open: true }));
    });
    expect(host.querySelector(".system-ring")).not.toBeNull();
    act(() => {
      root.render(createElement(SystemRing, { items: ITEMS, open: false }));
    });
    expect(host.querySelector(".system-ring")).toBeNull();
    act(() => root.unmount());
    host.remove();
  });
});
