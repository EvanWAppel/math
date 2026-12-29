import { type Viewport, type Widths, widthsFor } from "../helpers/widths";
import type { BootOptions, Page } from "./page";

/** `still` marks an op that is meant to leave the page unchanged (checked by the harness). */
export type Op = OpBase & { still?: true };

type OpBase =
  /** Set a range input and fire `input`, as a slider move does. */
  | { op: "range"; id: string; value: number | string }
  | { op: "click"; sel: string }
  /** A pointer event on a figure's `<svg>`, or on its handle (`.hit`) when `handle` is set. */
  | {
      op: "pointer";
      fig: string;
      type: "pointerdown" | "pointermove" | "pointerup" | "pointercancel";
      x: number;
      y: number;
      pointerType?: "mouse" | "touch" | "pen";
      handle?: boolean;
    }
  /** A pointerdown or keydown on a control (the gap slider cancels "Close the gap" on these). */
  | { op: "poke"; id: string; type: "pointerdown" | "keydown" }
  | { op: "frames"; n: number; ms?: number }
  | { op: "flush" }
  | { op: "intersect"; ids: string[]; on: boolean }
  | { op: "hidden"; on: boolean }
  | { op: "resize"; viewport: Viewport };

export interface Scenario {
  id: string;
  boot?: BootOptions;
  ops: Op[];
  /** Text the final page must contain, so a scenario can't pass vacuously. */
  expectText?: string[];
  /** A logged fix (DECISIONS id) that makes the port differ from legacy here (D-005). Legacy
   * still records its goldens; port comparisons skip the scenario, and a unit test pins the fix. */
  fixedBy?: string;
}

export function apply(page: Page, op: Op): void {
  const { document: d, window: w } = page;
  const get = <T extends Element>(sel: string): T => {
    const el = d.querySelector<T>(sel);
    if (!el) throw new Error(`no element ${sel}`);
    return el;
  };
  switch (op.op) {
    case "range": {
      const el = get<HTMLInputElement>(`#${op.id}`);
      el.value = String(op.value);
      el.dispatchEvent(new w.Event("input", { bubbles: true }));
      return;
    }
    case "click":
      get<HTMLElement>(op.sel).click();
      return;
    case "pointer": {
      const target = get(op.handle ? `#${op.fig} .hit` : `#${op.fig}`);
      target.dispatchEvent(
        new w.PointerEvent(op.type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: op.pointerType ?? "mouse",
          clientX: op.x,
          clientY: op.y,
        }),
      );
      return;
    }
    case "poke": {
      const el = get(`#${op.id}`);
      const ev =
        op.type === "keydown"
          ? new w.KeyboardEvent("keydown", { bubbles: true, key: "ArrowLeft" })
          : new w.PointerEvent("pointerdown", {
              bubbles: true,
              pointerId: 2,
              pointerType: "mouse",
            });
      el.dispatchEvent(ev);
      return;
    }
    case "frames":
      page.frames(op.n, op.ms);
      return;
    case "flush":
      page.flushFrames();
      return;
    case "intersect":
      page.intersect(op.ids, op.on);
      return;
    case "hidden":
      page.setHidden(op.on);
      return;
    case "resize":
      page.resize(widthsFor(op.viewport));
      return;
  }
}

/** Mark ops that should not change the page: cancels, paused frames, ignored input. */
const still = (...ops: Op[]): Op[] => ops.map((o) => ({ ...o, still: true }));

const xy = ([x, y]: [number, number]) => ({ x, y });

const range = (id: string, ...values: (number | string)[]): Op[] =>
  values.map((value) => ({ op: "range", id, value }));
const click = (sel: string): Op => ({ op: "click", sel });
const drag = (
  fig: string,
  pts: [number, number][],
  pointerType: "mouse" | "touch" = "mouse",
  handle = false,
): Op[] => [
  // Down at the first point, a move to each later one, then up where the last move ended.
  ...pts.map(
    ([x, y], i): Op => ({
      op: "pointer",
      fig,
      type: i === 0 ? "pointerdown" : "pointermove",
      x,
      y,
      pointerType,
      ...(handle && i === 0 ? { handle } : {}),
    }),
  ),
  {
    op: "pointer",
    fig,
    type: "pointerup",
    x: pts.at(-1)?.[0] ?? 0,
    y: pts.at(-1)?.[1] ?? 0,
    pointerType,
  },
];

