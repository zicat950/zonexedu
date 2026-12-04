import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./About.css";

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
   CONTENT
   Texts marked  ⬇ REPLACE  are the ONLY ones I could not copy from your old
   page (I did not receive your old About.jsx). Paste your original wording
   there. Everything else is exactly the text you gave me.
   ========================================================================== */
const CONTENT = {
  est: "EST. 2022 · PALARIVATTOM, KERALA",
  tagline: ["EMPOWERING TRADERS THROUGH", "KNOWLEDGE", "AND", "EXPERIENCE."],
  chips: ["STOCK MARKET", "CRYPTOCURRENCY", "FOREX"],

  who: {
    eyebrow: "WHO WE ARE",
    title: ["BUILT ON", "KNOWLEDGE.", "DRIVEN BY", "EXPERIENCE."],
    /* ⬇ REPLACE with your original Who We Are paragraphs.
       Wrap a keyword in [[double brackets]] to highlight it in yellow. */
    paragraphs: [
      "[[ZONEX]] was established in 2022 at Palarivattom, Kerala, with a vision to provide quality [[trading education]].",
      "Students learn the stock market, cryptocurrency and forex with guidance from [[profitable trading mentors]] who share practical market knowledge, trading strategies and real-world market experience.",
    ],
  },

  teach: {
    eyebrow: "WHAT WE TEACH",
    title: ["THREE MARKETS.", "ONE STRUCTURED PATH."],
    /* ⬇ REPLACE each text with your original description */
    items: [
      { key: "stock", title: "STOCK MARKET", text: "Structured learning for the stock market, built around practical market knowledge and real-world experience." },
      { key: "crypto", title: "CRYPTOCURRENCY", text: "Structured learning for the cryptocurrency market, built around practical market knowledge and real-world experience." },
      { key: "forex", title: "FOREX", text: "Structured learning for the forex market, built around practical market knowledge and real-world experience." },
    ],
  },

  journey: {
    eyebrow: "OUR JOURNEY",
    title: ["FROM 2022", "TO BEYOND."],
    items: [
      { year: "2022", title: "THE BEGINNING", kind: "start", text: "ZONEX was established at Palarivattom, Kerala, with a vision to provide quality trading education." },
      { year: "2023", title: "BUILDING KNOWLEDGE", text: "Focused on developing structured learning experiences across different financial markets." },
      { year: "2024", title: "GROWING COMMUNITY", text: "Continued developing the learning experience and strengthening the educational approach." },
      { year: "2025", title: "MOVING FORWARD", text: "Continued expanding trading education and practical learning opportunities." },
      { year: "2026", title: "FOUR YEARS OF ZONEX", text: "Four years of growth, learning, and commitment to trading education." },
      { year: "2026", pre: "BEYOND", title: "THE JOURNEY CONTINUES", kind: "beyond", text: "Our journey continues with new ambitions, continuous learning, and a commitment to shaping the future of trading education." },
    ],
  },

  mentors: {
    eyebrow: "OUR MENTORS",
    title: ["LEARN FROM", "PROFITABLE", "TRADING MENTORS."],
    text: "At ZONEX, students receive guidance from profitable trading mentors who share practical market knowledge, trading strategies, and real-world market experience.",
  },
};

/* ------------------------------ helpers ---------------------------------- */
/* "[[word]]" -> yellow highlighted word */
const Rich = ({ text }) =>
  text.split(/(\[\[.*?\]\])/g).map((p, i) =>
    p.startsWith("[[") ? <mark key={i}>{p.slice(2, -2)}</mark> : <React.Fragment key={i}>{p}</React.Fragment>
  );

const Eyebrow = ({ children }) => (
  <p className="ab-eyebrow"><i />{children}</p>
);

/* a heading whose lines slide up from a mask; words wrapped in * * are yellow */
const MaskTitle = ({ lines, className = "", yellow = [] }) => (
  <h2 className={`ab-h2 ${className}`}>
    {lines.map((l, i) => (
      <span className="ab-mask" key={i}>
        <span className={yellow.includes(i) ? "ab-y" : ""}>{l}</span>
      </span>
    ))}
  </h2>
);

