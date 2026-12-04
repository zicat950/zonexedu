import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./WhyUs.css";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ================================================================== */
/*  CONFIGURATION — edit this block only                               */
/* ================================================================== */

/* Existing website routes for the closing buttons */
const ROUTES = { courses: "/courses", mentors: "/mentors" };

/* Which strategies are mentor-developed (proprietary)? Use the ids 1–5:
   1 MSNR · 2 MSNR + TRENDLINE · 3 ICT · 4 SMC · 5 GRS + LIQUIDITY
   Example: const PROPRIETARY_IDS = [1, 2, 5];
   Left empty on purpose — no assumption is made. */
const PROPRIETARY_IDS = [];

/* Optional real strategy descriptions. Add ONLY real text, keyed by id:
   const STRATEGY_INFO = { 1: "Official description of MSNR…" };
   When a description exists, clicking that panel opens an info panel.
   Empty = click only triggers the touch/hover highlight. */
const STRATEGY_INFO = {};

/* Official refund eligibility conditions & terms. Add ONLY real terms:
   { label: "Condition", text: "Official wording" } */
const REFUND_TERMS = [];

/* Certificate image: import your real file and assign it, e.g.
   import certImg from "../assets/iceeds-certificate.png";  → const CERT_IMAGE = certImg;
   Leave null to show the neutral placeholder frame. */
const CERT_IMAGE = null;

/* Optional real funded-account figures shown as animated counters.
   Example: { label: "Label", value: 100000, prefix: "$" }. Empty = no figures shown. */
const FUNDED_FIGURES = [];

const STRATEGIES = [
  { id: 1, name: "MSNR", featured: true },
  { id: 2, name: "MSNR + TRENDLINE" },
  { id: 3, name: "ICT" },
  { id: 4, name: "SMC" },
  { id: 5, name: "GRS + LIQUIDITY" },
];

const PHASES = [
  { n: "Phase 1", title: "Developed by mentors", text: "Our mentors began building three proprietary trading strategies from real market experience." },
  { n: "Phase 2", title: "Refined over time", text: "Nearly three years of refinement shaped each approach into a structured method." },
  { n: "Phase 3", title: "Taught to students", text: "These strategies now sit inside our educational programs with structured guidance." },
];

const FEATURES = [
  { k: "A", title: "Practical Market Learning", text: "Understand real market movements, chart analysis, and trading concepts." },
  { k: "B", title: "Risk Management Education", text: "Learn the importance of capital protection, risk management, and trading discipline." },
  { k: "C", title: "Structured Learning", text: "A clear learning progression from foundational concepts to advanced trading knowledge." },
  { k: "D", title: "Continuous Learning", text: "Keep improving your market knowledge with ongoing educational support." },
  { k: "E", title: "Multiple Market Education", text: "Stock Market, Cryptocurrency, and Forex trading education under one learning platform." },
];

const MARQUEE = [
  "100% REFUND POLICY", "FIVE TRADING STRATEGIES", "LIFELONG MENTOR SUPPORT", "1-TO-1 CLASSES",
  "EXCLUSIVE COMMUNITY", "ONLINE + OFFLINE", "ICEEDS CERTIFICATE", "FUNDED ACCOUNT OPPORTUNITIES",
];

const HIGHLIGHTS = ["Online classes", "Offline classes", "Flexible scheduling", "Student-friendly timings", "Learn from anywhere in the world"];

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */

function rng(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

function makeSeries(kind, seed) {
  const r = rng(seed); const out = []; let p = 50;
  for (let i = 0; i < 14; i++) {
    let d = 0;
    if (kind === "trend") d = 3.2;
    if (kind === "range") d = Math.sin(i * 1.1) * 7;
    if (kind === "sweep") d = i < 7 ? -2.5 : i === 7 ? -14 : 6;
    if (kind === "zigzag") d = (i % 2 ? 1 : -1) * 9 + 1;
    if (kind === "break") d = i < 8 ? (r() - 0.5) * 3 : 7;
    const o = p;
    const c = Math.max(10, Math.min(90, o + d + (r() - 0.5) * 6));
    const h = Math.min(97, Math.max(o, c) + r() * 7);
    const l = Math.max(3, Math.min(o, c) - r() * 7);
    out.push({ o, c, h, l }); p = c;
  }
  return out;
}

/* Generic decorative candles (used in timeline cards / features core / backgrounds) */
function Candles({ kind, seed, trendline }) {
  const data = makeSeries(kind, seed);
  return (
    <svg className="wu-candles" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {trendline && <line className="wu-candles__tl" x1="4" y1="86" x2="196" y2="14" />}
      {data.map((d, i) => {
        const x = 8 + i * 13.6;
        const up = d.c >= d.o;
        return (
          <g key={i} className={`wu-c ${up ? "is-up" : "is-down"}`} style={{ "--i": i }}>
            <line x1={x} x2={x} y1={100 - d.h} y2={100 - d.l} />
            <rect x={x - 3.4} width="6.8" y={100 - Math.max(d.o, d.c)} height={Math.max(1.2, Math.abs(d.c - d.o))} rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Strategy chart illustrations (illustrative only, not real results) ---------- */
function build(closes, ex = {}) {
  let p = closes[0] - 6;
  return closes.map((c, i) => {
    const o = p; p = c;
    const e = ex[i] || {};
    return { o, c, h: e.h ?? Math.max(o, c) + 3 + (i % 3) * 1.5, l: e.l ?? Math.min(o, c) - 3 - (i % 2) * 2 };
  });
}

const CHARTS = {
  /* MSNR — market structure with support / resistance zones */
  1: {
    closes: [40, 52, 64, 72, 66, 54, 42, 30, 27, 38, 50, 62, 74, 70, 58, 46, 34, 28],
    ex: { 3: { h: 77 }, 12: { h: 78 }, 8: { l: 22 } },
    ov: (X, Y) => (
      <>
        <rect className="wu-ov-zone" x="8" y={Y(81)} width="224" height={Y(71) - Y(81)} />
        <rect className="wu-ov-zone" x="8" y={Y(31)} width="224" height={Y(21) - Y(31)} />
        <line className="wu-ov wu-ov--dash" x1="8" x2="232" y1={Y(76)} y2={Y(76)} />
        <line className="wu-ov wu-ov--dash" x1="8" x2="232" y1={Y(26)} y2={Y(26)} />
        <circle className="wu-ov-dot" cx={X(3)} cy={Y(77)} r="2.6" />
        <circle className="wu-ov-dot" cx={X(12)} cy={Y(78)} r="2.6" />
        <circle className="wu-ov-dot" cx={X(8)} cy={Y(22)} r="2.6" />
      </>
    ),
  },
  /* MSNR + TRENDLINE — rising structure with an animated trendline */
  2: {
    closes: [24, 36, 28, 42, 34, 50, 42, 58, 50, 66, 58, 74, 66, 82, 74, 90],
    ex: {},
    ov: (X, Y) => (
      <>
        <line className="wu-ov wu-ov--draw wu-draw wu-ov--tl" pathLength="1" x1={X(0)} y1={Y(17)} x2={X(15)} y2={Y(73)} />
        {[2, 6, 10, 14].map((i) => (<circle key={i} className="wu-ov-dot" cx={X(i)} cy={Y(17 + 3.75 * i)} r="2.6" />))}
      </>
    ),
  },
  /* ICT — equal highs liquidity, sweep and reversal */
  3: {
    closes: [50, 60, 70, 62, 56, 66, 70, 64, 58, 68, 72, 52, 40, 34, 28, 22],
    ex: { 10: { h: 90 } },
    ov: (X, Y) => (
      <>
        <rect className="wu-ov-zone" x={X(2) - 6} y={Y(90)} width={X(10) - X(2) + 14} height={Y(75) - Y(90)} />
        <line className="wu-ov wu-ov--dash" x1={X(2) - 6} x2={X(11)} y1={Y(75)} y2={Y(75)} />
        <circle className="wu-ov-ring" cx={X(10)} cy={Y(90)} r="5" />
        <circle className="wu-ov-dot" cx={X(10)} cy={Y(90)} r="2.6" />
        <line className="wu-ov wu-ov--dash" x1={X(10)} x2={X(15)} y1={Y(90)} y2={Y(24)} />
      </>
    ),
  },
  /* SMC — structure shifts and an order-block zone */
  4: {
    closes: [38, 56, 46, 66, 54, 76, 60, 48, 58, 40, 30, 42, 32, 22],
    ex: {},
    ov: (X, Y, n, c) => (
      <>
        <rect className="wu-ov-zone wu-ov-zone--ob" x={X(6) - 5} y={Y(66)} width={X(13) - X(6) + 12} height={Y(50) - Y(66)} />
        <polyline className="wu-ov wu-ov--draw wu-draw" pathLength="1" points={c.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} />
        <line className="wu-ov wu-ov--dash" x1={X(5)} x2={X(10)} y1={Y(80)} y2={Y(80)} />
        <circle className="wu-ov-dot" cx={X(5)} cy={Y(80)} r="2.6" />
      </>
    ),
  },
  /* GRS + LIQUIDITY — liquidity pool, grab and expansion */
  5: {
    closes: [50, 54, 48, 53, 49, 55, 50, 52, 46, 60, 72, 82, 90],
    ex: { 8: { l: 28 } },
    ov: (X, Y) => (
      <>
        <rect className="wu-ov-zone" x="8" y={Y(46)} width={X(9) - 4} height={Y(32) - Y(46)} />
        <line className="wu-ov wu-ov--dash" x1="8" x2={X(9)} y1={Y(42)} y2={Y(42)} />
        <circle className="wu-ov-ring" cx={X(8)} cy={Y(28)} r="5" />
        <circle className="wu-ov-dot" cx={X(8)} cy={Y(28)} r="2.6" />
        <line className="wu-ov wu-ov--dash" x1={X(5)} x2={X(12) + 8} y1={Y(60)} y2={Y(60)} />
        <path className="wu-ov wu-ov--draw wu-draw" pathLength="1" d={`M${X(8)} ${Y(28)} L${X(9)} ${Y(52)} L${X(12)} ${Y(96)}`} />
      </>
    ),
  },
};

function StratChart({ id }) {
  const cfg = CHARTS[id], n = cfg.closes.length;
  const X = (i) => 12 + (i + 0.5) * (216 / n);
  const Y = (v) => 112 - v;
  const data = build(cfg.closes, cfg.ex);
  const bw = Math.min(8, (216 / n) * 0.55);
  return (
    <svg className="wu-sc" viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g className="wu-sc__grid">{[20, 45, 70, 95].map((v) => (<line key={v} x1="8" x2="232" y1={Y(v)} y2={Y(v)} />))}</g>
      {data.map((d, i) => {
        const up = d.c >= d.o, x = X(i);
        return (
          <g key={i} className={`wu-k ${up ? "is-up" : "is-down"}`} style={{ "--i": i }}>
            <line x1={x} x2={x} y1={Y(d.h)} y2={Y(d.l)} />
            <rect x={x - bw / 2} width={bw} y={Y(Math.max(d.o, d.c))} height={Math.max(1.4, Math.abs(d.c - d.o))} rx="1" />
          </g>
        );
      })}
      {cfg.ov(X, Y, n, cfg.closes)}
    </svg>
  );
}

/* Tilt: the OUTER div takes layout classes + GSAP entrance animations;
   the INNER div takes the 3D tilt, so the two transforms never fight. */
function Tilt({ className = "", max = 8, children, ...rest }) {
  const inner = useRef(null);
  const move = (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const el = inner.current, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * max * 1.3).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const leave = () => { const el = inner.current; el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
  return (
    <div className={`wu-tilt ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>
      <div ref={inner} className="wu-tilt__in">{children}</div>
    </div>
  );
}

function Count({ to, prefix = "", suffix = "" }) {
  return <span data-count={to} data-prefix={prefix} data-suffix={suffix}>{prefix}{to.toLocaleString("en-IN")}{suffix}</span>;
}

/* Candles + particles canvas (hero & closing) */
function MarketCanvas({ candles = true, dots = 40 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, raf, visible = true, off = 0;
    const step = 18, speed = 0.35;
    let bars = [], pts = [];
    const small = window.innerWidth < 640;
    const walk = (p) => {
      const o = p, cl = Math.max(15, Math.min(85, o + (Math.random() - 0.46) * 9));
      return { o, c: cl, h: Math.max(o, cl) + Math.random() * 6, l: Math.min(o, cl) - Math.random() * 6 };
    };
    const resize = () => {
      const r = c.parentElement.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bars = []; let p = 50;
      for (let i = 0; i < Math.ceil(w / step) + 3; i++) { const b = walk(p); bars.push(b); p = b.c; }
      pts = Array.from({ length: small ? Math.round(dots * 0.6) : dots }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.35 + 0.1, a: Math.random() * 0.6 + 0.2 }));
    };
    resize();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(c);
    const y = (v) => h * 0.88 - (v / 100) * h * 0.6;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      if (candles) {
        if (!reduce) { off += speed; if (off >= step) { off = 0; bars.shift(); bars.push(walk(bars[bars.length - 1].c)); } }
        ctx.shadowBlur = 0;
        bars.forEach((b, i) => {
          const x = i * step - off, up = b.c >= b.o;
          ctx.strokeStyle = `rgba(226,226,5,${up ? 0.28 : 0.14})`; ctx.fillStyle = up ? "rgba(226,226,5,.22)" : "rgba(226,226,5,.07)";
          ctx.beginPath(); ctx.moveTo(x, y(b.h)); ctx.lineTo(x, y(b.l)); ctx.stroke();
          const top = y(Math.max(b.o, b.c)), bh = Math.max(2, Math.abs(y(b.o) - y(b.c)));
          ctx.fillRect(x - 4, top, 8, bh); ctx.strokeRect(x - 4, top, 8, bh);
        });
      }
      for (const d of pts) {
        if (!reduce) { d.y -= d.v; if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; } }
        ctx.beginPath(); ctx.fillStyle = `rgba(226,226,5,${d.a})`; ctx.shadowColor = "rgba(226,226,5,.8)"; ctx.shadowBlur = 8;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, [candles, dots]);
  return <canvas ref={ref} className="wu-canvas" aria-hidden="true" />;
}

const Icon = {
  laptop: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="12" width="30" height="20" rx="2" /><path d="M5 38h38M18 32v6M30 32v6" /></svg>,
  room: <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="9" width="32" height="16" rx="2" /><path d="M14 17h12M12 36h8M28 36h8M16 31v8M32 31v8M10 31h12M26 31h12" /></svg>,
  user: <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="17" r="8" /><path d="M8 42c2-10 9-15 16-15s14 5 16 15" /></svg>,
};

const SHIELD_OUT = "M150 12 L272 56 V160 C272 240 222 298 150 328 C78 298 28 240 28 160 V56 Z";
const SHIELD_IN = "M150 32 L254 70 V160 C254 228 210 280 150 306 C90 280 46 228 46 160 V70 Z";

/* ================================================================== */
/*  Page                                                               */
/* ================================================================== */

export default function WhyUs() {
  const root = useRef(null);
  const [mode, setMode] = useState("online");
  const [active, setActive] = useState(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduce) {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.from(".wu-hero__kicker", { y: 16, duration: 0.7 })
          .from(".wu-hero__l1", { y: 40, duration: 1 }, "-=0.4")
          .from(".wu-hero__l2", { y: 40, duration: 1 }, "-=0.75")
          .from(".wu-hero__text", { y: 24, duration: 0.8 }, "-=0.6")
          .from(".wu-hero__cue", { y: 12, duration: 0.6 }, "-=0.4");

        gsap.utils.toArray("[data-h]").forEach((el) => {
          gsap.from(el.children.length ? el.children : el, { y: 34, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
        });
        gsap.utils.toArray("[data-up]").forEach((el, i) => {
          gsap.from(el, { y: 38, duration: 0.8, delay: (i % 3) * 0.07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
        });
        gsap.utils.toArray("[data-left]").forEach((el) => {
          gsap.from(el, { x: -50, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
        gsap.utils.toArray("[data-right]").forEach((el) => {
          gsap.from(el, { x: 50, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });

        /* Counters */
        gsap.utils.toArray("[data-count]").forEach((el) => {
          const to = parseFloat(el.dataset.count), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
          const o = { v: 0 };
          gsap.fromTo(o, { v: 0 }, { v: to, duration: 1.8, ease: "power2.out", immediateRender: false,
            onUpdate: () => { el.textContent = pre + Math.round(o.v).toLocaleString("en-IN") + suf; },
            scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });

        /* Refund — premium shield reveal */
        const shTrig = { trigger: ".wu-ref__visual", start: "top 85%", once: true };
        gsap.fromTo(".wu-shield", { opacity: 0, scale: 0.78, rotationY: -38, y: 40, transformPerspective: 900 },
          { opacity: 1, scale: 1, rotationY: 0, y: 0, duration: 1.4, ease: "power4.out", scrollTrigger: shTrig });
        gsap.fromTo(".wu-shield__check", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, delay: 0.7, ease: "power2.out", scrollTrigger: shTrig });
        gsap.from(".wu-ref__num", { opacity: 0, y: 24, duration: 0.9, delay: 0.9, ease: "power3.out", scrollTrigger: shTrig });
        gsap.from(".wu-ref__floor", { opacity: 0, scaleX: 0.4, duration: 1.4, delay: 0.3, ease: "power3.out", scrollTrigger: shTrig });

        /* Strategy panels + their candles */
        gsap.utils.toArray(".wu-sp").forEach((el, i) => {
          const st = { trigger: el, start: "top 90%", once: true };
          gsap.from(el, { y: 60, scale: 0.96, opacity: 0, duration: 0.9, delay: (i % 3) * 0.08, ease: "power3.out", scrollTrigger: st });
          gsap.from(el.querySelectorAll(".wu-k"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, stagger: 0.04, delay: 0.25, ease: "power2.out", scrollTrigger: st });
        });

        /* Chart lines / funded chart */
        gsap.utils.toArray(".wu-draw").forEach((p) => {
          gsap.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut",
            scrollTrigger: { trigger: p, start: "top 92%", once: true } });
        });

        /* Parallax glows */
        gsap.utils.toArray("[data-par]").forEach((el) => {
          gsap.to(el, { yPercent: parseFloat(el.dataset.par), ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });

        /* Cert reveal */
        gsap.from(".wu-cert__frame", { clipPath: "inset(0 0 100% 0)", duration: 1.2, ease: "power4.inOut",
          scrollTrigger: { trigger: ".wu-cert__stage", start: "top 82%", once: true } });

        /* Feature cards in from different directions */
        gsap.utils.toArray(".wu-feat__card").forEach((el, i) => {
          const dir = [[-40, -20], [40, -20], [-40, 20], [40, 20], [0, 40]][i] || [0, 30];
          gsap.from(el, { x: dir[0], y: dir[1], duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
        });
      }

      /* Three-year timeline progress (CSS var --p; layout decides axis) */
      const tl3 = document.querySelector(".wu-years__line");
      if (tl3) {
        const nodes = gsap.utils.toArray(".wu-phase");
        ScrollTrigger.create({
          trigger: ".wu-years__track", start: "top 70%", end: "bottom 60%", scrub: reduce ? false : true,
          onUpdate: (self) => {
            tl3.style.setProperty("--p", self.progress.toFixed(3));
            nodes.forEach((n, i) => n.classList.toggle("is-on", self.progress >= i / (nodes.length - 0.4) - 0.02));
          },
        });
        if (reduce) { tl3.style.setProperty("--p", 1); nodes.forEach((n) => n.classList.add("is-on")); }
      }
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t = setTimeout(refresh, 400);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    return () => { clearTimeout(t); window.removeEventListener("load", refresh); ctx.revert(); };
  }, []);

  const proprietary = (id) => PROPRIETARY_IDS.includes(id);

  /* Globe geometry */
  const home = { x: 262, y: 238 };
  const nodes = [[120, 150], [300, 118], [150, 282], [92, 232], [226, 92], [312, 300], [190, 170]];

  return (
    <main className="wu" ref={root}>
      {/* ============ 1. HERO ============ */}
      <section className="wu-hero">
        <div className="wu-hero__glow" aria-hidden="true" />
        <MarketCanvas candles dots={44} />
        <div className="wu-hero__inner">
          <p className="wu-hero__kicker">WHY CHOOSE ZONEX?</p>
          <h1 className="wu-hero__title">
            <span className="wu-hero__l1">MORE THAN TRADING EDUCATION.</span>
            <span className="wu-hero__l2">A COMPLETE TRADING LEARNING EXPERIENCE.</span>
          </h1>
          <p className="wu-hero__text">
            From proprietary trading strategies and personal mentor guidance to flexible learning, funded account
            opportunities, and a student-focused refund policy, ZONEX provides a comprehensive trading education experience.
          </p>
          <div className="wu-hero__cue" aria-hidden="true"><i /></div>
        </div>
      </section>

      <div className="wu-marquee" aria-hidden="true">
        <div className="wu-marquee__row">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (<span key={i}>{m}<b>◆</b></span>))}
        </div>
      </div>

      {/* ============ 2. REFUND ============ */}
      <section className="wu-sec wu-ref">
        <div className="wu-glow wu-glow--r" data-par="-12" aria-hidden="true" />
        <div className="wu-wrap wu-ref__grid">
          <div className="wu-ref__copy">
            <h2 className="wu-h2 wu-ref__title" data-h>
              <span>YOUR LEARNING.</span>
              <span>YOUR CONFIDENCE.</span>
              <span className="is-y">OUR COMMITMENT.</span>
            </h2>
            <p className="wu-badge" data-up>100% REFUND POLICY</p>
            <p className="wu-lead" data-up>
              ZONEX offers a 100% refund policy for eligible students, reflecting our commitment to transparency and student confidence.
            </p>
            {REFUND_TERMS.length > 0 ? (
              <dl className="wu-terms" data-up>
                {REFUND_TERMS.map((t) => (<div key={t.label}><dt>{t.label}</dt><dd>{t.text}</dd></div>))}
              </dl>
            ) : (
              <p className="wu-note" data-up>Eligibility conditions and terms apply.</p>
            )}
          </div>

          <div className="wu-ref__stage" data-right>
            <span className="wu-ref__floor" aria-hidden="true" />
            <Tilt className="wu-ref__visual" max={9}>
              <div className="wu-shield">
                <svg className="wu-shield__svg" viewBox="0 0 300 340" aria-hidden="true">
                  <defs>
                    <linearGradient id="wuShEdge" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#FFFBA8" /><stop offset=".45" stopColor="#E2E205" /><stop offset="1" stopColor="#6d6d03" />
                    </linearGradient>
                    <linearGradient id="wuShFace" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#E2E205" stopOpacity=".26" /><stop offset=".55" stopColor="#141406" stopOpacity=".96" /><stop offset="1" stopColor="#050505" />
                    </linearGradient>
                    <clipPath id="wuShClip"><path d={SHIELD_IN} /></clipPath>
                  </defs>
                  <path className="wu-shield__halo" d={SHIELD_OUT} />
                  <path d={SHIELD_OUT} fill="url(#wuShEdge)" />
                  <path d={SHIELD_IN} fill="url(#wuShFace)" />
                  <g clipPath="url(#wuShClip)">
                    <path d="M46 70 L254 70" stroke="rgba(255,255,255,.14)" strokeWidth="1" />
                    <rect className="wu-shield__sweep" x="-120" y="0" width="70" height="340" fill="rgba(255,255,255,.13)" />
                  </g>
                  <path className="wu-shield__check" pathLength="1" d="M108 122 L138 152 L196 90" />
                </svg>
                <div className="wu-ref__num"><Count to={100} suffix="%" /><small>REFUND POLICY</small></div>
              </div>
              <span className="wu-ref__glare" />
            </Tilt>
          </div>
        </div>
      </section>

      {/* ============ 3. STRATEGIES ============ */}
      <section className="wu-sec wu-strat wu-alt">
        <div className="wu-wrap">
          <header className="wu-head">
            <h2 className="wu-h2" data-h><span>MASTER FIVE POWERFUL</span><span className="is-y">TRADING STRATEGIES</span></h2>
            <p className="wu-sub" data-up>LEARN DIFFERENT MARKET APPROACHES. DEVELOP YOUR OWN TRADING EDGE.</p>
          </header>

          <div className="wu-strat__grid">
            {STRATEGIES.map((s) => (
              <Tilt
                key={s.id}
                max={s.featured ? 5 : 8}
                className={`wu-sp wu-sp--${s.id} ${s.featured ? "is-feat" : ""} ${proprietary(s.id) ? "is-prop" : ""} ${active === s.id ? "is-active" : ""}`}
                onClick={() => setActive(active === s.id ? null : s.id)}
                role="button" tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(active === s.id ? null : s.id); } }}
                aria-pressed={active === s.id}
              >
                <div className="wu-sp__in">
                  <StratChart id={s.id} />
                  <span className="wu-sp__glare" />
                  <div className="wu-sp__top">
                    <span className="wu-sp__no">{String(s.id).padStart(2, "0")}</span>
                    {proprietary(s.id) && <span className="wu-tag">MENTOR-DEVELOPED</span>}
                  </div>
                  <div className="wu-sp__bot">
                    <h3 className="wu-sp__name">{s.name}</h3>
                    <i className="wu-sp__bar" />
                  </div>
                </div>
              </Tilt>
            ))}
          </div>

          {active && STRATEGY_INFO[active] && (
            <div className="wu-sp-info">
              <b>{String(active).padStart(2, "0")} · {STRATEGIES.find((s) => s.id === active).name}</b>
              <p>{STRATEGY_INFO[active]}</p>
            </div>
          )}

          <p className="wu-note wu-note--c" data-up>Chart visuals are illustrative only and do not represent trading results.</p>
          {PROPRIETARY_IDS.length > 0 && <p className="wu-legend" data-up><i /> Mentor-developed strategies are marked with a yellow tag.</p>}

          <div className="wu-built" data-up>
            <div className="wu-built__stats">
              <div><strong><Count to={3} /></strong><span>MENTOR-DEVELOPED PROPRIETARY STRATEGIES</span></div>
              <div><small>NEARLY</small><strong><Count to={3} /></strong><span>YEARS OF STRATEGY DEVELOPMENT</span></div>
            </div>
            <div className="wu-built__copy">
              <h3 className="wu-h3">BUILT THROUGH YEARS OF MARKET EXPERIENCE.</h3>
              <p>Three mentor-developed proprietary strategies, refined over nearly three years.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 4. THREE YEARS ============ */}
      <section className="wu-sec wu-years">
        <div className="wu-glow wu-glow--c" data-par="10" aria-hidden="true" />
        <div className="wu-years__bg" aria-hidden="true"><Candles kind="trend" seed={5} /></div>
        <div className="wu-wrap">
          <div className="wu-years__top">
            <div className="wu-big03" aria-hidden="true"><span>03</span></div>
            <div>
              <h2 className="wu-h2" data-h><span>THREE YEARS OF</span><span className="is-y">STRATEGY EVOLUTION</span></h2>
              <p className="wu-badge" data-up><Count to={3} /> YEARS OF DEVELOPMENT</p>
              <p className="wu-lead" data-up>
                Our mentors have dedicated nearly three years to developing and refining three proprietary trading strategies,
                bringing structured market knowledge and practical trading approaches into our educational programs.
              </p>
            </div>
          </div>
          <div className="wu-years__track">
            <div className="wu-years__line"><div className="wu-years__fill" /></div>
            {PHASES.map((p, i) => (
              <article className="wu-phase" key={p.n} data-up>
                <span className="wu-phase__node" />
                <Candles kind={["zigzag", "range", "trend"][i]} seed={70 + i * 9} />
                <p className="wu-phase__n">{p.n}</p>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 5. LIFELONG SUPPORT ============ */}
      <section className="wu-sec wu-alt wu-support">
        <div className="wu-wrap wu-split">
          <div data-left>
            <h2 className="wu-h2" data-h><span>YOUR MENTORS.</span><span className="is-y">BEYOND THE CLASSROOM.</span></h2>
            <p className="wu-badge" data-up>LIFELONG MENTOR SUPPORT</p>
            <p className="wu-lead" data-up>
              At ZONEX, learning does not end when a class finishes. Our students receive lifelong mentor support to help them
              continue learning, clarify doubts, and develop their trading knowledge.
            </p>
          </div>
          <div className="wu-chat" data-right aria-hidden="true">
            <div className="wu-chat__orbit"><span>∞</span></div>
            <div className="wu-chat__card">
              <div className="wu-chat__head"><i>{Icon.user}</i><b /><em /></div>
              <div className="wu-bub wu-bub--l"><u /><u /></div>
              <div className="wu-bub wu-bub--r"><u /><u /><u /></div>
              <div className="wu-bub wu-bub--l"><u /></div>
              <div className="wu-typing"><i /><i /><i /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 6. ONE-TO-ONE ============ */}
      <section className="wu-sec wu-one">
        <div className="wu-wrap wu-split wu-split--rev">
          <div className="wu-pair" data-left aria-hidden="true">
            <div className="wu-prof"><i>{Icon.user}</i><b>MENTOR</b><span /></div>
            <div className="wu-link"><em>1 : 1</em></div>
            <div className="wu-prof wu-prof--s"><i>{Icon.user}</i><b>STUDENT</b><span /></div>
          </div>
          <div data-right>
            <h2 className="wu-h2" data-h><span>PERSONAL ATTENTION.</span><span className="is-y">PERSONALIZED LEARNING.</span></h2>
            <p className="wu-badge" data-up>1-TO-1 MENTORSHIP</p>
            <p className="wu-lead" data-up>
              We provide personalized one-to-one classes, allowing students to learn directly with mentors and receive
              individual attention throughout their learning journey.
            </p>
          </div>
        </div>
      </section>

      {/* ============ 7. COMMUNITY ============ */}
      <section className="wu-sec wu-alt wu-comm">
        <div className="wu-wrap wu-split">
          <div data-left>
            <h2 className="wu-h2" data-h><span>YOU ARE NEVER</span><span className="is-y">LEARNING ALONE.</span></h2>
            <p className="wu-badge" data-up>EXCLUSIVE STUDENT COMMUNITY</p>
            <p className="wu-lead" data-up>
              ZONEX provides its own student community where learners can connect, share knowledge, discuss market concepts,
              and stay connected with fellow traders.
            </p>
          </div>
          <div className="wu-net" data-right>
            <svg viewBox="0 0 400 340" aria-hidden="true">
              {[[200,170,80,70],[200,170,320,80],[200,170,70,230],[200,170,330,250],[200,170,200,40],[200,170,200,305],[80,70,200,40],[320,80,200,40],[70,230,200,305],[330,250,200,305],[80,70,70,230],[320,80,330,250]].map((l, i) => (
                <line key={i} className="wu-net__l" style={{ "--d": `${i * 0.25}s` }} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />
              ))}
              {[[80,70],[320,80],[70,230],[330,250],[200,40],[200,305]].map((n, i) => (
                <g key={i} className="wu-net__n" style={{ "--d": `${i * 0.5}s` }}><circle cx={n[0]} cy={n[1]} r="16" className="wu-net__halo" /><circle cx={n[0]} cy={n[1]} r="7" /></g>
              ))}
              <circle cx="200" cy="170" r="30" className="wu-net__halo wu-net__halo--c" />
              <circle cx="200" cy="170" r="14" className="wu-net__core" />
            </svg>
            <span className="wu-float wu-float--a"><u /><u /></span>
            <span className="wu-float wu-float--b"><u /><u /><u /></span>
            <span className="wu-float wu-float--c"><u /></span>
          </div>
        </div>
      </section>

      {/* ============ 8. ONLINE + OFFLINE ============ */}
      <section className="wu-sec wu-flex">
        <div className="wu-wrap wu-split wu-split--rev">
          <div className="wu-globe" data-left>
            <svg viewBox="0 0 400 400" aria-hidden="true">
              <defs>
                <pattern id="wuDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#E2E205" opacity=".55" /></pattern>
                <clipPath id="wuClip"><circle cx="200" cy="200" r="170" /></clipPath>
                <radialGradient id="wuSphere" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#E2E205" stopOpacity=".16" /><stop offset="1" stopColor="#050505" stopOpacity="0" /></radialGradient>
              </defs>
              <circle cx="200" cy="200" r="170" fill="url(#wuSphere)" className="wu-globe__sphere" />
              <g clipPath="url(#wuClip)">
                <g fill="url(#wuDots)">
                  <path d="M70 120 Q110 90 160 110 Q190 130 170 170 Q140 190 110 170 Q70 160 70 120Z" />
                  <path d="M215 80 Q270 70 320 110 Q340 160 300 190 Q250 170 225 140Z" />
                  <path d="M235 205 Q290 200 320 250 Q300 320 255 300 Q225 260 235 205Z" />
                  <path d="M120 215 Q160 205 180 245 Q170 300 135 310 Q105 270 120 215Z" />
                </g>
                {[-110, -60, -10, 40, 90, 140].map((y, i) => (<ellipse key={i} cx="200" cy={200 + y * 0.9} rx="170" ry={Math.max(6, 22 - Math.abs(y) * 0.1)} className="wu-globe__lat" />))}
                {[0, 1, 2].map((i) => (<ellipse key={i} cx="200" cy="200" rx="170" ry="170" className="wu-globe__mer" style={{ "--d": `${i * -2.6}s` }} />))}
              </g>
              <circle cx="200" cy="200" r="170" className="wu-globe__edge" />
              {nodes.map((n, i) => (
                <g key={i} className={mode === "online" ? "is-live" : ""}>
                  <path className="wu-globe__arc" style={{ "--d": `${i * 0.3}s` }} d={`M${home.x} ${home.y} Q${(home.x + n[0]) / 2} ${Math.min(home.y, n[1]) - 60} ${n[0]} ${n[1]}`} />
                  <circle cx={n[0]} cy={n[1]} r="4.5" className="wu-globe__pt" />
                </g>
              ))}
              <circle cx={home.x} cy={home.y} r="16" className={`wu-globe__home ${mode === "offline" ? "is-pulse" : ""}`} />
              <circle cx={home.x} cy={home.y} r="6" className="wu-globe__homedot" />
            </svg>
            <div className="wu-globe__cap">Kerala, India</div>
          </div>
          <div data-right>
            <h2 className="wu-h2" data-h><span>LEARN ANYTIME.</span><span className="is-y">LEARN FROM ANYWHERE.</span></h2>
            <p className="wu-badge" data-up>ONLINE + OFFLINE LEARNING</p>
            <p className="wu-lead" data-up>
              At ZONEX, we provide both online and offline classes with flexible scheduling based on students' free time.
              Students can learn from anywhere in the world, with class timings arranged around their availability.
            </p>
            <div className="wu-tabs" role="tablist" data-up>
              <button role="tab" aria-selected={mode === "online"} className={mode === "online" ? "is-on" : ""} onClick={() => setMode("online")}>{Icon.laptop}<span>Online classes</span></button>
              <button role="tab" aria-selected={mode === "offline"} className={mode === "offline" ? "is-on" : ""} onClick={() => setMode("offline")}>{Icon.room}<span>Offline classes</span></button>
            </div>
            <ul className="wu-chips" data-up>{HIGHLIGHTS.map((h) => (<li key={h}>{h}</li>))}</ul>
            <p className="wu-note" data-up>Class timings are scheduled according to student availability and mentor scheduling.</p>
          </div>
        </div>
      </section>

      {/* ============ 9. CERTIFICATE ============ */}
      <section className="wu-sec wu-alt wu-cert">
        <MarketCanvas candles={false} dots={26} />
        <div className="wu-wrap wu-split">
          <div data-left>
            <h2 className="wu-h2" data-h><span>RECOGNIZE YOUR</span><span className="is-y">LEARNING JOURNEY.</span></h2>
            <p className="wu-badge" data-up>ICEEDS CERTIFICATE</p>
            <p className="wu-lead" data-up>
              ZONEX provides ICEEDS certificates to students upon successful completion of the applicable program.
            </p>
          </div>
          <Tilt className="wu-cert__stage" max={12} data-right>
            <div className="wu-cert__frame">
              {CERT_IMAGE ? (
                <img src={CERT_IMAGE} alt="ICEEDS certificate" loading="lazy" />
              ) : (
                <div className="wu-cert__ph">
                  <span className="wu-cert__rule" />
                  <b>ICEEDS CERTIFICATE</b>
                  <small>Awarded upon successful completion of the applicable program</small>
                  <span className="wu-cert__rule" />
                </div>
              )}
              <span className="wu-cert__shine" />
            </div>
          </Tilt>
        </div>
      </section>

      {/* ============ 10. FUNDED ============ */}
      <section className="wu-sec wu-fund">
        <div className="wu-glow wu-glow--r" data-par="-10" aria-hidden="true" />
        <div className="wu-wrap wu-split wu-split--rev">
          <div className="wu-dash" data-left aria-hidden="true">
            <div className="wu-dash__bar"><i /><i /><i /></div>
            <svg viewBox="0 0 300 120" className="wu-dash__chart">
              <defs><linearGradient id="wuFund" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E2E205" stopOpacity=".3" /><stop offset="1" stopColor="#E2E205" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 100 L40 86 L80 92 L120 62 L160 70 L200 38 L240 46 L300 12 L300 120 L0 120Z" fill="url(#wuFund)" />
              <path className="wu-draw wu-dash__line" pathLength="1" d="M0 100 L40 86 L80 92 L120 62 L160 70 L200 38 L240 46 L300 12" />
            </svg>
            <div className="wu-dash__bars">{[40, 62, 48, 74, 58, 86, 70].map((v, i) => (<span key={i} style={{ "--h": `${v}%`, "--i": i }} />))}</div>
            {FUNDED_FIGURES.length > 0 && (
              <div className="wu-dash__figs">{FUNDED_FIGURES.map((f) => (<div key={f.label}><strong><Count to={f.value} prefix={f.prefix || ""} suffix={f.suffix || ""} /></strong><span>{f.label}</span></div>))}</div>
            )}
          </div>
          <div data-right>
            <h2 className="wu-h2" data-h><span>TAKE YOUR TRADING</span><span className="is-y">KNOWLEDGE FURTHER.</span></h2>
            <p className="wu-badge" data-up>FUNDED ACCOUNT OPPORTUNITIES</p>
            <p className="wu-lead" data-up>
              ZONEX provides funded account opportunities to help eligible students explore funded trading programs and
              understand the opportunities available in the trading industry.
            </p>
            <p className="wu-note" data-up>
              Funded account opportunities are subject to eligibility and program conditions. Funding, account approval,
              profits, or returns are not guaranteed. Dashboard visual is illustrative only.
            </p>
          </div>
        </div>
      </section>

      {/* ============ 11. FEATURES SHOWCASE ============ */}
      <section className="wu-sec wu-alt wu-feat">
        <div className="wu-wrap">
          <header className="wu-head wu-head--c">
            <h2 className="wu-h2" data-h><span>A COMPLETE</span><span className="is-y">LEARNING FOUNDATION</span></h2>
          </header>
          <div className="wu-feat__stage">
            <svg className="wu-feat__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {[[50,42,20,14],[50,42,80,14],[50,42,20,58],[50,42,80,58],[50,42,50,92]].map((l, i) => (
                <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} style={{ "--d": `${i * 0.4}s` }} />
              ))}
            </svg>
            <div className="wu-feat__core" aria-hidden="true">
              <i className="wu-orb wu-orb--1" /><i className="wu-orb wu-orb--2" /><i className="wu-orb wu-orb--3" />
              <Candles kind="trend" seed={88} />
            </div>
            {FEATURES.map((f) => (
              <article className={`wu-feat__card wu-feat__card--${f.k}`} key={f.k}>
                <span className="wu-feat__k">{f.k}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 12. FINAL ============ */}
     
    </main>
  );
}