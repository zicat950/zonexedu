import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Profit.css";

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
   P&L DATA  –  same format as your original list.
   Paths are built automatically:
     video -> /Videos/<fileName>
     image -> /image/<fileName>
   To add a new statement later, just add one line here.
   Optional: add  show: false  to hide an item without deleting it.
   ========================================================================== */
const content = [
  { type: 'video', fileName: 'video6.mp4', title: '28 WEEK P&L' },
  { type: 'video', fileName: 'video4.mp4', title: '6 MONTH P&L' },
  { type: 'video', fileName: 'video3.mp4', title: 'Valetax 1 WEEK P&L' },
  { type: 'video', fileName: 'video4.mp4', title: 'NFP DAY' },
  { type: 'video', fileName: 'video1.mp4', title: '3 MONTH P&L' },
  { type: 'video', fileName: 'video2.mp4', title: 'SMALL ACCOUNT FLIP' },
  { type: 'image', fileName: 'photo99.png', title: '1 YEAR P&L' },
  { type: 'image', fileName: 'photo98.png', title: '1 WEEK PROFIT' },
];

const pathFor = (item) =>
  item.type === 'video' ? `/Videos/${item.fileName}` : `/image/${item.fileName}`;

const PNL_SECTIONS = content
  .filter((c) => c.show !== false)
  .map((c, i) => ({ ...c, id: `pnl-${i}`, src: pathFor(c) }));

const HOME_ROUTE = "/";

/* ------------------------------ icons ------------------------------------ */
const Svg = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const Zoom = () => <Svg><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3M11 8v6M8 11h6" /></Svg>;
const Plus = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
const Minus = () => <Svg><path d="M5 12h14" /></Svg>;
const Close = () => <Svg><path d="M18 6 6 18M6 6l12 12" /></Svg>;
const Reset = () => <Svg><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></Svg>;