/** The `Point x` style drags map pointer x across the figure's width. */
const across = (w: number, ...fracs: number[]): [number, number][] =>
  fracs.map((f) => [10 + (w - 20) * f, 40]);

/** A point at angle `a` (radians) around a centre, for circle drags. */
const around = (cx: number, cy: number, r: number, a: number): [number, number] => [
  cx + r * Math.cos(a),
  cy - r * Math.sin(a),
];

/** Scenarios run at one viewport. Pointer coordinates follow that viewport's figure widths. */
export function scenarios(vp: Viewport): Scenario[] {
  const W = widthsFor(vp);
  const motion = { viewport: vp, reducedMotion: false } as const;
  const base = { viewport: vp } as const;
  // Legacy's own centres: hero at (R+8|14, R+22), radians at (w/2, R+30) with R = min(.3w, 190).
  const heroR = W.hero < 620 ? W.hero * 0.18 : Math.min(W.hero * 0.17, 190);
  const heroC: [number, number] = [heroR + (W.hero < 620 ? 8 : 14), heroR + 22];
  const radR = Math.min(W.rad * 0.3, 190);
  const radC: [number, number] = [W.rad / 2, radR + 30];
  const sqC: [number, number] = [W.sq / 2, Math.min(W.sq * 0.86, 540) / 2];
  const tanH = Math.min(W.tan * 0.86, 520);
  const tanC: [number, number] = [W.tan * 0.42, tanH / 2];

  const list: Scenario[] = [
    {
      id: "boot",
      boot: base,
      ops: [],
      expectText: ["Trigonometry and calculus, drawn from one circle"],
    },
    {
      id: "hero-angles",
      boot: base,
      ops: range("theta", 0, 50, 89.5, 90, 90.5, 135, 180, 225, 270, 315, 360),
    },
    {
      id: "shared-angle",
      boot: base,
      ops: [...range("t2", 0, 135, 300, 360), ...range("t3", 225, 45)],
    },
    {
      id: "hero-drag-mouse",
      boot: base,
      ops: [
        ...drag("hero", [
          around(...heroC, heroR, 1),
          around(...heroC, heroR, 2.5),
          around(...heroC, heroR, 4),
          [5, 5],
        ]),
        // After pointerup, and after pointercancel, moves no longer drag.
        ...still({ op: "pointer", fig: "hero", type: "pointermove", x: 40, y: 200 }),
        { op: "pointer", fig: "hero", type: "pointerdown", ...xy(around(...heroC, heroR, 0.5)) },
        ...still(
          { op: "pointer", fig: "hero", type: "pointercancel", x: 0, y: 0 },
          { op: "pointer", fig: "hero", type: "pointermove", ...xy(around(...heroC, heroR, 3)) },
        ),
      ],
    },
    {
      id: "hero-drag-touch",
      boot: base,
      ops: [
        // Off the handle: ignored. Then on the handle: drags.
        ...still(
          ...drag("hero", [around(...heroC, heroR, 3), around(...heroC, heroR, 3.5)], "touch"),
        ),
        ...drag(
          "hero",
          [around(...heroC, heroR, 0.9), around(...heroC, heroR, 2), around(...heroC, heroR, 5)],
          "touch",
          true,
        ),
      ],
    },
    {
      id: "play-pause",
      boot: motion,
      ops: [
        { op: "frames", n: 5 },
        { op: "frames", n: 3, ms: 120 },
        click("#play"),
        ...still({ op: "frames", n: 3 }),
        click("#play"),
        { op: "frames", n: 4 },
      ],
    },
    {
      id: "play-stopped-by-drag",
      boot: motion,
      ops: [
        { op: "frames", n: 3 },
        ...drag("sq", [around(...sqC, 60, 2), around(...sqC, 60, 2.2)]),
        ...still({ op: "frames", n: 3 }),
      ],
    },
    {
      id: "play-stopped-by-slider",
      boot: motion,
      ops: [
        { op: "frames", n: 3 },
        ...range("t3", 120),
        ...still({ op: "frames", n: 3 }),
        click("#play"),
        { op: "frames", n: 2 },
      ],
    },
    {
      id: "play-offscreen",
      boot: motion,
      ops: [
        { op: "frames", n: 2 },
        ...still(
          { op: "intersect", ids: ["hero"], on: false },
          { op: "frames", n: 4 },
          { op: "intersect", ids: ["hero"], on: true },
        ),
        { op: "frames", n: 3 },
      ],
    },
    {
      id: "play-hidden-tab",
      boot: motion,
      ops: [
        { op: "frames", n: 2 },
        ...still({ op: "hidden", on: true }, { op: "frames", n: 4 }, { op: "hidden", on: false }),
        { op: "frames", n: 3 },
      ],
    },
    {
      id: "sq-tan-offscreen",
      boot: base,
      ops: [
        ...still({ op: "intersect", ids: ["sq", "tan"], on: false }),
        ...range("theta", 120, 200),
        { op: "intersect", ids: ["sq"], on: true },
        { op: "intersect", ids: ["tan"], on: true },
      ],
    },
    {
      id: "hero-offscreen",
      boot: base,
      ops: [
        ...still({ op: "intersect", ids: ["hero"], on: false }),
        ...range("t2", 210),
        { op: "intersect", ids: ["hero"], on: true },
      ],
    },
    {
      id: "radians",
      boot: base,
      ops: [
        // 6.2832 sanitizes to 6.28, the slider's last step, so the full-circle wedge never shows.
        ...range("rr", 0, 0.01, 1, 3, 3.14, 4.5, 5.6, 6.2832),
        // Near a full turn, a pointer just past 0 snaps to 2π (6.28); near 0, a pointer just
        // below 2π snaps to 0. The second move lands on the same snapped value.
        ...range("rr", 5.5),
        { op: "pointer", fig: "rad", type: "pointerdown", ...xy(around(...radC, radR, 0.3)) },
        ...still({
          op: "pointer",
          fig: "rad",
          type: "pointermove",
          ...xy(around(...radC, radR, 0.6)),
        }),
        { op: "pointer", fig: "rad", type: "pointerup", ...xy(around(...radC, radR, 0.6)) },
        ...range("rr", 0.5),
        { op: "pointer", fig: "rad", type: "pointerdown", ...xy(around(...radC, radR, -0.3)) },
        ...still({
          op: "pointer",
          fig: "rad",
          type: "pointermove",
          ...xy(around(...radC, radR, -0.6)),
        }),
        { op: "pointer", fig: "rad", type: "pointerup", ...xy(around(...radC, radR, -0.6)) },
        ...drag("rad", [around(...radC, radR, 2), around(...radC, radR, 4)], "touch", true),
      ],
    },
    {
      id: "squares-drag",
      boot: base,
      ops: drag("sq", [
        around(...sqC, 80, 0.4),
        around(...sqC, 80, 1.9),
        around(...sqC, 80, 3.6),
        around(...sqC, 80, 5.3),
      ]),
    },
    {
      id: "tangent",
      boot: base,
      ops: [
        ...range("t3", 0, 60, 85, 89.5, 90, 90.5, 95, 180, 269.5, 270, 270.5, 330, 360),
        ...drag("tan", [
          around(...tanC, 70, 1.2),
          around(...tanC, 70, 1.5708),
          around(...tanC, 70, 2.8),
        ]),
      ],
    },
    {
      id: "waves",
      boot: base,
      ops: [
        ...range("wA", 0.2, 2.5, 1.3),
        ...range("wB", 0.5, 4, 2.2),
        ...range("wC", -3.14, 3.14, 0),
        ...range("wD", -1, 1, 0.2),
        click('[data-w="1,1,0,0"]'),
        click('[data-w="1,1,-1.57,0"]'),
        click('[data-w="2,3,0,0"]'),
      ],
    },
    {
      id: "derivative",
      boot: base,
      ops: [
        ...range("gh", 0.01, 2.5, 0.5),
        ...range("gx", 0, 6.28, 3.1),
        ...drag("sec", across(W.sec, 0.5, 0.3, 0.62, 0.95)),
        click("#shrink"),
      ],
    },
    {
      id: "close-gap-full",
      fixedBy: "D-011",
      boot: motion,
      ops: [
        click("#play"),
        ...still({ op: "flush" }),
        click("#shrink"),
        { op: "frames", n: 10 },
        // Browsers snap h to 0.01 steps, so the shrink stalls at 0.08 and keeps requesting
        // frames (a legacy bug, BLOCKED.md). The last batch shows it stays put.
        { op: "frames", n: 300 },
        ...still({ op: "frames", n: 50 }),
      ],
    },
    {
      id: "close-gap-pointer",
      boot: motion,
      ops: [
        click("#play"),
        ...still({ op: "flush" }),
        click("#shrink"),
        { op: "frames", n: 8 },
        ...still({ op: "poke", id: "gh", type: "pointerdown" }, { op: "flush" }),
      ],
    },
    {
      id: "close-gap-key",
      boot: motion,
      ops: [
        click("#play"),
        ...still({ op: "flush" }),
        click("#shrink"),
        { op: "frames", n: 8 },
        ...still({ op: "poke", id: "gh", type: "keydown" }, { op: "flush" }),
      ],
    },
    {
      id: "close-gap-input-and-drag",
      fixedBy: "D-011",
      boot: motion,
      ops: [
        click("#play"),
        ...still({ op: "flush" }),
        click("#shrink"),
        { op: "frames", n: 5 },
        ...range("gh", 1.9),
        { op: "frames", n: 3 },
        ...range("gx", 2),
        { op: "frames", n: 3 },
        ...drag("sec", across(W.sec, 0.35, 0.4)),
        { op: "frames", n: 3 },
        { op: "frames", n: 300 },
      ],
    },
    {
      id: "close-gap-restart",
      fixedBy: "D-011",
      boot: motion,
      ops: [
        click("#play"),
        ...still({ op: "flush" }),
        click("#shrink"),
        { op: "frames", n: 300 },
        click("#shrink"),
        { op: "frames", n: 4 },
        click("#shrink"),
        { op: "frames", n: 2 },
        { op: "frames", n: 300 },
      ],
    },
    {
      id: "close-gap-reduced",
      boot: base,
      ops: [click("#shrink"), ...range("gh", 0.05), click("#shrink")],
    },
    {
      id: "slope",
      boot: base,
      ops: [
        ...range("sx", 0, 1.5708, 3.14, 6.28),
        ...drag("slo", across(W.slo, 0.2, 0.5, 1.2, -0.1)),
      ],
    },
    {
      id: "riemann",
      boot: base,
      ops: [
        ...range("rn", 1, 3),
        click('#rule [data-m="0.5"]'),
        click('#rule [data-m="1"]'),
        ...range("rn", 80),
        click('#rule [data-m="0"]'),
        click('#rule [data-m="0.5"]'),
        ...range("rb", 0.1, 6.28, 4),
        ...range("rn", 41, 40),
        ...drag("rie", across(W.rie, 0.7, 0.01, 0.4)),
      ],
    },
    {
      id: "theorem",
      boot: base,
      ops: [
        ...range("fx", 0, 1, 1.5708, 2, 4.7124, 5, 6.28),
        ...drag("ftc", across(W.ftc, 0.1, 0.45, 0.9)),
      ],
    },
    { id: "series", boot: base, ops: range("tn", 1, 2, 4, 7, 10) },
    {
      id: "quiz-right",
      boot: base,
      ops: [
        click("#q0-1"),
        click("#q1-2"),
        click("#q2-0"),
        click("#q3-2"),
        click("#q4-0"),
        click("#q5-2"),
        ...still(click("#q0-0")),
      ],
      expectText: ["6 right of 6 answered"],
    },
    {
      id: "quiz-wrong",
      boot: base,
      ops: [
        click("#q0-0"),
        click("#q1-0"),
        click("#q2-1"),
        click("#q3-0"),
        click("#q4-1"),
        click("#q5-0"),
      ],
      expectText: ["0 right of 6 answered"],
    },
    {
      id: "quiz-mixed",
      boot: base,
      ops: [
        click("#q3-2"),
        ...still(click("#qs .q h3")),
        click("#q0-2"),
        click("#again"),
        click("#q5-2"),
      ],
      expectText: ["1 right of 1 answered"],
    },
    {
      id: "resize",
      boot: base,
      ops: [
        { op: "resize", viewport: vp === "phone" ? "desktop" : "phone" },
        { op: "resize", viewport: vp },
      ],
    },
  ];
  return list.map((s) => ({ ...s, id: `${s.id}@${vp}` }));
}

/** Narrow-branch boundaries, at desktop with one figure's width overridden (PRD, "Widths"). */
export function boundaryScenarios(): Scenario[] {
  const at = (fig: keyof Widths, w: number, ops: Op[]): Scenario => ({
    id: `width-${fig}-${w}`,
    boot: { viewport: "desktop", widths: { [fig]: w } },
    ops,
  });
  return [
    at("hero", 619, range("theta", 120)),
    at("hero", 620, range("theta", 120)),
    at("rad", 459, range("rr", 2)),
    at("rad", 460, range("rr", 2)),
    at("tay", 460, range("tn", 3)),
    at("tay", 461, range("tn", 3)),
    at("fan", 699, []),
    at("fan", 700, []),
  ];
}
