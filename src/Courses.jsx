import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Courses.css';

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   COURSE DATA
   Every name, price, duration, description, feature list and
   button label below is copied 1:1 from the original page.
   ========================================================= */

const COURSES = [
  {
    id: 'course-01',
    num: '01',
    category: 'FOUNDATIONAL',
    code: '[ COURSE 01 ]',
    title: [{ t: 'BASIC STRATEGIC COURSE' }],
    price: { currency: '₹', amount: '5,000' },
    glow: false,
    duration: { icon: '⏱', label: '2 Month', highlight: false },
    description:
      'Build a strong foundation in market structure, trading concepts, technical analysis, and strategic thinking.',
    topicsHeading: 'MODULE INCLUDES',
    topics: [
      'Market Fundamentals',
      'Technical Analysis',
      'Market Structure',
      'Risk Management',
      'Trading Psychology',
    ],
    cta: { label: 'EXPLORE COURSE', primary: false },
    art: { seed: 11, trend: 0.6 },
  },
  {
    id: 'course-02',
    num: '02',
    category: 'ADVANCED',
    code: '[ COURSE 02 ]',
    title: [{ t: 'ADVANCED STRATEGIC COURSE' }],
    price: { currency: '₹', amount: '15,000' },
    glow: false,
    duration: { icon: '⏱', label: '2 Month', highlight: false },
    description:
      'Develop a deeper understanding of advanced market concepts, strategy development, and practical trading execution.',
    topicsHeading: 'MODULE INCLUDES',
    topics: [
      'Advanced Market Structure',
      'Advanced Technical Analysis',
      'Strategy Development',
      'Trade Execution',
      'Risk & Psychology',
    ],
    cta: { label: 'EXPLORE COURSE', primary: false },
    art: { seed: 23, trend: 0.2 },
  },
  {
    id: 'course-03',
    num: '03',
    category: 'COMPREHENSIVE',
    code: '[ COURSE 03 ]',
    title: [{ t: '360° MASTER COURSE' }],
    price: { currency: '₹', amount: '25,000' },
    glow: true,
    duration: { icon: '♾️', label: 'Lifetime Access', highlight: true },
    description:
      'A complete end-to-end multi-market program focusing on Forex, Stock, and Crypto markets with institutional strategies and funded accounts.',
    topicsHeading: 'COURSE FEATURES & INCLUDES',
    topics: [
      'Stock, Forex & Crypto Markets',
      'Stock & Crypto: Basic Level',
      'Forex: Basic to Advanced Level',
      'Strategies: ICT • SMC • MSNR • MSNR + Trendline',
      'Funded Accounts Provided',
      'Lifetime Community Access',
    ],
    cta: { label: 'JOIN 360° COURSE', primary: true },
    art: { seed: 37, trend: 0.9 },
  },
  {
    id: 'course-04',
    num: '04',
    category: 'PERSONALISED',
    code: '[ COURSE 04 ]',
    title: [
      { t: 'FOREX MARKETING', br: true },
      { t: '1-TO-1 MENTORSHIP', hl: true },
    ],
    price: { currency: '₹', amount: '30,000' },
    glow: true,
    duration: { icon: '⚡', label: '1-on-1 Mentorship', highlight: true },
    description:
      'A personalized 1-to-1 mentorship experience focused on understanding the forex market, developing a structured approach, and receiving direct guidance.',
    topicsHeading: 'MENTORSHIP INCLUDES',
    topics: [
      'Personalised 1-to-1 Guidance',
      'Forex Market Education',
      'Strategy Development',
      'Trade Analysis & Risk Management',
      'Trading Psychology & Direct Support',
    ],
    cta: { label: 'JOIN MENTORSHIP', primary: true },
    art: { seed: 48, trend: 0.4 },
  },
  {
    id: 'course-05',
    num: '05',
    category: 'FLAGSHIP',
    code: '[ COURSE 05 ]',
    className: 'zx-card--flagship',
    title: [{ t: 'FINANCIAL INDEPENDENCE' }, { t: 'COURSE', hl: true }],
    price: { currency: '₹', amount: '50,000' },
    glow: true,
    duration: { icon: '👑', label: 'Complete Mastery', highlight: true },
    description:
      'The ultimate financial freedom program covering all financial markets from basic to advanced levels with all proprietary strategies included.',
    topicsHeading: 'PROGRAM HIGHLIGHTS',
    topics: [
      'All Markets: Stock, Forex & Crypto',
      'All Levels: Basic to Advanced Mastery',
      'All Strategies Provided for All Markets',
      'No Fixed Duration (Learn at Your Pace)',
      'Lifetime Community Access & Updates',
    ],
    cta: { label: 'ENROLL NOW', primary: true },
    art: { seed: 59, trend: 1 },
  },
  {
    id: 'course-06',
    num: '06',
    category: 'FLEXIBLE HOURS',
    code: '[ SPECIAL ]',
    title: [{ t: 'NIGHT CLASS' }, { t: '(360° COURSE)', hl: true }],
    price: { text: '360°', sub: 'Program' },
    glow: true,
    duration: { icon: '🌙', label: 'Night Schedule', highlight: true },
    description:
      'Designed specifically for working professionals, employees, and full-time students who want to master trading after standard working hours.',
    topicsHeading: 'SCHEDULE & DETAILS',
    topics: [
      'Includes Full 360° Course Curriculum',
      'Tailored for Employees & Students',
      'Convenient Late Evening / Night Batches',
      'Live Interactive Practice Sessions',
      'Lifetime Community Access',
    ],
    cta: { label: 'JOIN NIGHT BATCH', primary: false },
    art: { seed: 72, trend: 0.1 },
  },
];

