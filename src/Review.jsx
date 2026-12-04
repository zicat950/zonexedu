import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Review.css";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ================================================================== */
/*  CONFIGURATION — edit this block only                               */
/* ================================================================== */

/* STEP 1 — import your REAL video files from src/assets.
   Change the file names/path below to match your project exactly.
   (This file is assumed to live in src/pages/ — adjust "../assets/" if not.) */
import studentVideo1 from "./assets/review1.mp4";
import studentVideo2 from "./assets/review2.mp4";

/* STEP 2 — the reusable video list.
   To add a 3rd / 4th / 5th video: import it above and add ONE more entry here.
   The layout adjusts automatically.
     id     – unique string
     src    – imported video file
     poster – optional imported image (leave null to use the video's own first frame)
     label  – optional; if null it becomes "STUDENT EXPERIENCE 01", "02", … automatically */
const VIDEOS = [
  { id: "student-01", src: studentVideo1, poster: null, label: null },
  { id: "student-02", src: studentVideo2, poster: null, label: null },
];

/* Set to false (or delete the <ComingSoon /> line) once you have enough real videos. */
const SHOW_COMING_SOON = true;

/* Existing website routes for the closing buttons */
const ROUTES = { courses: "/courses", contact: "/contact" };

const FEATURES = [
  { n: "01", title: "STRATEGY-BASED LEARNING", text: "Explore structured approaches to understanding financial markets." },
  { n: "02", title: "PERSONALIZED MENTORSHIP", text: "Learn with guidance and support from trading mentors." },
  { n: "03", title: "PRACTICAL MARKET KNOWLEDGE", text: "Develop an understanding of market movements and trading concepts." },
  { n: "04", title: "CONTINUOUS LEARNING SUPPORT", text: "Continue developing your knowledge with ongoing educational support." },
];

/* ================================================================== */
/*  Helpers                                                            */
/* ================================================================== */

const pad = (n) => String(n).padStart(2, "0");
const labelOf = (v, i) => v.label || `STUDENT EXPERIENCE ${pad(i + 1)}`;
const fmt = (s) => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

/* Tilt: OUTER takes layout + GSAP entrance; INNER takes the 3D tilt (no transform clashes) */
function Tilt({ className = "", max = 7, children, ...rest }) {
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
    <div className={`rv-tilt ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>
      <div ref={inner} className="rv-tilt__in">{children}</div>
    </div>
  );
}

/* Candles + particles canvas (hero & final) */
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
  return <canvas ref={ref} className="rv-canvas" aria-hidden="true" />;
}

const PlayIcon = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" /></svg>);
const PauseIcon = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1" /><rect x="13.8" y="5" width="4.2" height="14" rx="1" /></svg>);
const VolIcon = ({ muted }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="is-stroke">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
    {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}
  </svg>
);
const FsIcon = () => (<svg viewBox="0 0 24 24" aria-hidden="true" className="is-stroke"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
const CloseIcon = () => (<svg viewBox="0 0 24 24" aria-hidden="true" className="is-stroke"><path d="M5 5l14 14M19 5L5 19" /></svg>);

const FeatIcons = [
  /* strategy — chart */
  <svg viewBox="0 0 48 48" key="a" aria-hidden="true"><path className="rv-ic" pathLength="1" d="M5 38 L15 26 L23 31 L33 15 L43 9" /><path className="rv-ic" pathLength="1" d="M5 43h38M5 5v38" /></svg>,
  /* mentorship — person + guidance */
  <svg viewBox="0 0 48 48" key="b" aria-hidden="true"><circle className="rv-ic" pathLength="1" cx="19" cy="15" r="7" /><path className="rv-ic" pathLength="1" d="M6 41c1.5-8 7-12 13-12s11.500 4 13 12" /><path className="rv-ic" pathLength="1" d="M33 9h10v8h-4l-3 3v-3h-3z" /></svg>,
  /* practical — candles */
  <svg viewBox="0 0 48 48" key="c" aria-hidden="true"><path className="rv-ic" pathLength="1" d="M12 6v36M24 10v30M36 4v34" /><rect className="rv-ic" pathLength="1" x="8" y="16" width="8" height="14" rx="1" /><rect className="rv-ic" pathLength="1" x="20" y="20" width="8" height="12" rx="1" /><rect className="rv-ic" pathLength="1" x="32" y="12" width="8" height="16" rx="1" /></svg>,
  /* continuous — loop */
  <svg viewBox="0 0 48 48" key="d" aria-hidden="true"><path className="rv-ic" pathLength="1" d="M40 20a16 16 0 0 0-29-6M8 28a16 16 0 0 0 29 6" /><path className="rv-ic" pathLength="1" d="M41 9v11H30M7 39V28h11" /></svg>,
];

/* ================================================================== */
/*  Lazy video thumbnail (first frame via #t, loaded only near view)   */
/* ================================================================== */
function Thumb({ src, poster }) {
  const box = useRef(null);
  const [on, setOn] = useState(false);
  const [fail, setFail] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="rv-thumb">
      {poster && <img src={poster} alt="" loading="lazy" />}
      {on && !fail && !poster && (
        <video src={`${src}#t=0.6`} muted playsInline preload="metadata" tabIndex={-1} aria-hidden="true" onError={() => setFail(true)} />
      )}
      {fail && <span className="rv-thumb__fail">Video preview unavailable</span>}
    </div>
  );
}

