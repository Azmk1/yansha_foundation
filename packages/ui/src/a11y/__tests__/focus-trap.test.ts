import { describe, it, expect } from "vitest";
import {
  isDismissKey,
  tabbablesWithin,
  trapTabTarget,
  TRAP_CONTAINER,
} from "../focus-trap";

/** IDs of the tabbable controls found inside the given HTML, in document order. */
function tabbableIds(html: string): string[] {
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.appendChild(host);
  const ids = tabbablesWithin(host).map(
    (el) => el.getAttribute("data-id") ?? el.tagName
  );
  host.remove();
  return ids;
}

describe("tabbablesWithin", () => {
  it("collects natural tab stops in document order", () => {
    expect(
      tabbableIds(`
        <button data-id="btn">b</button>
        <input data-id="inp" />
        <select data-id="sel"><option>o</option></select>
        <textarea data-id="ta"></textarea>
        <a href="#" data-id="link">l</a>
      `)
    ).toEqual(["btn", "inp", "sel", "ta", "link"]);
  });

  it("excludes an anchor without an href", () => {
    expect(tabbableIds(`<a data-id="nolink">x</a>`)).toEqual([]);
  });

  it("includes a focusable element reached via a zero tabindex", () => {
    expect(tabbableIds(`<div tabindex="0" data-id="div">x</div>`)).toEqual(["div"]);
  });

  it("excludes a negative tabindex", () => {
    expect(tabbableIds(`<button tabindex="-1" data-id="neg">x</button>`)).toEqual([]);
  });

  it("excludes a disabled control", () => {
    expect(tabbableIds(`<button disabled data-id="dis">x</button>`)).toEqual([]);
  });

  it("excludes a control inside a disabled fieldset", () => {
    expect(tabbableIds(`<fieldset disabled><button data-id="fb">x</button></fieldset>`)).toEqual([]);
  });

  it("excludes a hidden input", () => {
    expect(tabbableIds(`<input type="hidden" data-id="h" />`)).toEqual([]);
  });

  it("excludes content inside an inert subtree", () => {
    expect(tabbableIds(`<div inert><button data-id="in">x</button></div>`)).toEqual([]);
  });

  it("excludes content inside an aria-hidden subtree", () => {
    expect(tabbableIds(`<div aria-hidden="true"><button data-id="ah">x</button></div>`)).toEqual([]);
  });

  it("excludes content inside a hidden element", () => {
    expect(tabbableIds(`<div hidden><button data-id="hid">x</button></div>`)).toEqual([]);
  });

  it("excludes display:none, visibility:hidden, and hidden ancestors", () => {
    expect(tabbableIds(`<button data-id="dn" style="display:none">x</button>`)).toEqual([]);
    expect(tabbableIds(`<button data-id="vh" style="visibility:hidden">x</button>`)).toEqual([]);
    expect(tabbableIds(`<div style="display:none"><button data-id="anc">x</button></div>`)).toEqual([]);
  });

  it("keeps contenteditable content as a tab stop", () => {
    expect(tabbableIds(`<div contenteditable="true" data-id="ce">x</div>`)).toEqual(["ce"]);
  });

  it("excludes contenteditable=false", () => {
    expect(tabbableIds(`<div contenteditable="false" data-id="cef">x</div>`)).toEqual([]);
  });

  it("keeps only the summary of a collapsed details", () => {
    expect(
      tabbableIds(`
        <details>
          <summary data-id="sum">open</summary>
          <button data-id="inside">inside</button>
        </details>
      `)
    ).toEqual(["sum"]);
  });

  it("exposes the content of an open details", () => {
    expect(
      tabbableIds(`
        <details open>
          <summary data-id="sum2">open</summary>
          <button data-id="inside2">inside</button>
        </details>
      `)
    ).toEqual(["sum2", "inside2"]);
  });
});

describe("trapTabTarget", () => {
  it("enters at the first element after open (focus on container)", () => {
    expect(trapTabTarget(-1, 3, false)).toBe(0);
    expect(trapTabTarget(-1, 3, true)).toBe(2);
  });

  it("wraps forward from the last element", () => {
    expect(trapTabTarget(2, 3, false)).toBe(0);
  });

  it("wraps backward from the first element", () => {
    expect(trapTabTarget(0, 3, true)).toBe(2);
  });

  it("keeps focus in the container when there is nowhere to go", () => {
    expect(trapTabTarget(0, 0, false)).toBe(TRAP_CONTAINER);
    expect(trapTabTarget(0, 0, true)).toBe(TRAP_CONTAINER);
  });

  it("stays on the single element in a one-element trap", () => {
    expect(trapTabTarget(0, 1, false)).toBe(0);
    expect(trapTabTarget(0, 1, true)).toBe(0);
  });
});

describe("isDismissKey", () => {
  it("recognises Escape and its legacy alias", () => {
    expect(isDismissKey("Escape")).toBe(true);
    expect(isDismissKey("Esc")).toBe(true);
    expect(isDismissKey("Enter")).toBe(false);
  });
});