/* Existing background ticker text (kept from the original page) */
const TICKERS = [
  'EUR/USD +0.0024 • GBP/USD -0.0011 • USD/JPY +0.15 • XAU/USD +4.20 • BTC/USD +320.00',
  'AUD/USD +0.0008 • NZD/USD +0.0003 • USD/CAD -0.0015 • ETH/USD +18.50 • ICT/SMC EDGE',
  'ZONEX TRADING HUB • FINANCIAL FREEDOM • RISK MANAGEMENT • INSTITUTIONAL FLOW',
];

/* =========================================================
   HELPERS
   ========================================================= */

const scrollToContact = () => {
  const element = document.getElementById('contact');
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderTitle = (parts) =>
  parts.map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && !parts[i - 1].br ? ' ' : null}
      <span className={part.hl ? 'zx-hl' : undefined}>{part.t}</span>
      {part.br ? <br /> : null}
    </React.Fragment>
  ));

/* Illustrative trend used by the dashboard candles (no real data) */
const TREND_KEYS = [
  [0, 176],
  [80, 124],
  [160, 90],
  [240, 102],
  [320, 110],
  [400, 82],
  [480, 46],
  [600, 24],
];

const trendAt = (x) => {
  for (let i = 0; i < TREND_KEYS.length - 1; i += 1) {
    const [x1, y1] = TREND_KEYS[i];
    const [x2, y2] = TREND_KEYS[i + 1];
    if (x >= x1 && x <= x2) {
      const k = (1 - Math.cos(((x - x1) / (x2 - x1)) * Math.PI)) / 2;
      return y1 + (y2 - y1) * k;
    }
  }
  return TREND_KEYS[TREND_KEYS.length - 1][1];
};

/* =========================================================
   SMALL COMPONENTS
   ========================================================= */

