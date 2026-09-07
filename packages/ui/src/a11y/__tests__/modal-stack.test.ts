import { describe, it, expect, afterEach } from "vitest";
import {
  createModalId,
  isBodyScrollLocked,
  isTopmostModal,
  lockBodyScroll,
  registerModal,
  topmostModalId,
} from "../modal-stack";

function attachPanel(): HTMLElement {
  const el = document.createElement("div");
  document.body.appendChild(el);
  return el;
}

function detachedPanel(): HTMLElement {
  return document.createElement("div");
}

// Detaches every panel so entries left in the module registry stop claiming
// the top slot between tests. Scroll locks are released inside each test.
afterEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

describe("createModalId", () => {
  it("issues a fresh id per call", () => {
    const a = createModalId();
    const b = createModalId();
    expect(b).toBe(a + 1);
  });
});

describe("topmostModalId", () => {
  it("returns null when no attached dialog is registered", () => {
    const deregister = registerModal({ id: createModalId(), panel: detachedPanel });
    expect(topmostModalId()).toBe(null);
    deregister();
  });

  it("arbitrates by document position, not registration order", () => {
    const first = attachPanel();
    const second = attachPanel();
    const idFirst = createModalId();
    const idSecond = createModalId();
    // Register the later dialog first on purpose: registration order is not
    // something the trap may rely on.
    registerModal({ id: idSecond, panel: () => second });
    registerModal({ id: idFirst, panel: () => first });
    expect(topmostModalId()).toBe(idSecond);
    expect(isTopmostModal(idSecond)).toBe(true);
    expect(isTopmostModal(idFirst)).toBe(false);
  });

  it("ignores detached panels", () => {
    const attached = attachPanel();
    const idAttached = createModalId();
    registerModal({ id: createModalId(), panel: detachedPanel });
    registerModal({ id: idAttached, panel: () => attached });
    expect(topmostModalId()).toBe(idAttached);
  });

  it("removes entries by identity and tolerates repeated release", () => {
    const a = attachPanel();
    const b = attachPanel();
    const idA = createModalId();
    const idB = createModalId();
    const deregisterA = registerModal({ id: idA, panel: () => a });
    const deregisterB = registerModal({ id: idB, panel: () => b });

    // Releasing A twice must not evict B.
    deregisterA();
    deregisterA();
    expect(topmostModalId()).toBe(idB);

    deregisterB();
    expect(topmostModalId()).toBe(null);
  });
});

describe("lockBodyScroll", () => {
  it("counts locks and restores the pre-lock overflow after the final unlock", () => {
    document.body.style.overflow = "auto";
    const unlock1 = lockBodyScroll();
    const unlock2 = lockBodyScroll();

    expect(isBodyScrollLocked()).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");

    unlock1();
    expect(isBodyScrollLocked()).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");

    unlock2();
    expect(isBodyScrollLocked()).toBe(false);
    expect(document.body.style.overflow).toBe("auto");
  });

  it("is idempotent when released more than once", () => {
    const unlock = lockBodyScroll();
    unlock();
    unlock();
    expect(isBodyScrollLocked()).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });
});