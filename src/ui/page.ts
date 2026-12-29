// The page: figures, observers, drags, sliders, animations, readouts and the quiz, wired in
// legacy's order so listeners register in the same sequence. No persistence (D-006).
import { FIGURES } from "../figures";
import type { Effect, Geo, SliderId, State } from "../figures/types";
import { f, n1 } from "../format";
import { riemann } from "../math";
import { type Answers, QUESTIONS, renderQuestions, scoreLine } from "../quiz";
import { T } from "../svg";

const { sin, cos, tan, PI, abs, min, max } = Math;

export function mountPage(doc: Document = document): void {
  const win = doc.defaultView;
  if (!win) throw new Error("mountPage: document has no window");
  const $ = <E extends HTMLElement = HTMLElement>(id: string): E => {
    const el = doc.getElementById(id);
    if (!el) throw new Error(`mountPage: no #${id}`);
    return el as E;
  };
  const calm = win.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const val = (id: string) => +$<HTMLInputElement>(id).value;

  const put = (id: string, v: number | string) => {
    const e = $<HTMLInputElement>(id);
    e.value = String(v);
    e.dispatchEvent(new win.Event("input", { bubbles: true }));
  };

  let th = (50 * PI) / 180,
    playing = !calm,
    rule = 0;
  const geo: Geo = {};
  const state = (): State => ({ th, rule, v: (id: SliderId) => val(id) });

  const setTh = (a: number) => {
    th = ((a % T) + T) % T;
    const d = (th * 180) / PI;
    for (const i of ["theta", "t2", "t3"]) $<HTMLInputElement>(i).value = String(d);
    trig();
  };
  const apply = (e: Effect) => ("th" in e ? setTh(e.th) : put(e.put, e.value));

  // ---- figures
  const figs: Record<string, { draw(): void }> = {};
  for (const [id, fig] of Object.entries(FIGURES)) {
    const el = doc.getElementById(id) as unknown as SVGSVGElement | null;
    if (!el) throw new Error(`mountPage: no #${id}`);
    el.innerHTML = `<g></g>${fig.drag ? '<circle class="hit" r="26"/><circle class="grab" r="10"/>' : ""}`;
    figs[id] = {
      draw() {
        const w = el.clientWidth;
        if (!w) return;
        const [h, m, g] = fig.draw(state(), w, geo);
        el.style.height = `${h}px`;
        el.setAttribute("viewBox", `0 0 ${w} ${h}`);
        (el.firstChild as Element).innerHTML = m;
        if (g)
          for (const c of el.querySelectorAll(".hit,.grab")) {
            c.setAttribute("cx", n1(g[0]));
            c.setAttribute("cy", n1(g[1]));
          }
      },
    };
    const drag = fig.drag;
    if (drag) {
      let on = false;
      const mv = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        stop();
        apply(drag(e.clientX - b.left, e.clientY - b.top, state(), el.clientWidth, geo));
      };
      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" && !(e.target as Element).matches(".hit,.grab")) return;
        on = true;
        el.setPointerCapture(e.pointerId);
        e.preventDefault();
        mv(e);
      });
      el.addEventListener("pointermove", (e) => {
        if (on) mv(e);
      });
      for (const k of ["pointerup", "pointercancel"])
        el.addEventListener(k, () => {
          on = false;
        });
    }
  }
  const draw = (k: string) => {
    const fg = figs[k];
    if (!fg) throw new Error(`mountPage: no figure ${k}`);
    fg.draw();
  };

  // ---- readouts
  const text = (id: string, v: string | number) => {
    $(id).textContent = String(v);
  };
  const vis = new Set(["hero"]);
  function trig() {
    const s = sin(th),
      c = cos(th),
      d = `${f((th * 180) / PI, 0)}°`;
    text("hd", d);
    text("hr", f(th));
    text("hs", f(s));
    text("hc", f(c));
    text("q1", f(s * s, 3));
    text("q2", f(c * c, 3));
    text("q3", "1.000");
    text("so", d);
    text("to", d);
    text("t1", f(s));
    text("tc", f(c));
    text("tt", abs(c) < 0.004 ? "none" : f(tan(th)));
    for (const k of ["hero", "sq", "tan"]) if (vis.has(k)) draw(k);
  }
  const up: Record<string, () => void> = {
    rad() {
      const t = val("rr");
      text("ro", `${f(t)} = ${f((t * 180) / PI, 0)}°`);
    },
    wave() {
      for (const k of "ABCD") text(`o${k}`, f(val(`w${k}`), k === "C" ? 2 : 1));
    },
    sec() {
      const x = val("gx"),
        h = val("gh"),
        m = (sin(x + h) - sin(x)) / h;
      text("oh", f(h));
      text("ox", f(x));
      text("k1", f(m, 3));
      text("k2", f(cos(x), 3));
      text("k3", f(abs(m - cos(x)), 3));
    },
    slo() {
      text("oy", f(val("sx")));
    },
    ftc() {
      text("oz", f(val("fx")));
    },
    rie() {
      const n = val("rn"),
        b = val("rb"),
        r = riemann(n, b, rule);
      text("on", n);
      text("ob", f(b));
      text("r1", f(r, 3));
      text("r2", f(sin(b), 3));
      text("r3", f(abs(r - sin(b)), 3));
    },
    tay() {
      const n = val("tn");
      text("ot", n);
      text("y1", 2 * n - 1);
      // Legacy's f(geo.e, 1) throws if the series figure was never drawn; so does this.
      if (geo.e === undefined) throw new Error("mountPage: series readout before its figure drew");
      text("y2", f(geo.e, 1));
    },
  };
  const go = (k: string) => {
    draw(k);
    up[k]?.();
  };

  // ---- controls
  const own: Record<string, string> = {
    rr: "rad",
    wA: "wave",
    wB: "wave",
    wC: "wave",
    wD: "wave",
    gx: "sec",
    gh: "sec",
    sx: "slo",
    rn: "rie",
    rb: "rie",
    fx: "ftc",
    tn: "tay",
  };
  for (const [i, k] of Object.entries(own)) $(i).addEventListener("input", () => go(k));
  for (const i of ["theta", "t2", "t3"])
    $(i).addEventListener("input", (e) => {
      const v = +(e.target as HTMLInputElement).value;
      stop();
      setTh(v >= 360 ? T - 1e-6 : (v * PI) / 180);
    });
  for (const b of doc.querySelectorAll<HTMLElement>("[data-w]"))
    b.onclick = () =>
      (b.dataset.w ?? "").split(",").forEach((v, i) => {
        put(`w${"ABCD"[i]}`, v);
      });
  for (const b of $("rule").children as HTMLCollectionOf<HTMLElement>)
    b.onclick = () => {
      rule = +(b.dataset.m ?? 0);
      for (const c of $("rule").children) c.setAttribute("aria-pressed", String(c === b));
      go("rie");
    };
  let shr = 0;
  $("shrink").onclick = () => {
    win.cancelAnimationFrame(shr);
    if (calm) return put("gh", 0.01);
    if (val("gh") < 0.1) put("gh", 2.2);
    const st = () => {
      const h = val("gh");
      put("gh", max(0.01, h * 0.965 - 0.002));
      // D-011: the slider snaps to 0.01 steps, so near 0.08 a shrink step rounds back to the
      // same value and legacy loops forever there. Once a step stops changing h, finish at 0.01.
      if (val("gh") === h) return put("gh", 0.01);
      if (val("gh") > 0.011) shr = win.requestAnimationFrame(st);
    };
    st();
  };
  for (const k of ["pointerdown", "keydown"])
    $("gh").addEventListener(k, () => win.cancelAnimationFrame(shr));

  // ---- observers and first draw
  const seen = new win.IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          vis.add(e.target.id);
          go(e.target.id);
        } else vis.delete(e.target.id);
      }
    },
    { rootMargin: "200px" },
  );
  const ro = new win.ResizeObserver((es) => {
    for (const e of es) go(e.target.id);
  });
  for (const k of Object.keys(figs)) {
    go(k);
    seen.observe($(k));
    ro.observe($(k));
  }

  // ---- hero animation
  function stop() {
    if (playing) {
      playing = false;
      text("play", "Play");
    }
  }
  let last = 0;
  const tick = (t: number) => {
    if (!playing) return;
    const d = min(50, t - last);
    last = t;
    if (vis.has("hero") && !doc.hidden) setTh(th + d * 0.00045);
    win.requestAnimationFrame(tick);
  };
  const start = () => {
    playing = true;
    text("play", "Pause");
    last = win.performance.now();
    win.requestAnimationFrame(tick);
  };
  $("play").onclick = () => (playing ? stop() : start());
  trig();
  if (playing) start();
  else text("play", "Play");

  // ---- practice
  const ans: Answers = Array(QUESTIONS.length).fill(null);
  const quiz = () => {
    $("qs").innerHTML = renderQuestions(ans);
    text("score", scoreLine(ans));
  };
  $("qs").onclick = (e) => {
    const b = (e.target as Element).closest("button");
    if (!b || b.disabled) return;
    ans[+(b.dataset.q ?? 0)] = +(b.dataset.a ?? 0);
    quiz();
  };
  $("again").onclick = () => {
    ans.fill(null);
    quiz();
  };
  for (const a of doc.querySelectorAll("sup a")) {
    const s = doc.querySelector(`${a.getAttribute("href")} a`);
    if (!s) throw new Error(`mountPage: no source for ${a.getAttribute("href")}`);
    (a as HTMLAnchorElement).title = s.textContent ?? "";
    a.setAttribute("aria-label", `Source ${a.textContent}: ${s.textContent}`);
  }
  quiz();
}