/* Unique candlestick illustration for each course card */
function CandleArt({ seed, trend, count = 18, width = 400, height = 96 }) {
  const candles = useMemo(() => {
    const rnd = seeded(seed);
    const yOf = (v) => +(height - 8 - v * (height - 16)).toFixed(1);
    let prev = 0.5 - trend * 0.25;

    return Array.from({ length: count }, (_, i) => {
      const o = prev;
      const c = clamp(o + trend * 0.035 + (rnd() - 0.5) * 0.3, 0.14, 0.88);
      const hi = Math.min(0.97, Math.max(o, c) + rnd() * 0.1);
      const lo = Math.max(0.03, Math.min(o, c) - rnd() * 0.1);
      prev = c;

      return {
        x: +(14 + i * ((width - 28) / (count - 1))).toFixed(1),
        up: c >= o,
        yHi: yOf(hi),
        yLo: yOf(lo),
        yTop: yOf(Math.max(o, c)),
        yBot: yOf(Math.min(o, c)),
        yC: yOf(c),
      };
    });
  }, [seed, trend, count, width, height]);

  return (
    <svg
      className="zx-art-svg"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <polyline
        className="zx-art-line"
        points={candles.map((c) => `${c.x},${c.yC}`).join(' ')}
      />
      {candles.map((c, i) => (
        <g key={i} className={`zx-candle ${c.up ? 'is-up' : 'is-down'}`}>
          <line x1={c.x} x2={c.x} y1={c.yHi} y2={c.yLo} />
          <rect
            x={c.x - 4}
            y={c.yTop}
            width="8"
            height={Math.max(3, c.yBot - c.yTop)}
            rx="1.5"
          />
        </g>
      ))}
    </svg>
  );
}

function PriceBlock({ course }) {
  const { price, duration, glow } = course;
  return (
    <div className="zx-pricing">
      <div className={`zx-price${glow ? ' is-glow' : ''}`}>
        {price.amount ? (
          <>
            <span className="zx-currency">{price.currency}</span>
            {price.amount}
          </>
        ) : (
          <>
            {price.text}
            <span className="zx-price-sub">{price.sub}</span>
          </>
        )}
      </div>

      <div className={`zx-duration${duration.highlight ? ' is-hl' : ''}`}>
        <span className="zx-duration-icon">{duration.icon}</span>
        {duration.label}
      </div>
    </div>
  );
}

/* =========================================================
   DASHBOARD CANDLES (static, illustrative)
   ========================================================= */

const DASH_CANDLES = (() => {
  const rnd = seeded(7);
  return Array.from({ length: 24 }, (_, i) => {
    const x = 14 + i * 25.1;
    const centre = trendAt(x) + 34 + (rnd() - 0.5) * 18;
    const body = 8 + rnd() * 18;
    const wick = 6 + rnd() * 12;
    const top = centre - body / 2;
    return {
      x: +x.toFixed(1),
      up: rnd() > 0.38,
      top: +top.toFixed(1),
      body: +body.toFixed(1),
      hi: +(top - wick).toFixed(1),
      lo: +(top + body + wick).toFixed(1),
    };
  });
})();

const CHART_LINE = 'M0 176 Q80 154,160 88 T320 110 T480 44 T600 22';

/* =========================================================
   MAIN COMPONENT
   ========================================================= */

