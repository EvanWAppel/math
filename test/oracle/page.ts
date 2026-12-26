import { JSDOM } from "jsdom";
import { FIGURES, type Viewport, type Widths, widthsFor } from "../helpers/widths";

/**
 * The boot contract shared by the legacy page and the TS page (PRD, "Page oracle"). Both run
 * as classic scripts in jsdom's own realm, and every stub goes in before parsing, because the
 * script runs while the document parses.
 */
export interface BootOptions {
  viewport?: Viewport;
  /** Per-figure width overrides on top of the viewport's table (boundary scenarios). */
  widths?: Partial<Widths>;
  /** `prefers-reduced-motion: reduce`. On by default, so nothing autoplays. Read once at boot. */
  reducedMotion?: boolean;
}

export interface Page {
  dom: JSDOM;
  window: JSDOM["window"];
  document: Document;
  /** Run `n` batches of queued animation frames, `ms` apart. Returns frames run. */
  frames(n: number, ms?: number): number;
  /** Run frames until none are queued. Throws past `limit` batches. */
  flushFrames(ms?: number, limit?: number): number;
  /** Report figures entering (`on`) or leaving the viewport to every IntersectionObserver. */
  intersect(ids: readonly string[], on: boolean): void;
  setHidden(on: boolean): void;
  /** Change figure widths and fire every ResizeObserver for all figures. */
  resize(widths: Widths): void;
  /** Uncaught errors from page scripts. A scenario fails if any appear. */
  errors: unknown[];
}

type Cb = (entries: { target: Element; isIntersecting?: boolean }[]) => void;

export function boot(html: string, opts: BootOptions = {}): Page {
  const state = {
    widths: { ...widthsFor(opts.viewport ?? "desktop"), ...opts.widths } as Record<string, number>,
    reduced: opts.reducedMotion ?? true,
    hidden: false,
    now: 1000,
  };
  const frames: { id: number; cb: (t: number) => void }[] = [];
  const intersectors: { cb: Cb; targets: Element[] }[] = [];
  const resizers: { cb: Cb; targets: Element[] }[] = [];
  const errors: unknown[] = [];
  let nextFrame = 1;

  const observer = (list: { cb: Cb; targets: Element[] }[]) =>
    class {
      rec: { cb: Cb; targets: Element[] };
      constructor(cb: Cb) {
        this.rec = { cb, targets: [] };
        list.push(this.rec);
      }
      observe(el: Element) {
        this.rec.targets.push(el);
      }
      unobserve(el: Element) {
        this.rec.targets = this.rec.targets.filter((t) => t !== el);
      }
      disconnect() {
        this.rec.targets = [];
      }
    };

  const dom = new JSDOM(html, {
    url: "http://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: false,
    beforeParse(window) {
      window.addEventListener("error", (e) => errors.push(e.error ?? e.message));
      const w = window as unknown as Record<string, unknown>;
      w.requestAnimationFrame = (cb: (t: number) => void) => {
        const id = nextFrame++;
        frames.push({ id, cb });
        return id;
      };
      w.cancelAnimationFrame = (id: number) => {
        const i = frames.findIndex((f) => f.id === id);
        if (i >= 0) frames.splice(i, 1);
      };
      Object.defineProperty(window.performance, "now", { value: () => state.now });
      w.IntersectionObserver = observer(intersectors);
      w.ResizeObserver = observer(resizers);
      w.matchMedia = (q: string) => ({
        matches: /prefers-reduced-motion:\s*reduce/.test(q) ? state.reduced : false,
        media: q,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
      });
      Object.defineProperty(window.document, "hidden", { get: () => state.hidden });
      const proto = window.Element.prototype;
      Object.defineProperty(proto, "clientWidth", {
        configurable: true,
        get(this: Element) {
          return state.widths[this.id] ?? 0;
        },
      });
      const rect = proto.getBoundingClientRect;
      proto.getBoundingClientRect = function (this: Element) {
        const w0 = state.widths[this.id];
        if (w0 === undefined) return rect.call(this);
        return {
          x: 0,
          y: 0,
          left: 0,
          top: 0,
          right: w0,
          bottom: 0,
          width: w0,
          height: 0,
          toJSON() {},
        } as DOMRect;
      };
      // jsdom throws for a pointer it doesn't track as active; capture has no effect here.
      proto.setPointerCapture = () => {};
      proto.releasePointerCapture = () => {};
    },
  });

  const fire = (
    list: { cb: Cb; targets: Element[] }[],
    ids: readonly string[] | null,
    on?: boolean,
  ) => {
    for (const o of list) {
      const hit = o.targets.filter((t) => ids === null || ids.includes(t.id));
      if (hit.length)
        o.cb(hit.map((target) => (on === undefined ? { target } : { target, isIntersecting: on })));
    }
  };

  const page: Page = {
    dom,
    window: dom.window,
    document: dom.window.document,
    errors,
    frames(n, ms = 16) {
      let run = 0;
      for (let i = 0; i < n && frames.length; i++) {
        state.now += ms;
        const batch = frames.splice(0);
        for (const f of batch) f.cb(state.now);
        run += batch.length;
      }
      return run;
    },
    flushFrames(ms = 16, limit = 2000) {
      let n = 0;
      while (frames.length) {
        if (++n > limit) throw new Error(`flushFrames: more than ${limit} batches`);
        page.frames(1, ms);
      }
      return n;
    },
    intersect(ids, on) {
      fire(intersectors, ids, on);
    },
    setHidden(on) {
      state.hidden = on;
    },
    resize(widths) {
      state.widths = { ...widths };
      fire(resizers, null);
    },
  };
  // A real observer reports every target once after observe(); here every figure starts visible.
  page.intersect(FIGURES, true);
  return page;
}