/* --------------------------- hero background ----------------------------- */
function HeroCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, vis = true, step = 34, off = 0, candles = [], parts = [];
    const mk = (p) => {
      const o = p ? p.c : 0.5;
      const cl = Math.min(0.9, Math.max(0.15, o + (Math.random() - 0.46) * 0.14));
      return { o, c: cl, h: Math.max(o, cl) + Math.random() * 0.05, l: Math.min(o, cl) - Math.random() * 0.05 };
    };
    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = w < 600 ? 22 : 34;
      candles = [];
      for (let i = 0; i < Math.ceil(w / step) + 3; i++) candles.push(mk(candles[i - 1]));
      parts = Array.from({ length: w < 600 ? 26 : 56 }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.5 + 0.4,
        v: Math.random() * 0.3 + 0.08, a: Math.random() * 0.5 + 0.2,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const top = h * 0.2, span = h * 0.6, bw = step * 0.46;
      const y = (v) => top + (1 - v) * span;
      candles.forEach((k, i) => {
        const x = i * step - off;
        ctx.strokeStyle = "rgba(226,226,5,.4)"; ctx.fillStyle = "rgba(226,226,5,.28)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y(k.h)); ctx.lineTo(x, y(k.l)); ctx.stroke();
        const by = y(Math.max(k.o, k.c)), bh = Math.max(2, Math.abs(y(k.o) - y(k.c)));
        k.c >= k.o ? ctx.fillRect(x - bw / 2, by, bw, bh) : ctx.strokeRect(x - bw / 2, by, bw, bh);
      });
      parts.forEach((p) => { ctx.fillStyle = `rgba(226,226,5,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); });
    };
    const tick = () => {
      if (vis) {
        off += 0.3;
        if (off >= step) { off -= step; candles.shift(); candles.push(mk(candles[candles.length - 1])); }
        parts.forEach((p) => { p.y -= p.v; if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; } });
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    setup(); draw();
    if (!reduce) raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting)); io.observe(c);
    let t; const rs = () => { clearTimeout(t); t = setTimeout(() => { setup(); draw(); }, 150); };
    window.addEventListener("resize", rs);
    return () => { cancelAnimationFrame(raf); io.disconnect(); clearTimeout(t); window.removeEventListener("resize", rs); };
  }, []);
  return <canvas ref={ref} className="pf-canvas" aria-hidden="true" />;
}

/* --------------------------- image viewer -------------------------------- */
function Viewer({ item, onClose }) {
  const overlay = useRef(null);
  const wrap = useRef(null);
  const stage = useRef(null);
  const img = useRef(null);
  const closing = useRef(false);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const [v, setV] = useState(view.current);
  const [smooth, setSmooth] = useState(false);
  const ptrs = useRef(new Map());
  const pinch = useRef(null);
  const tap = useRef({ t: 0, moved: false, startTarget: null });

  const clamp = useCallback((n) => {
    const s = Math.min(6, Math.max(1, n.s));
    if (s === 1) return { s, x: 0, y: 0 };
    const st = stage.current, im = img.current;
    const bx = Math.max(0, (s * im.offsetWidth - st.clientWidth) / 2) + 40;
    const by = Math.max(0, (s * im.offsetHeight - st.clientHeight) / 2) + 40;
    return { s, x: Math.min(bx, Math.max(-bx, n.x)), y: Math.min(by, Math.max(-by, n.y)) };
  }, []);
  const apply = useCallback((n, animate = false) => {
    setSmooth(animate);
    view.current = clamp(n);
    setV(view.current);
  }, [clamp]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    gsap.to(wrap.current, { scale: 0.9, y: 20, opacity: 0, duration: 0.28, ease: "power2.in" });
    gsap.to(overlay.current, { opacity: 0, duration: 0.3, onComplete: onClose });
  }, [onClose]);

  useLayoutEffect(() => {
    gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    gsap.fromTo(wrap.current, { scale: 0.86, y: 40, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: "power3.out" });
    gsap.from(".pf-vbar", { y: -20, opacity: 0, duration: 0.5, delay: 0.15 });
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "+" || e.key === "=") apply({ ...view.current, s: view.current.s * 1.25 }, true);
      if (e.key === "-") apply({ ...view.current, s: view.current.s / 1.25 }, true);
      if (e.key === "0") apply({ s: 1, x: 0, y: 0 }, true);
    };
    const wheel = (e) => {
      e.preventDefault();
      apply({ ...view.current, s: view.current.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12) });
    };
    window.addEventListener("keydown", key);
    const st = stage.current;
    st.addEventListener("wheel", wheel, { passive: false });
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
      st.removeEventListener("wheel", wheel);
    };
  }, [apply, close]);

  const dist = () => {
    const [a, b] = [...ptrs.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const down = (e) => {
    stage.current.setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.current.size === 1) tap.current = { ...tap.current, moved: false, startTarget: e.target };
    if (ptrs.current.size === 2) pinch.current = { d: dist(), s: view.current.s };
  };
  const move = (e) => {
    const p = ptrs.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (Math.abs(dx) + Math.abs(dy) > 2) tap.current.moved = true;
    if (ptrs.current.size === 2 && pinch.current) {
      apply({ ...view.current, s: pinch.current.s * (dist() / pinch.current.d) });
    } else if (ptrs.current.size === 1 && view.current.s > 1) {
      apply({ s: view.current.s, x: view.current.x + dx, y: view.current.y + dy });
    }
  };
  const up = (e) => {
    const wasOne = ptrs.current.size === 1;
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size < 2) pinch.current = null;
    if (!wasOne || tap.current.moved) return;
    const now = Date.now();
    const onImg = tap.current.startTarget === img.current;
    if (onImg && now - tap.current.t < 300) {
      apply(view.current.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.6, x: 0, y: 0 }, true);
      tap.current.t = 0;
    } else {
      tap.current.t = now;
      if (!onImg) close(); // tap on empty backdrop closes
    }
  };

  return (
    <div className="pf-viewer" ref={overlay} role="dialog" aria-modal="true" aria-label={`${item.title} full screen`}>
      <div className="pf-vbar">
        <span className="pf-vtitle">{item.title}</span>
        <div className="pf-vtools">
          <button type="button" onClick={() => apply({ ...view.current, s: view.current.s / 1.4 }, true)} aria-label="Zoom out"><Minus /></button>
          <span className="pf-vzoom">{Math.round(v.s * 100)}%</span>
          <button type="button" onClick={() => apply({ ...view.current, s: view.current.s * 1.4 }, true)} aria-label="Zoom in"><Plus /></button>
          <button type="button" onClick={() => apply({ s: 1, x: 0, y: 0 }, true)} aria-label="Reset zoom"><Reset /></button>
          <button type="button" className="pf-vclose" onClick={close} aria-label="Close viewer" autoFocus><Close /></button>
        </div>
      </div>
      <div
        className="pf-vstage" ref={stage}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        <div className="pf-vwrap" ref={wrap}>
          <img
            ref={img} src={item.src} alt={item.title} draggable="false"
            className={`pf-vimg ${v.s > 1 ? "is-zoomed" : ""}`}
            style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})`, transition: smooth ? "transform .28s cubic-bezier(.2,.8,.2,1)" : "none" }}
          />
        </div>
      </div>
      <p className="pf-vhint">Pinch or scroll to zoom · drag to move · double-tap to zoom · Esc to close</p>
    </div>
  );
}