export default function Courses() {
  const sectionRef = useRef(null);
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const gridRef = useRef(null);

  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastFocusRef = useRef(null);
  const closingRef = useRef(false);

  const [active, setActive] = useState(null);

  const handleEnrollClick = (e) => {
    e.preventDefault();
    scrollToContact();
  };

  /* ---------------------------------------------------------
     DETAILS MODAL
     --------------------------------------------------------- */

  const openDetails = (course) => {
    lastFocusRef.current = document.activeElement;
    setActive(course);
  };

  const closeDetails = useCallback((after) => {
    if (closingRef.current) return;
    closingRef.current = true;

    const panel = panelRef.current;
    const overlay = overlayRef.current;

    const finish = () => {
      setActive(null);
      if (typeof after === 'function') window.setTimeout(after, 80);
    };

    if (!panel || !overlay || prefersReducedMotion()) {
      finish();
      return;
    }

    gsap.to(panel, {
      y: 40,
      opacity: 0,
      scale: 0.97,
      duration: 0.28,
      ease: 'power2.in',
    });
    gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: finish });
  }, []);

  useEffect(() => {
    if (!active) return undefined;

    closingRef.current = false;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeDetails();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled])'
        );
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);

    const panel = panelRef.current;
    const overlay = overlayRef.current;

    if (panel && overlay && !prefersReducedMotion()) {
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(
        panel,
        { y: 60, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }
      );
      gsap.fromTo(
        panel.querySelectorAll('.zx-stagger'),
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          delay: 0.15,
          ease: 'power2.out',
        }
      );
    }

    if (closeBtnRef.current) closeBtnRef.current.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      if (lastFocusRef.current && lastFocusRef.current.focus) {
        lastFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [active, closeDetails]);

  /* ---------------------------------------------------------
     HERO CANVAS - drifting candlesticks, grid and tickers
     --------------------------------------------------------- */

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce = prefersReducedMotion();
    const isMobile = window.matchMedia('(max-width: 640px)').matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let offset = 0;
    let price = 0.5;
    let candles = [];
    let running = false;
    let inView = true;
    let destroyed = false;

    const candleW = isMobile ? 8 : 12;
    const gap = candleW * 2.1;
    const speed = isMobile ? 0.22 : 0.32;

    const tickers = TICKERS.map((text, i) => ({
      text,
      x: 0,
      y: 0.2 + i * 0.28,
      speed: 0.22 + i * 0.03,
      start: 0.1 + i * 0.35,
    }));

    const nextCandle = () => {
      const o = price;
      const c = clamp(
        o + (Math.random() - 0.5) * 0.22 + (0.5 - o) * 0.06,
        0.08,
        0.92
      );
      const hi = Math.min(0.98, Math.max(o, c) + Math.random() * 0.08);
      const lo = Math.max(0.02, Math.min(o, c) - Math.random() * 0.08);
      price = c;
      return { o, c, hi, lo };
    };

    const build = () => {
      candles = [];
      price = 0.5;
      const count = Math.ceil(w / gap) + 4;
      for (let i = 0; i < count; i += 1) candles.push(nextCandle());
    };

    const bandTop = () => h * 0.3;
    const bandH = () => h * 0.6;
    const yOf = (v) => bandTop() + (1 - v) * bandH();

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      /* grid */
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(226, 226, 5, 0.035)';
      const grid = isMobile ? 70 : 64;
      for (let x = 0; x <= w; x += grid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += grid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      /* tickers */
      ctx.font = '10px monospace';
      ctx.fillStyle = 'rgba(226, 226, 5, 0.08)';
      tickers.forEach((t) => {
        ctx.fillText(t.text, t.x, h * t.y);
      });

      /* candles */
      candles.forEach((c, i) => {
        const x = i * gap - offset;
        const up = c.c >= c.o;
        const yTop = yOf(Math.max(c.o, c.c));
        const yBot = yOf(Math.min(c.o, c.c));

        ctx.strokeStyle = 'rgba(226, 226, 5, 0.32)';
        ctx.beginPath();
        ctx.moveTo(x + candleW / 2, yOf(c.hi));
        ctx.lineTo(x + candleW / 2, yOf(c.lo));
        ctx.stroke();

        if (up) {
          ctx.fillStyle = 'rgba(226, 226, 5, 0.26)';
          ctx.fillRect(x, yTop, candleW, Math.max(2, yBot - yTop));
        } else {
          ctx.strokeStyle = 'rgba(226, 226, 5, 0.34)';
          ctx.strokeRect(
            x + 0.5,
            yTop,
            candleW - 1,
            Math.max(2, yBot - yTop)
          );
        }
      });

      /* close line */
      ctx.beginPath();
      candles.forEach((c, i) => {
        const x = i * gap - offset + candleW / 2;
        if (i === 0) ctx.moveTo(x, yOf(c.c));
        else ctx.lineTo(x, yOf(c.c));
      });
      ctx.strokeStyle = 'rgba(226, 226, 5, 0.5)';
      ctx.lineWidth = 1.5;
      if (!isMobile) {
        ctx.shadowColor = 'rgba(226, 226, 5, 0.6)';
        ctx.shadowBlur = 10;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const resize = () => {
      if (destroyed) return;
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      build();
      tickers.forEach((t) => {
        t.x = w * t.start;
      });
      draw();
    };

    const loop = (now) => {
      if (destroyed || !running) return;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;

      offset += (speed * dt) / 16;
      if (offset >= gap) {
        offset -= gap;
        candles.shift();
        candles.push(nextCandle());
      }

      tickers.forEach((t) => {
        t.x -= (t.speed * dt) / 16;
        if (t.x < -700) t.x = w + 50;
      });

      draw();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduce || running || !inView || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    start();

    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(hero);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(hero);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      destroyed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  /* ---------------------------------------------------------
     GSAP + SCROLLTRIGGER
     Content is visible by default in CSS. Animations only run
     when motion is allowed, and a scroll-position fallback
     reveals anything ScrollTrigger missed (mobile safe).
     --------------------------------------------------------- */

  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return undefined;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const wide = window.matchMedia('(min-width: 768px)').matches;
    const items = [];
    let scrollRaf = 0;
    let refreshTimer = 0;
    let dashRevealed = false;

    const q = (s) => root.querySelector(s);
    const qa = (s) => Array.from(root.querySelectorAll(s));

    const reg = (el, play, start = 'top 90%') => {
      if (!el) return;
      const item = { el, done: false };
      item.run = () => {
        if (item.done) return;
        item.done = true;
        play();
      };
      items.push(item);
      ScrollTrigger.create({
        trigger: el,
        start,
        once: true,
        onEnter: item.run,
      });
    };

    const ctx = gsap.context(() => {
      /* ---------- HERO (page-load sequence) ---------- */
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          '.zx-hero-tag',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 }
        )
        .fromTo(
          '.zx-line-in',
          { yPercent: 115 },
          { yPercent: 0, duration: 1.05, stagger: 0.16 },
          '-=0.35'
        )
        .fromTo(
          '.zx-hero-desc',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          '-=0.55'
        )
        .fromTo(
          '.zx-hero-accent',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
          '-=0.5'
        );

      /* ---------- COURSE CARDS ---------- */
      qa('.zx-card').forEach((card, i) => {
        const candles = card.querySelectorAll('.zx-candle');
        const lag = (i % 2) * 0.12;

        gsap.set(card, {
          opacity: 0,
          y: 60,
          rotationX: -8,
          transformPerspective: 1100,
        });
        gsap.set(candles, { scaleY: 0, transformOrigin: '50% 100%' });

        reg(card, () => {
          gsap.to(card, {
            opacity: 1,
            y: 0,
            rotationX: 0,
            duration: 0.9,
            delay: lag,
            ease: 'power3.out',
          });
          gsap.to(candles, {
            scaleY: 1,
            duration: 0.7,
            stagger: 0.035,
            delay: 0.3 + lag,
            ease: 'back.out(1.6)',
          });
        });
      });

      /* ---------- DASHBOARD ---------- */
      const dash = q('.zx-dash');
      const line = q('.zx-chart-line');
      const area = q('.zx-chart-area');
      const dotGroup = q('.zx-chart-dot');

      if (dash && line && area && dotGroup) {
        const len = line.getTotalLength();
        const metrics = qa('.zx-metric');
        const dashCandles = qa('.zx-dash-candle');
        const status = q('.zx-status');

        gsap.set(dash, { opacity: 0, y: 50 });
        gsap.set(metrics, { opacity: 0, x: -30 });
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        gsap.set(area, { opacity: 0 });
        gsap.set(dashCandles, { scaleY: 0, transformOrigin: '50% 100%' });
        gsap.set(dotGroup, { opacity: 0 });
        gsap.set(status, { opacity: 0 });

        const pos = { p: 0 };
        const travel = gsap.to(pos, {
          p: 1,
          duration: 6,
          ease: 'sine.inOut',
          repeat: -1,
          repeatDelay: 0.8,
          paused: true,
          onUpdate: () => {
            const pt = line.getPointAtLength(pos.p * len);
            dotGroup.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
          },
        });

        ScrollTrigger.create({
          trigger: dash,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (!dashRevealed) return;
            if (self.isActive) travel.play();
            else travel.pause();
          },
        });

        reg(
          dash,
          () => {
            dashRevealed = true;
            gsap
              .timeline({ defaults: { ease: 'power3.out' } })
              .to(dash, { opacity: 1, y: 0, duration: 0.8 })
              .to(
                metrics,
                { opacity: 1, x: 0, duration: 0.6, stagger: 0.12 },
                '-=0.4'
              )
              .to(
                line,
                { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' },
                '-=0.5'
              )
              .to(area, { opacity: 1, duration: 1 }, '-=1')
              .to(
                dashCandles,
                {
                  scaleY: 1,
                  duration: 0.6,
                  stagger: 0.035,
                  ease: 'back.out(1.5)',
                },
                '-=1.4'
              )
              .to(dotGroup, { opacity: 1, duration: 0.4 }, '-=0.2')
              .to(status, { opacity: 1, duration: 0.5 }, '-=0.3')
              .add(() => {
                const inView = ScrollTrigger.isInViewport(dash, 0.01);
                if (inView) travel.play();
              });
          },
          'top 85%'
        );
      }

      /* ---------- PARALLAX (tablet/desktop only) ---------- */
      if (wide) {
        const hero = q('.zx-hero');
        const heroInner = q('.zx-hero-inner');
        const heroCanvas = q('.zx-hero-canvas');
        const orbA = q('.zx-orb-a');
        const orbB = q('.zx-orb-b');
        const dashGrid = q('.zx-dash-grid');

        if (hero && heroInner) {
          gsap.to(heroInner, {
            yPercent: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        if (hero && heroCanvas) {
          gsap.to(heroCanvas, {
            yPercent: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        [
          [orbA, -180],
          [orbB, 220],
        ].forEach(([orb, dist]) => {
          if (!orb) return;
          gsap.to(orb, {
            y: dist,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1,
            },
          });
        });

        if (dashGrid && dash) {
          gsap.to(dashGrid, {
            backgroundPositionY: '90px',
            ease: 'none',
            scrollTrigger: {
              trigger: dash,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }
    }, root);

    /* Fallback: reveal anything already on screen that
       ScrollTrigger did not report (mobile address-bar quirks). */
    const check = () => {
      scrollRaf = 0;
      const vh = window.innerHeight;
      items.forEach((it) => {
        if (it.done) return;
        const r = it.el.getBoundingClientRect();
        if (r.top < vh * 0.96 && r.bottom > 0) it.run();
      });
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(check);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      check();
    }, 300);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(scrollRaf);
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  /* ---------------------------------------------------------
     3D CARD TILT (mouse devices only)
     --------------------------------------------------------- */

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }

    const cards = Array.from(grid.querySelectorAll('.zx-card'));

    const bindings = cards.map((card) => {
      const move = (e) => {
        if (gsap.getProperty(card, 'opacity') < 0.99) return;

        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

        gsap.to(card, {
          rotationY: (px - 0.5) * 9,
          rotationX: -(py - 0.5) * 9,
          y: -8,
          transformPerspective: 1100,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const leave = () => {
        if (gsap.getProperty(card, 'opacity') < 0.99) return;
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', leave);
      return { card, move, leave };
    });

    return () => {
      bindings.forEach(({ card, move, leave }) => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', leave);
      });
    };
  }, []);

  /* =========================================================
     RENDER
     ========================================================= */

  return (
    <section id="courses" className="courses-section" ref={sectionRef}>
      {/* ================= HERO ================= */}

      <div className="zx-hero" ref={heroRef}>
        <canvas
          ref={canvasRef}
          className="zx-hero-canvas"
          aria-hidden="true"
        />
        <div className="zx-hero-glow" aria-hidden="true" />

        <div className="zx-hero-inner">
          <span className="zx-tag zx-hero-tag">ZONEX LEARNING PROGRAMS</span>

          <h2
            className="zx-hero-title"
            aria-label="Choose your path. Master the markets."
          >
            <span className="zx-line" aria-hidden="true">
              <span className="zx-line-in">
                CHOOSE YOUR <span className="zx-yellow">PATH.</span>
              </span>
            </span>
            <span className="zx-line" aria-hidden="true">
              <span className="zx-line-in">
                MASTER THE <span className="zx-yellow">MARKETS.</span>
              </span>
            </span>
          </h2>

          <p className="zx-hero-desc">
            Explore structured trading education programs designed to develop
            your understanding of financial markets, trading strategies, and
            practical market analysis.
          </p>

          <div className="zx-hero-accent" aria-hidden="true" />
        </div>
      </div>

      {/* ================= BODY ================= */}

      <div className="zx-body">
        <div className="zx-orb zx-orb-a" aria-hidden="true" />
        <div className="zx-orb zx-orb-b" aria-hidden="true" />

        <div className="courses-container">
          {/* ---------- COURSE CARDS ---------- */}

          <div className="zx-grid" ref={gridRef}>
            {COURSES.map((course) => (
              <article
                key={course.id}
                className={`zx-card ${course.className || ''}`}
                onClick={(e) => {
                  if (e.target.closest('a, button')) return;
                  openDetails(course);
                }}
              >
                <div className="zx-card-num" aria-hidden="true">
                  {course.num}
                </div>
                <div className="zx-card-scan" aria-hidden="true" />

                <div className="zx-art" aria-hidden="true">
                  <CandleArt seed={course.art.seed} trend={course.art.trend} />
                </div>

                <div className="zx-card-meta">
                  <span className="zx-badge">{course.category}</span>
                  <span className="zx-code">{course.code}</span>
                </div>

                <h3 className="zx-card-title">{renderTitle(course.title)}</h3>

                <PriceBlock course={course} />

                <p className="zx-desc">{course.description}</p>

                <div className="zx-topics">
                  <span className="zx-topics-heading">
                    {course.topicsHeading}
                  </span>

                  <ul className="zx-topics-list">
                    {course.topics.map((topic) => (
                      <li key={topic}>
                        <span className="zx-bullet" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="zx-card-footer">
                  <a
                    href="#contact"
                    onClick={handleEnrollClick}
                    className={`zx-btn zx-btn-enroll${
                      course.cta.primary ? ' is-primary' : ''
                    }`}
                  >
                    <span>{course.cta.label}</span>
                    <span className="zx-arrow">→</span>
                  </a>

                  <button
                    type="button"
                    className="zx-btn zx-btn-details"
                    onClick={() => openDetails(course)}
                    aria-haspopup="dialog"
                  >
                    VIEW DETAILS
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* ---------- TRADING DASHBOARD ---------- */}

          <div className="zx-dash">
            <div className="zx-dash-grid" aria-hidden="true" />

            <div className="zx-dash-inner">
              <div className="zx-terminal-header">
                <span className="zx-dot" />
                <span className="zx-dot" />
                <span className="zx-dot" />
                <span className="zx-terminal-title">
                  ZONEX // MENTORSHIP DASHBOARD
                </span>
              </div>

              <div className="zx-dash-body">
                <div className="zx-metrics">
                  <div className="zx-metric">
                    <span className="zx-metric-label">TRADING SYSTEM</span>
                    <span className="zx-metric-val">INSTITUTIONAL EDGE</span>
                  </div>

                  <div className="zx-metric">
                    <span className="zx-metric-label">MENTORSHIP MODE</span>
                    <span className="zx-metric-val is-accent">
                      1-ON-1 DIRECT
                    </span>
                  </div>

                  <div className="zx-metric">
                    <span className="zx-metric-label">EXECUTION ACCURACY</span>
                    <span className="zx-metric-val">OPTIMIZED</span>
                  </div>
                </div>

                <div className="zx-chart-panel">
                  <svg
                    viewBox="0 0 600 240"
                    className="zx-chart"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <defs>
                      <linearGradient
                        id="zxChartGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="rgba(226, 226, 5, 0.34)" />
                        <stop offset="100%" stopColor="rgba(226, 226, 5, 0)" />
                      </linearGradient>
                    </defs>

                    {[40, 80, 120, 160, 200].map((y) => (
                      <line
                        key={y}
                        className="zx-chart-gridline"
                        x1="0"
                        x2="600"
                        y1={y}
                        y2={y}
                      />
                    ))}

                    {DASH_CANDLES.map((c, i) => (
                      <g
                        key={i}
                        className={`zx-dash-candle ${
                          c.up ? 'is-up' : 'is-down'
                        }`}
                      >
                        <line x1={c.x} x2={c.x} y1={c.hi} y2={c.lo} />
                        <rect
                          x={c.x - 4}
                          y={c.top}
                          width="8"
                          height={c.body}
                          rx="1.5"
                        />
                      </g>
                    ))}

                    <path
                      className="zx-chart-area"
                      d={`${CHART_LINE} L600 240 L0 240 Z`}
                      fill="url(#zxChartGrad)"
                    />

                    <path
                      className="zx-chart-line"
                      d={CHART_LINE}
                      fill="none"
                    />

                    <rect
                      className="zx-chart-scan"
                      x="0"
                      y="0"
                      width="2"
                      height="240"
                    />

                    <g className="zx-chart-dot" transform="translate(480 44)">
                      <circle className="zx-chart-ring" r="9" />
                      <circle className="zx-chart-core" r="4.5" />
                    </g>
                  </svg>

                  <span className="zx-chart-caption">
                    ILLUSTRATIVE MARKET VISUAL
                  </span>
                </div>
              </div>

              <div className="zx-status">
                <span className="zx-live" />
                <span className="zx-status-text">
                  LIVE MENTORSHIP & NIGHT SLOTS OPEN
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= COURSE DETAILS MODAL ================= */}

      {active &&
        createPortal(
          <div
            className="zx-modal"
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="zx-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeDetails();
            }}
          >
            <div className="zx-modal-panel" ref={panelRef}>
              <button
                type="button"
                className="zx-modal-close"
                ref={closeBtnRef}
                onClick={() => closeDetails()}
                aria-label="Close course details"
              >
                <span aria-hidden="true">×</span>
              </button>

              <div className="zx-modal-art" aria-hidden="true">
                <CandleArt
                  seed={active.art.seed}
                  trend={active.art.trend}
                  count={26}
                  width={640}
                  height={110}
                />
              </div>

              <div className="zx-modal-content">
                <div className="zx-card-meta zx-stagger">
                  <span className="zx-badge">{active.category}</span>
                  <span className="zx-code">{active.code}</span>
                </div>

                <h3 className="zx-card-title zx-stagger" id="zx-modal-title">
                  {renderTitle(active.title)}
                </h3>

                <div className="zx-stagger">
                  <PriceBlock course={active} />
                </div>

                <p className="zx-desc zx-stagger">{active.description}</p>

                <div className="zx-topics zx-stagger">
                  <span className="zx-topics-heading">
                    {active.topicsHeading}
                  </span>

                  <ol className="zx-curriculum">
                    {active.topics.map((topic, i) => (
                      <li key={topic}>
                        <span className="zx-curriculum-step">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="zx-curriculum-text">{topic}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="zx-modal-footer zx-stagger">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      closeDetails(scrollToContact);
                    }}
                    className="zx-btn zx-btn-enroll is-primary"
                  >
                    <span>{active.cta.label}</span>
                    <span className="zx-arrow">→</span>
                  </a>

                  <button
                    type="button"
                    className="zx-btn zx-btn-details"
                    onClick={() => closeDetails()}
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}