/* ================================================================== */
/*  Premium video player modal                                         */
/* ================================================================== */
function Player({ video, label, onClose }) {
  const wrap = useRef(null), vid = useRef(null), panel = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(1);
  const [muted, setMuted] = useState(false);
  const [wait, setWait] = useState(true);
  const [err, setErr] = useState(false);
  const closing = useRef(false);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (vid.current) vid.current.pause();
    gsap.to(panel.current, { y: 30, scale: 0.96, opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(wrap.current, { opacity: 0, duration: 0.35, delay: 0.05, onComplete: onClose });
  }, [onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    gsap.fromTo(wrap.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    gsap.fromTo(panel.current, { y: 40, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "power3.out" });
    const p = vid.current && vid.current.play();
    if (p && p.catch) p.catch(() => setPlaying(false));
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [close]);

  const toggle = () => {
    const v = vid.current; if (!v) return;
    if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  };
  const seek = (e) => { const v = vid.current; if (v) v.currentTime = parseFloat(e.target.value); };
  const setVolume = (e) => {
    const v = vid.current, val = parseFloat(e.target.value); if (!v) return;
    v.volume = val; v.muted = val === 0; setVol(val); setMuted(val === 0);
  };
  const mute = () => { const v = vid.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); };
  const full = () => {
    const v = vid.current, box = panel.current; if (!v) return;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (box.requestFullscreen) box.requestFullscreen().catch(() => v.webkitEnterFullscreen && v.webkitEnterFullscreen());
    else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); /* iOS Safari */
  };

  return (
    <div className="rv-modal" ref={wrap} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => { if (e.target === wrap.current || e.target.dataset.bd) close(); }}>
      <div className="rv-modal__panel" ref={panel}>
        <div className="rv-modal__bar">
          <span className="rv-modal__label">{label}</span>
          <button className="rv-ico" onClick={close} aria-label="Close video"><CloseIcon /></button>
        </div>
        <div className="rv-modal__stage" data-bd="1">
          {err ? (
            <div className="rv-modal__err"><b>This video can't be played on this device.</b><span>Please try again or use a different browser.</span></div>
          ) : (
            <video
              ref={vid} src={video.src} poster={video.poster || undefined}
              preload="metadata" playsInline controlsList="nodownload"
              onClick={toggle}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => setCur(e.target.currentTime)}
              onLoadedMetadata={(e) => { setDur(e.target.duration); setWait(false); }}
              onWaiting={() => setWait(true)} onCanPlay={() => setWait(false)} onPlaying={() => setWait(false)}
              onEnded={() => setPlaying(false)}
              onError={() => setErr(true)}
            />
          )}
          {wait && !err && <span className="rv-spin" aria-hidden="true" />}
          {!playing && !err && !wait && <button className="rv-modal__big" onClick={toggle} aria-label="Play"><PlayIcon /></button>}
        </div>
        {!err && (
          <div className="rv-ctrl">
            <input className="rv-seek" type="range" min="0" max={dur || 0} step="0.1" value={cur} onChange={seek} aria-label="Video progress" style={{ "--p": dur ? `${(cur / dur) * 100}%` : "0%" }} />
            <div className="rv-ctrl__row">
              <button className="rv-ico" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <PauseIcon /> : <PlayIcon />}</button>
              <span className="rv-time">{fmt(cur)} / {fmt(dur)}</span>
              <span className="rv-spacer" />
              <button className="rv-ico" onClick={mute} aria-label={muted ? "Unmute" : "Mute"}><VolIcon muted={muted || vol === 0} /></button>
              <input className="rv-vol" type="range" min="0" max="1" step="0.05" value={muted ? 0 : vol} onChange={setVolume} aria-label="Volume" style={{ "--p": `${(muted ? 0 : vol) * 100}%` }} />
              <button className="rv-ico" onClick={full} aria-label="Full screen"><FsIcon /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Coming-soon gallery (delete this component + its usage to remove) */
/* ================================================================== */
function ComingSoon() {
  return (
    <section className="rv-sec rv-soon">
      <div className="rv-soon__frames" aria-hidden="true">
        {[0, 1, 2].map((i) => (<span key={i} className="rv-frame" style={{ "--i": i }}><i><PlayIcon /></i></span>))}
      </div>
      <div className="rv-wrap rv-soon__inner">
        <h2 className="rv-h2" data-h><span className="is-y">MORE STUDENT STORIES</span><span>COMING SOON.</span></h2>
        <p className="rv-lead" data-up>Every journey has a story. More ZONEX student experiences will be featured here.</p>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  Page                                                               */
/* ================================================================== */
export default function Review() {
  const root = useRef(null);
  const [open, setOpen] = useState(null); /* index of the video being played */
  const n = VIDEOS.length;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduce) {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.from(".rv-hero__kicker", { y: 16, opacity: 0, duration: 0.7 })
          .from(".rv-hero__l1", { yPercent: 110, duration: 1 }, "-=0.4")
          .from(".rv-hero__l2", { yPercent: 110, duration: 1 }, "-=0.8")
          .from(".rv-hero__text", { y: 24, opacity: 0, duration: 0.8 }, "-=0.6")
          .from(".rv-hero__pill, .rv-hero__btn", { y: 16, opacity: 0, duration: 0.6, stagger: 0.1 }, "-=0.5");

        gsap.utils.toArray("[data-h]").forEach((el) => {
          gsap.from(el.children, { y: 34, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
        });
        gsap.utils.toArray("[data-up]").forEach((el, i) => {
          gsap.from(el, { y: 36, opacity: 0, duration: 0.8, delay: (i % 3) * 0.06, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
        });

        /* Video cards: staggered entrance + thumbnail reveal */
        gsap.utils.toArray(".rv-card").forEach((el, i) => {
          const st = { trigger: el, start: "top 90%", once: true };
          gsap.from(el, { y: 70, opacity: 0, scale: 0.96, duration: 1, delay: (i % 2) * 0.12, ease: "power3.out", scrollTrigger: st });
          gsap.from(el.querySelector(".rv-thumb"), { clipPath: "inset(0 0 100% 0)", duration: 1.1, delay: 0.2, ease: "power4.inOut", scrollTrigger: st });
        });

        /* Feature cards */
        gsap.utils.toArray(".rv-feat").forEach((el, i) => {
          const st = { trigger: el, start: "top 92%", once: true };
          gsap.from(el, { y: 50, opacity: 0, duration: 0.85, delay: (i % 2) * 0.1, ease: "power3.out", scrollTrigger: st });
          gsap.fromTo(el.querySelectorAll(".rv-ic"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, delay: 0.3, stagger: 0.12, ease: "power2.inOut", scrollTrigger: st });
        });

        /* Coming soon frames */
        gsap.from(".rv-frame", { y: 40, opacity: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".rv-soon", start: "top 80%", once: true } });

        /* Final chart line */
        gsap.fromTo(".rv-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", scrollTrigger: { trigger: ".rv-final", start: "top 75%", once: true } });
        gsap.from(".rv-line-area", { opacity: 0, duration: 2, delay: 0.6, scrollTrigger: { trigger: ".rv-final", start: "top 75%", once: true } });

        /* Parallax glows */
        gsap.utils.toArray("[data-par]").forEach((el) => {
          gsap.to(el, { yPercent: parseFloat(el.dataset.par), ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    }, root);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t = setTimeout(refresh, 400);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    return () => { clearTimeout(t); window.removeEventListener("load", refresh); ctx.revert(); };
  }, []);

  const activate = (i) => (e) => {
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault(); setOpen(i);
  };

  return (
    <main className="rv" ref={root}>
      {/* ============ 1. HERO ============ */}
      <section className="rv-hero">
        <div className="rv-hero__glow" aria-hidden="true" />
        <MarketCanvas candles dots={44} />
        <div className="rv-hero__inner">
          <p className="rv-hero__kicker">REAL STORIES. REAL EXPERIENCES.</p>
          <h1 className="rv-hero__title">
            <span className="rv-mask"><span className="rv-hero__l1">HEAR IT FROM</span></span>
            <span className="rv-mask"><span className="rv-hero__l2">OUR <em>STUDENTS.</em></span></span>
          </h1>
          <p className="rv-hero__text">
            Discover the experiences of students who have been part of the ZONEX trading education journey.
            Watch their stories and hear about their learning experiences.
          </p>
          <p className="rv-hero__pill"><i /> REAL STUDENT VIDEO EXPERIENCES</p>
          <a className="rv-hero__btn" href="#rv-videos" onClick={(e) => { e.preventDefault(); const el = document.getElementById("rv-videos"); if (el) el.scrollIntoView({ behavior: "smooth" }); }}>
            <span>WATCH THE STORIES</span><b aria-hidden="true">↓</b>
          </a>
        </div>
      </section>

      {/* ============ 2–3. FEATURED VIDEOS ============ */}
      <section className="rv-sec rv-vids rv-alt" id="rv-videos">
        <div className="rv-glow rv-glow--r" data-par="-12" aria-hidden="true" />
        <div className="rv-wrap">
          <header className="rv-head">
            <h2 className="rv-h2" data-h><span>STUDENT VOICES.</span><span className="is-y">REAL EXPERIENCES.</span></h2>
            <p className="rv-lead" data-up>Every learning journey is different. Explore genuine experiences shared by our students.</p>
          </header>

          <div className="rv-grid" data-n={n > 3 ? "many" : n}>
            {VIDEOS.map((v, i) => (
              <Tilt
                key={v.id}
                max={i === 0 ? 4 : 6}
                className={`rv-card ${i === 0 ? "is-feat" : ""}`}
                role="button" tabIndex={0}
                aria-label={`Play ${labelOf(v, i)}`}
                onClick={activate(i)} onKeyDown={activate(i)}
              >
                <div className="rv-card__in">
                  <div className="rv-card__media">
                    <Thumb src={v.src} poster={v.poster} />
                    <span className="rv-card__shade" />
                    <span className="rv-card__glare" />
                    <span className="rv-play" aria-hidden="true"><i /><PlayIcon /></span>
                    <span className="rv-card__dur">▶ WATCH</span>
                  </div>
                  <div className="rv-card__meta">
                    <span className="rv-card__no">{pad(i + 1)}</span>
                    <div>
                      <h3 className="rv-card__title">{labelOf(v, i)}</h3>
                      {i === 0 && <p className="rv-card__tag">FEATURED EXPERIENCE</p>}
                    </div>
                    <span className="rv-card__arrow" aria-hidden="true">→</span>
                  </div>
                </div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 5. LEARNING EXPERIENCE ============ */}
      <section className="rv-sec rv-exp">
        <div className="rv-glow rv-glow--c" data-par="10" aria-hidden="true" />
        <div className="rv-wrap">
          <header className="rv-head rv-head--c">
            <h2 className="rv-h2" data-h><span>MORE THAN JUST</span><span className="is-y">LEARNING TRADING.</span></h2>
          </header>
          <div className="rv-feats">
            {FEATURES.map((f, i) => (
              <Tilt key={f.n} max={8} className="rv-feat">
                <div className="rv-feat__in">
                  <span className="rv-feat__ic">{FeatIcons[i]}</span>
                  <span className="rv-feat__n">{f.n}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <span className="rv-feat__glare" />
                </div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 6. COMING SOON (removable) ============ */}
      {SHOW_COMING_SOON && <ComingSoon />}

      {/* ============ 7. FINAL CTA ============ */}
      <section className="rv-final">
        <MarketCanvas candles dots={26} />
        <svg className="rv-chart" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="rvArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E2E205" stopOpacity=".22" /><stop offset="1" stopColor="#E2E205" stopOpacity="0" /></linearGradient>
          </defs>
          <path className="rv-line-area" d="M0 260 L110 230 L200 245 L320 190 L430 205 L560 140 L670 160 L800 90 L910 110 L1040 40 L1200 20 L1200 300 L0 300Z" fill="url(#rvArea)" />
          <path className="rv-line" pathLength="1" d="M0 260 L110 230 L200 245 L320 190 L430 205 L560 140 L670 160 L800 90 L910 110 L1040 40 L1200 20" />
        </svg>
        <div className="rv-final__glow" aria-hidden="true" />
        <div className="rv-wrap rv-final__inner">
          <h2 className="rv-h2" data-h><span>YOUR TRADING JOURNEY</span><span className="is-y">COULD BE THE NEXT STORY.</span></h2>
          <p className="rv-lead" data-up>Start your learning journey with ZONEX and become part of our growing trading education community.</p>
          <div className="rv-btns" data-up>
            <Link to={ROUTES.courses} className="rv-btn"><span>EXPLORE OUR COURSES</span><b aria-hidden="true">→</b></Link>
            <Link to={ROUTES.contact} className="rv-btn rv-btn--o"><span>CONTACT ZONEX</span><b aria-hidden="true">→</b></Link>
          </div>
        </div>
      </section>

      {open !== null && VIDEOS[open] && (
        <Player video={VIDEOS[open]} label={labelOf(VIDEOS[open], open)} onClose={() => setOpen(null)} />
      )}
    </main>
  );
}