/* ------------------------ reusable P&L showcase -------------------------- */
function Showcase({ item, index, onOpen }) {
  const ref = useRef(null);
  const tilt = (e) => {
    if (window.matchMedia("(hover: none)").matches) return;
    const el = ref.current, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 4}deg`);
  };
  const untilt = () => {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <article className="pf-show" ref={ref} onMouseMove={tilt} onMouseLeave={untilt}>
      <header className="pf-show-head">
        <span className="pf-show-n">{String(index + 1).padStart(2, "0")}</span>
        <h2 className="pf-show-title">{item.title}</h2>
      </header>

      {item.type === "video" ? (
        <div className="pf-media">
          <video className="pf-video" controls controlsList="nodownload" preload="metadata" playsInline>
            <source src={item.src} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      ) : (
        <button type="button" className="pf-shot" onClick={() => onOpen(item)} aria-label={`Open ${item.title} full screen`}>
          <img src={item.src} alt={item.title} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
          <span className="pf-shot-badge"><Zoom /> TAP TO ZOOM</span>
        </button>
      )}
    </article>
  );
}

/* -------------------------------- page ----------------------------------- */
export default function Profit() {
  const root = useRef(null);
  const [active, setActive] = useState(null);
  const sections = PNL_SECTIONS;

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".pf-eyebrow", { y: 20, opacity: 0, duration: 0.8 })
        .from(".pf-line > span", { yPercent: 115, duration: 1.1, stagger: 0.14 }, "-=0.4")
        .from(".pf-hero-desc", { y: 30, opacity: 0, duration: 0.9 }, "-=0.6");

      gsap.utils.toArray(".pf-show").forEach((el, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%" } });
        tl.from(el, { y: 80, opacity: 0, duration: 0.9, ease: "power3.out", delay: (i % 3) * 0.08 })
          .from(el.querySelector(".pf-shot, .pf-media"), {
            clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath",
          }, "-=0.5");
      });

      gsap.from(".pf-note, .pf-back", {
        y: 30, opacity: 0, duration: 0.8, stagger: 0.12,
        scrollTrigger: { trigger: ".pf-note", start: "top 92%" },
      });
      gsap.to(".pf-trend path", {
        strokeDashoffset: 0, duration: 3, ease: "power2.inOut", stagger: 0.4,
        scrollTrigger: { trigger: ".pf-stage", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="profit-page" ref={root}>
      {/* HERO */}
      <section className="pf-hero">
        <div className="pf-grid-bg" aria-hidden="true" />
        <HeroCanvas />
        <div className="pf-glow pf-glow--a" aria-hidden="true" />
        <div className="pf-glow pf-glow--b" aria-hidden="true" />
        <div className="pf-hero-inner">
          <p className="pf-eyebrow"><i /> ZONEX TRADING PERFORMANCE</p>
          <h1 className="pf-hero-title">
            <span className="pf-line"><span>REAL <em>TRADES.</em></span></span>
            <span className="pf-line"><span>REAL <em>RESULTS.</em></span></span>
            <span className="pf-line pf-line--sm"><span>TRANSPARENT PERFORMANCE.</span></span>
          </h1>
          <p className="pf-hero-desc">
            Explore actual trading performance records and P&amp;L statements shared by ZONEX.
          </p>
        </div>
        <div className="pf-scroll" aria-hidden="true"><i /></div>
      </section>

      {/* SHOWCASES */}
      <section className="pf-stage">
        <div className="pf-bg" aria-hidden="true">
          <div className="pf-grid-bg pf-grid-bg--soft" />
          <svg className="pf-trend" viewBox="0 0 1200 800" preserveAspectRatio="none">
            <path pathLength="1" d="M0 640 L140 560 L260 600 L400 440 L520 490 L660 300 L780 360 L920 180 L1040 240 L1200 80" />
            <path pathLength="1" d="M0 740 L180 690 L320 710 L480 600 L640 640 L800 520 L960 560 L1200 420" />
          </svg>
        </div>

        <div className="pf-wrap">
          <div className={`pf-list ${sections.length === 1 ? "is-single" : ""}`}>
            {sections.map((s, i) => (
              <Showcase key={s.id} item={s} index={i} onOpen={setActive} />
            ))}
          </div>

          {/* DISCLAIMER */}
          <aside className="pf-note">
            <h2>TRADING RISK DISCLOSURE</h2>
            <p>
              Trading in financial markets involves risk. Past trading performance does not guarantee
              future results. The P&amp;L records displayed are historical performance examples and should
              not be interpreted as guaranteed future returns.
            </p>
          </aside>

          {/* BACK */}
          <div className="pf-back-wrap">
            <Link to={HOME_ROUTE} className="pf-back">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </section>

      {active && <Viewer item={active} onClose={() => setActive(null)} />}
    </div>
  );
}