const Icon = ({ k }) => {
  const p = { viewBox: "0 0 64 64", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (k === "stock")
    return (
      <svg {...p}>
        <path d="M8 54h48" />
        <rect x="12" y="30" width="8" height="18" rx="1.5" />
        <rect x="28" y="20" width="8" height="28" rx="1.5" />
        <rect x="44" y="10" width="8" height="38" rx="1.5" />
        <path d="M16 24v6M32 12v8M48 4v6" opacity=".6" />
      </svg>
    );
  if (k === "crypto")
    return (
      <svg {...p}>
        <circle cx="32" cy="32" r="22" />
        <path d="M26 20v24M26 22h10a5 5 0 0 1 0 10H26M26 32h12a5 5 0 0 1 0 10H26M30 16v6M34 16v6M30 42v6M34 42v6" />
      </svg>
    );
  return (
    <svg {...p}>
      <circle cx="32" cy="32" r="22" />
      <path d="M10 32h44M32 10c-9 8-9 36 0 44M32 10c9 8 9 36 0 44" opacity=".55" />
      <path d="M40 22l6 4-6 4M24 42l-6-4 6-4" />
    </svg>
  );
};

/* ------------------------------ sections --------------------------------- */
function Hero() {
  return (
    <section className="ab-hero">
      <div className="ab-grid" aria-hidden="true" />
      <div className="ab-glow ab-glow--a" aria-hidden="true" />
      <div className="ab-glow ab-glow--b" aria-hidden="true" />

      {/* financial chart backdrop */}
      <svg className="ab-chart" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
        <g className="ab-candles">
          {[60, 130, 200, 270, 340, 410, 480, 550, 620, 690, 760, 830, 900, 970, 1040, 1110].map((x, i) => {
            const t = [330, 300, 340, 280, 250, 290, 230, 200, 240, 180, 150, 190, 130, 100, 140, 90][i];
            const h = [60, 80, 50, 70, 90, 60, 80, 70, 50, 90, 60, 70, 80, 60, 50, 70][i];
            return (
              <g key={x}>
                <line x1={x} x2={x} y1={t - 18} y2={t + h + 18} />
                <rect x={x - 8} y={t} width="16" height={h} className={i % 3 === 1 ? "is-out" : ""} />
              </g>
            );
          })}
        </g>
        <path className="ab-trend" pathLength="1" d="M0 400 L130 350 L270 370 L410 300 L550 320 L690 220 L830 250 L970 150 L1100 170 L1200 90" />
      </svg>

      <div className="ab-hero-inner">
        <p className="ab-eyebrow ab-eyebrow--c"><i />{CONTENT.est}<i /></p>

        <h1 className="ab-title" aria-label="About ZONEX">
          <span className="ab-mask"><span className="ab-t1">ABOUT</span></span>{" "}
          <span className="ab-mask"><span className="ab-t2">ZONEX</span></span>
        </h1>

        <span className="ab-rule" aria-hidden="true" />

        <h2 className="ab-sub">
          <span className="ab-sub-l">
            {CONTENT.tagline[0]} <em>{CONTENT.tagline[1]}</em> {CONTENT.tagline[2]} <em>{CONTENT.tagline[3]}</em>
          </span>
        </h2>

        <ul className="ab-chips">
          {CONTENT.chips.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Who() {
  const w = CONTENT.who;
  return (
    <section className="ab-sec ab-who">
      <div className="ab-wrap ab-who-grid">
        <div className="ab-who-copy">
          <Eyebrow>{w.eyebrow}</Eyebrow>
          <MaskTitle lines={w.title} yellow={[1, 3]} className="ab-h2--lg" />
          <div className="ab-who-text" data-reveal>
            {w.paragraphs.map((p, i) => <p key={i}><Rich text={p} /></p>)}
          </div>
        </div>

        <div className="ab-who-visual" data-reveal>
          <div className="ab-frame">
            <svg viewBox="0 0 400 300" className="ab-frame-chart" aria-hidden="true">
              <defs>
                <linearGradient id="abFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#E2E205" stopOpacity=".28" />
                  <stop offset="1" stopColor="#E2E205" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 230 L60 200 L110 215 L170 150 L230 170 L290 90 L340 110 L400 40 L400 300 L0 300Z" fill="url(#abFill)" />
              <path className="ab-frame-line" pathLength="1" d="M0 230 L60 200 L110 215 L170 150 L230 170 L290 90 L340 110 L400 40" />
              {[[60, 200], [170, 150], [290, 90], [400, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}
            </svg>
            <div className="ab-frame-badge">
              <strong>2022</strong>
              <span>PALARIVATTOM<br />KERALA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Teach() {
  const t = CONTENT.teach;
  const tilt = (e) => {
    if (window.matchMedia("(hover: none)").matches) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const untilt = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return (
    <section className="ab-sec ab-sec--alt ab-teach">
      <div className="ab-wrap">
        <div className="ab-head">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <MaskTitle lines={t.title} yellow={[1]} />
        </div>
        <div className="ab-cards">
          {t.items.map((it, i) => (
            <article className="ab-card" key={it.key} onMouseMove={tilt} onMouseLeave={untilt}>
              <span className="ab-card-n">{String(i + 1).padStart(2, "0")}</span>
              <div className="ab-card-icon"><Icon k={it.key} /></div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
              <span className="ab-card-bar" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const j = CONTENT.journey;
  return (
    <section className="ab-sec ab-journey">
      <div className="ab-wrap">
        <div className="ab-head">
          <Eyebrow>{j.eyebrow}</Eyebrow>
          <MaskTitle lines={j.title} yellow={[1]} />
        </div>

        <div className="jr-track">
          <span className="jr-line" aria-hidden="true"><span className="jr-fill" /></span>
          <ol className="jr-list">
            {j.items.map((m, i) => (
              <li key={i} className={`jr-item ${m.kind ? `jr-item--${m.kind}` : ""}`}>
                <span className="jr-node" aria-hidden="true" />
                <div className="jr-card">
                  <div className="jr-year">
                    {m.pre && <small>{m.pre}</small>}
                    <b>{m.year}</b>
                  </div>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Mentors() {
  const m = CONTENT.mentors;
  return (
    <section className="ab-sec ab-sec--alt ab-mentors">
      <svg className="ab-mchart" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">
        <path className="ab-trend ab-trend--m" pathLength="1" d="M0 190 L150 160 L280 175 L420 120 L560 140 L700 80 L840 100 L980 40 L1200 60" />
      </svg>
      <div className="ab-glow ab-glow--c" aria-hidden="true" />
      <div className="ab-wrap ab-mentors-in">
        <Eyebrow>{m.eyebrow}</Eyebrow>
        <MaskTitle lines={m.title} yellow={[1]} className="ab-h2--c" />
        <p className="ab-mentors-text" data-reveal>{m.text}</p>
      </div>
    </section>
  );
}

/* -------------------------------- page ----------------------------------- */
export default function About() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.current?.classList.add("is-static");
      return undefined;
    }

    const ctx = gsap.context(() => {
      /* HERO – plays once on load */
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".ab-hero .ab-eyebrow", { y: 16, opacity: 0, duration: 0.6 })
        .from(".ab-t1, .ab-t2", { yPercent: 110, duration: 0.9, stagger: 0.1 }, "-=0.3")
        .from(".ab-rule", { scaleX: 0, duration: 0.8, ease: "power3.inOut" }, "-=0.5")
        .from(".ab-sub-l", { y: 22, opacity: 0, duration: 0.7 }, "-=0.5")
        .from(".ab-chips li", { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.4");
      gsap.to(".ab-trend:not(.ab-trend--m)", { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", delay: 0.3 });
      gsap.from(".ab-candles g", { opacity: 0, y: 14, duration: 0.8, stagger: 0.04, delay: 0.2 });
      gsap.to(".ab-hero .ab-chart", {
        yPercent: 10, ease: "none",
        scrollTrigger: { trigger: ".ab-hero", start: "top top", end: "bottom top", scrub: true },
      });

      /* SECTION HEADINGS – masked slide-up, once */
      gsap.utils.toArray(".ab-sec .ab-h2").forEach((h) => {
        gsap.from(h.querySelectorAll(".ab-mask > span"), {
          yPercent: 110, duration: 0.8, stagger: 0.09, ease: "power4.out",
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray(".ab-sec .ab-eyebrow").forEach((el) =>
        gsap.from(el, { y: 14, opacity: 0, duration: 0.6, scrollTrigger: { trigger: el, start: "top 92%", once: true } })
      );
      gsap.utils.toArray("[data-reveal]").forEach((el) =>
        gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } })
      );

      /* WHO */
      gsap.to(".ab-frame-line", {
        strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut",
        scrollTrigger: { trigger: ".ab-frame", start: "top 80%", once: true },
      });
      gsap.from(".ab-frame-chart circle", {
        scale: 0, transformOrigin: "center", duration: 0.5, stagger: 0.25, delay: 0.5, ease: "back.out(3)",
        scrollTrigger: { trigger: ".ab-frame", start: "top 80%", once: true },
      });

      /* TEACH */
      gsap.from(".ab-card", {
        y: 50, opacity: 0, duration: 0.8, stagger: 0.14, ease: "power3.out",
        scrollTrigger: { trigger: ".ab-cards", start: "top 85%", once: true },
      });

      /* MENTORS */
      gsap.to(".ab-trend--m", {
        strokeDashoffset: 0, duration: 2, ease: "power2.inOut",
        scrollTrigger: { trigger: ".ab-mentors", start: "top 75%", once: true },
      });

      /* JOURNEY – line fills as you scroll; nodes light up when reached.
         Horizontal on desktop, vertical timeline on tablet/phone. */
      const mm = gsap.matchMedia();
      mm.add(
        { desk: "(min-width: 1100px)", small: "(max-width: 1099.98px)" },
        (c) => {
          const desk = c.conditions.desk;
          const items = gsap.utils.toArray(".jr-item");
          const fill = ".jr-fill";
          gsap.set(fill, desk ? { scaleX: 0, scaleY: 1, transformOrigin: "0 50%" } : { scaleY: 0, scaleX: 1, transformOrigin: "50% 0" });

          gsap.from(items, {
            y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out",
            scrollTrigger: { trigger: ".jr-track", start: "top 85%", once: true },
          });

          const update = (p) => {
            items.forEach((el, i) => {
              const at = items.length > 1 ? i / (items.length - 1) : 0;
              el.classList.toggle("is-on", p >= at - 0.03);
            });
          };
          ScrollTrigger.create({
            trigger: ".jr-track",
            start: desk ? "top 78%" : "top 70%",
            end: desk ? "bottom 62%" : "bottom 68%",
            scrub: 0.5,
            onUpdate: (self) => {
              gsap.set(fill, desk ? { scaleX: self.progress } : { scaleY: self.progress });
              update(self.progress);
            },
            onRefresh: (self) => update(self.progress),
          });
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main className="zab" ref={root}>
      <Hero />
      <Who />
      <Teach />
      <Journey />
      <Mentors />
    </main>
  );
}