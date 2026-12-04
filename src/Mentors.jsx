import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Mentors.css';
import mentor1Img from './assets/binshad og.png';
import mentor2Img from './assets/nasheed og.png';
import mentor3Img from './assets/mehroof og.png';
import mentor4Img from './assets/miyaan og.png';

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   MENTOR DATA
   Copied 1:1 from the original Mentors.jsx.
   ========================================================= */

const mentorsList = [
  {
    name: 'Binshad K',
    role: 'XAU/USD Specialist & Price Action Lead',
    experience: '6+ Years Experience',
    bio: 'Specialist in price action & Liquidity Grid Strategy.',
    image: mentor1Img,
    stats: { students: '2000+', winRate: '68%', rating: '4.9/5' },
  },
  {
    name: 'Nasheed Km',
    role: 'Chief Mentor & Head Technical Strategist',
    experience: '7+ Years Experience',
    bio: 'Master of Inner Circle Trader (ICT) Concepts & Price Action.',
    image: mentor2Img,
    stats: { students: '1800+', winRate: '70%', rating: '4.7/5' },
  },
  {
    name: 'Mehroof Km',
    role: 'Senior Mentor & Risk Management Lead',
    experience: '5+ Years Experience',
    bio: 'Expert in Market Structure & Macroeconomic Trend Trading.',
    image: mentor3Img,
    stats: { students: '1400+', winRate: '62%', rating: '4.6/5' },
  },
  {
    name: 'Shamil Miyan',
    role: 'Trendline Specialist & Psychology Coach',
    experience: '5+ Years Experience',
    bio: 'Advanced Order Flow, MSNR + Trendline Confluence Expert.',
    image: mentor4Img,
    stats: { students: '1200+', winRate: '59%', rating: '4.6/5' },
  },
];

/* =========================================================
   LIVE WEBINAR DATA

   Only what is visible in your video is filled in:
     - panel title:  WEEKLY LIVE WEBINAR
     - Day:          Every Friday
   Your video cuts off at the "Time" row, so the values below
   marked null were not visible. Paste them from your existing
   webinar component exactly as they are today. Any row with a
   null value is hidden, and the button is hidden until `cta`
   is filled in, so nothing is invented.
   ========================================================= */

const WEBINAR = {
  panelTitle: 'WEEKLY LIVE WEBINAR',
  rows: [
    { key: 'day', label: 'Day', value: 'Every Friday', icon: 'calendar' },
    { key: 'time', label: 'Time', value: null, icon: 'clock' }, // <- paste your existing time
    /* add any other existing rows here, e.g.
       { key: 'x', label: 'Label', value: 'Value', icon: 'clock' } */
  ],
  cta: null, // <- e.g. { label: 'YOUR EXISTING BUTTON TEXT', href: 'YOUR EXISTING LINK' }
};

/* =========================================================
   HELPERS
   ========================================================= */

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const getVisible = (w) => (w <= 640 ? 1 : w <= 1024 ? 2 : 3);
const getGap = (w) => (w <= 640 ? 14 : w <= 1024 ? 20 : 28);

const WEEKDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

/* ---------------------------------------------------------
   Animated market canvas: drifting candles, moving chart
   lines and particles. Pauses when off-screen.
   --------------------------------------------------------- */

function useMarketCanvas(canvasRef, hostRef, cfg) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const {
      alpha = 1,
      particleCount = 26,
      band = [0.3, 0.6],
      candlesOn = true,
    } = cfg || {};

    const reduce = prefersReducedMotion();
    const isMobile = window.matchMedia('(max-width: 640px)').matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let offset = 0;
    let t = 0;
    let price = 0.5;
    let candles = [];
    let particles = [];
    let running = false;
    let inView = true;
    let destroyed = false;

    const candleW = isMobile ? 8 : 12;
    const gap = candleW * 2.2;
    const speed = isMobile ? 0.2 : 0.3;
    const count = isMobile ? Math.round(particleCount * 0.45) : particleCount;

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

    const yOf = (v) => h * band[0] + (1 - v) * h * band[1];

    const build = () => {
      candles = [];
      price = 0.5;
      const n = Math.ceil(w / gap) + 4;
      for (let i = 0; i < n; i += 1) candles.push(nextCandle());

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(Math.random() * 0.22 + 0.04),
        r: Math.random() * 1.4 + 0.5,
        a: Math.random() * 0.45 + 0.15,
        p: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      /* moving chart lines */
      [
        { amp: 0.07, freq: 0.006, ph: 0, a: 0.16, y: 0.4 },
        { amp: 0.05, freq: 0.01, ph: 2, a: 0.1, y: 0.62 },
      ].forEach((l) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const y =
            h * l.y +
            Math.sin(x * l.freq + t * 0.8 + l.ph) * h * l.amp +
            Math.sin(x * l.freq * 2.7 - t) * h * l.amp * 0.35;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(226, 226, 5, ${l.a * alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      /* candles */
      if (candlesOn) {
        candles.forEach((c, i) => {
          const x = i * gap - offset;
          const up = c.c >= c.o;
          const yTop = yOf(Math.max(c.o, c.c));
          const yBot = yOf(Math.min(c.o, c.c));

          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(226, 226, 5, ${0.3 * alpha})`;
          ctx.beginPath();
          ctx.moveTo(x + candleW / 2, yOf(c.hi));
          ctx.lineTo(x + candleW / 2, yOf(c.lo));
          ctx.stroke();

          if (up) {
            ctx.fillStyle = `rgba(226, 226, 5, ${0.24 * alpha})`;
            ctx.fillRect(x, yTop, candleW, Math.max(2, yBot - yTop));
          } else {
            ctx.strokeStyle = `rgba(226, 226, 5, ${0.32 * alpha})`;
            ctx.strokeRect(
              x + 0.5,
              yTop,
              candleW - 1,
              Math.max(2, yBot - yTop)
            );
          }
        });

        ctx.beginPath();
        candles.forEach((c, i) => {
          const x = i * gap - offset + candleW / 2;
          if (i === 0) ctx.moveTo(x, yOf(c.c));
          else ctx.lineTo(x, yOf(c.c));
        });
        ctx.strokeStyle = `rgba(226, 226, 5, ${0.5 * alpha})`;
        ctx.lineWidth = 1.5;
        if (!isMobile) {
          ctx.shadowColor = 'rgba(226, 226, 5, 0.55)';
          ctx.shadowBlur = 10;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      /* particles */
      particles.forEach((p) => {
        const tw = 0.6 + 0.4 * Math.sin(t * 1.4 + p.p);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 226, 5, ${p.a * tw * alpha})`;
        ctx.fill();
      });
    };

    const resize = () => {
      if (destroyed) return;
      const rect = host.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      build();
      draw();
    };

    const loop = (now) => {
      if (destroyed || !running) return;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;

      t += dt / 1000;
      offset += (speed * dt) / 16;
      if (offset >= gap) {
        offset -= gap;
        candles.shift();
        candles.push(nextCandle());
      }

      particles.forEach((p) => {
        p.x += (p.vx * dt) / 16;
        p.y += (p.vy * dt) / 16;
        if (p.y < -4) {
          p.y = h + 4;
          p.x = Math.random() * w;
        }
        if (p.x < -4) p.x = w + 4;
        if (p.x > w + 4) p.x = -4;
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

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(host);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      destroyed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* =========================================================
   SMALL COMPONENTS
   ========================================================= */

const Chevron = ({ dir }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {dir === 'prev' ? (
      <polyline points="15 5 8 12 15 19" />
    ) : (
      <polyline points="9 5 16 12 9 19" />
    )}
  </svg>
);

const RowIcon = ({ type }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {type === 'clock' ? (
      <>
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15.5 14" />
      </>
    ) : (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="3" />
        <line x1="3.5" y1="10" x2="20.5" y2="10" />
        <line x1="8" y1="3" x2="8" y2="7" />
        <line x1="16" y1="3" x2="16" y2="7" />
      </>
    )}
  </svg>
);

/* Decorative calendar. It highlights the weekday found in the
   existing "Day" value, and shows no invented dates. */
function CalendarVisual({ dayText }) {
  const hit = WEEKDAYS.findIndex((d) =>
    String(dayText || '')
      .toLowerCase()
      .includes(d)
  );
  const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="zm-cal" aria-hidden="true">
      <div className="zm-cal-head">
        {letters.map((l, i) => (
          <span key={i} className={i === hit ? 'is-hit' : undefined}>
            {l}
          </span>
        ))}
      </div>

      <div className="zm-cal-grid">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={`zm-cal-cell${i % 7 === hit ? ' is-hit' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */

export default function Mentors() {
  const rootRef = useRef(null);

  const heroRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const webRef = useRef(null);
  const webCanvasRef = useRef(null);

  const carouselRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const [vw, setVw] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  const visible = getVisible(vw);
  const gap = getGap(vw);
  const maxIndex = Math.max(0, mentorsList.length - visible);
  const activeIndex = index + Math.floor((visible - 1) / 2);

  const indexRef = useRef(0);
  const stepRef = useRef(0);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    dx: 0,
    pointerId: null,
  });
  const suppressClickRef = useRef(false);

  useMarketCanvas(heroCanvasRef, heroRef, {
    alpha: 1,
    particleCount: 30,
    band: [0.3, 0.6],
  });
  useMarketCanvas(webCanvasRef, webRef, {
    alpha: 0.7,
    particleCount: 22,
    band: [0.45, 0.5],
  });

  /* ---------------------------------------------------------
     CAROUSEL
     --------------------------------------------------------- */

  const applyTransform = useCallback((dx = 0, animated = true) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = animated
      ? 'transform 0.75s cubic-bezier(0.16, 1, 0.3, 1)'
      : 'none';
    track.style.transform = `translate3d(${
      -indexRef.current * stepRef.current + dx
    }px, 0, 0)`;
  }, []);

  const goTo = useCallback(
    (next) => {
      indexRef.current = next;
      setIndex(next);
    },
    []
  );

  const prevSlide = () => goTo(index <= 0 ? maxIndex : index - 1);
  const nextSlide = useCallback(
    () => goTo(index >= maxIndex ? 0 : index + 1),
    [goTo, index, maxIndex]
  );

  /* viewport size -> step in px */
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const measure = () => {
      const width = viewport.clientWidth;
      stepRef.current = (width + gap) / visible;
      applyTransform(0, false);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [visible, gap, applyTransform]);

  /* keep index valid when the number of visible cards changes */
  useEffect(() => {
    if (index > maxIndex) goTo(maxIndex);
  }, [index, maxIndex, goTo]);

  /* animate on index change */
  useEffect(() => {
    indexRef.current = index;
    applyTransform(0, true);
  }, [index, applyTransform]);

  /* slow auto-slide. Paused while hovering, focusing, dragging,
     off-screen or in a hidden tab. Every manual move restarts
     the timer, so it never fights the user. */
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    if (hovering || dragging || !inView || !pageVisible) return undefined;
    if (maxIndex === 0) return undefined;

    const id = window.setTimeout(nextSlide, 6000);
    return () => window.clearTimeout(id);
  }, [index, hovering, dragging, inView, pageVisible, maxIndex, nextSlide]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);

    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  /* touch swipe + mouse drag */
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const d = dragRef.current;
    d.active = true;
    d.moved = false;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.dx = 0;
    d.pointerId = e.pointerId;
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
        d.active = false;
        return;
      }
      d.moved = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (err) {
        /* ignore */
      }
    }

    /* rubber-band at the ends */
    let move = dx;
    if ((index === 0 && dx > 0) || (index === maxIndex && dx < 0)) {
      move = dx * 0.3;
    }
    d.dx = move;
    applyTransform(move, false);
  };

  const endDrag = (e) => {
    const d = dragRef.current;
    if (!d.active || (e && e.pointerId !== d.pointerId)) return;
    d.active = false;

    if (!d.moved) return;

    setDragging(false);
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 60);

    const threshold = Math.min(80, stepRef.current * 0.18);
    if (d.dx < -threshold && index < maxIndex) goTo(index + 1);
    else if (d.dx > threshold && index > 0) goTo(index - 1);
    else applyTransform(0, true);

    d.dx = 0;
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    }
  };

  /* ---------------------------------------------------------
     3D CARD TILT (mouse devices only)
     --------------------------------------------------------- */

  useEffect(() => {
    const root = trackRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }

    const cards = Array.from(root.querySelectorAll('.zm-card'));

    const bound = cards.map((card) => {
      const move = (e) => {
        if (dragRef.current.moved) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

        gsap.to(card, {
          rotationY: (px - 0.5) * 10,
          rotationX: -(py - 0.5) * 8,
          y: -8,
          transformPerspective: 1000,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const leave = () => {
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
      bound.forEach(({ card, move, leave }) => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', leave);
        gsap.killTweensOf(card);
      });
    };
  }, []);

  /* ---------------------------------------------------------
     GSAP + SCROLLTRIGGER
     Content is visible by default in CSS. A scroll-position
     fallback reveals anything ScrollTrigger missed.
     --------------------------------------------------------- */

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return undefined;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const wide = window.matchMedia('(min-width: 768px)').matches;
    const items = [];
    let scrollRaf = 0;
    let refreshTimer = 0;

    const q = (s) => root.querySelector(s);
    const qa = (s) => Array.from(root.querySelectorAll(s));

    const reg = (el, play, start = 'top 88%') => {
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
      /* ---------- HERO ---------- */
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          '.zm-hero-line-in',
          { yPercent: 115 },
          { yPercent: 0, duration: 1.05, stagger: 0.16 }
        )
        .fromTo(
          '.zm-hero-sub',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          '-=0.5'
        )
        .fromTo(
          '.zm-hero-desc',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          '-=0.55'
        )
        .fromTo(
          '.zm-hero-accent',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
          '-=0.5'
        );

      /* ---------- MENTOR CARDS ---------- */
      const slides = qa('.zm-slide');
      const photos = qa('.zm-photo-img');
      const controls = qa('.zm-nav, .zm-dots');

      gsap.set(slides, { opacity: 0, y: 70, rotationX: -8 });
      gsap.set(photos, { scale: 1.3 });
      gsap.set(qa('.zm-photo'), { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(controls, { opacity: 0 });

      reg(
        q('.zm-carousel'),
        () => {
          gsap
            .timeline({ defaults: { ease: 'power3.out' } })
            .to(slides, {
              opacity: 1,
              y: 0,
              rotationX: 0,
              duration: 0.9,
              stagger: 0.14,
              transformPerspective: 1000,
            })
            .to(
              qa('.zm-photo'),
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1.1,
                stagger: 0.14,
                ease: 'power4.out',
              },
              0.1
            )
            .to(
              photos,
              { scale: 1, duration: 1.4, stagger: 0.14, ease: 'power3.out' },
              0.1
            )
            .to(controls, { opacity: 1, duration: 0.6 }, '-=0.4');
        },
        'top 85%'
      );

      /* ---------- WEBINAR ---------- */
      const webBits = qa('.zm-web-badge, .zm-web-desc, .zm-web-cta');
      const webLines = qa('.zm-web-line-in');
      const panel = q('.zm-panel');
      const rows = qa('.zm-row');
      const cells = qa('.zm-cal-cell');

      gsap.set(webBits, { opacity: 0, y: 24 });
      gsap.set(webLines, { yPercent: 115 });
      if (panel) {
        gsap.set(panel, {
          opacity: 0,
          y: 50,
          rotationY: -14,
          transformPerspective: 1100,
        });
      }
      gsap.set(rows, { opacity: 0, x: 30 });
      gsap.set(cells, { opacity: 0, scale: 0.2 });

      reg(
        q('.zm-web-left'),
        () => {
          gsap
            .timeline({ defaults: { ease: 'power3.out' } })
            .to('.zm-web-badge', { opacity: 1, y: 0, duration: 0.6 })
            .to(
              webLines,
              { yPercent: 0, duration: 1, stagger: 0.14 },
              '-=0.3'
            )
            .to('.zm-web-desc', { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
            .to('.zm-web-cta', { opacity: 1, y: 0, duration: 0.7 }, '-=0.4');
        },
        'top 85%'
      );

      reg(
        panel,
        () => {
          gsap
            .timeline({ defaults: { ease: 'power3.out' } })
            .to(panel, {
              opacity: 1,
              y: 0,
              rotationY: 0,
              duration: 1.1,
            })
            .to(
              rows,
              { opacity: 1, x: 0, duration: 0.6, stagger: 0.12 },
              '-=0.6'
            )
            .to(
              cells,
              {
                opacity: 1,
                scale: 1,
                duration: 0.5,
                stagger: { each: 0.018, from: 'start' },
                ease: 'back.out(2)',
              },
              '-=0.7'
            );
        },
        'top 88%'
      );

      /* ---------- PARALLAX (tablet / desktop) ---------- */
      if (wide) {
        const heroInner = q('.zm-hero-inner');
        const heroCanvas = q('.zm-hero-canvas');
        const webCanvas = q('.zm-web-canvas');

        if (heroInner) {
          gsap.to(heroInner, {
            yPercent: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: q('.zm-hero'),
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        if (heroCanvas) {
          gsap.to(heroCanvas, {
            yPercent: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: q('.zm-hero'),
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        qa('.zm-orb').forEach((orb, i) => {
          gsap.to(orb, {
            y: i % 2 ? 160 : -160,
            ease: 'none',
            scrollTrigger: {
              trigger: orb.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        });

        if (webCanvas) {
          gsap.to(webCanvas, {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: q('.zm-web'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }
    }, root);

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

  /* =========================================================
     RENDER
     ========================================================= */

  const shownRows = WEBINAR.rows.filter((r) => r.value);
  const dayRow = WEBINAR.rows.find((r) => r.key === 'day');

  return (
    <div className="zm-root" ref={rootRef}>
      {/* ================= MENTORS ================= */}

      <section className="mentors-section">
        {/* ---------- HERO ---------- */}
        <div className="zm-hero" ref={heroRef}>
          <canvas
            ref={heroCanvasRef}
            className="zm-hero-canvas"
            aria-hidden="true"
          />
          <div className="zm-hero-glow" aria-hidden="true" />

          <div className="zm-hero-inner">
            <h2
              className="zm-hero-title"
              aria-label="Meet our expert mentors"
            >
              <span className="zm-line" aria-hidden="true">
                <span className="zm-hero-line-in">MEET OUR</span>
              </span>
              <span className="zm-line" aria-hidden="true">
                <span className="zm-hero-line-in">
                  <span className="zm-yellow">EXPERT MENTORS</span>
                </span>
              </span>
            </h2>

            <h3 className="zm-hero-sub">
              LEARN FROM EXPERIENCE. DEVELOP YOUR TRADING KNOWLEDGE.
            </h3>

            <p className="zm-hero-desc">
              Learn from experienced trading mentors who guide students through
              financial markets, trading strategies, technical analysis, and
              practical market knowledge.
            </p>

            <div className="zm-hero-accent" aria-hidden="true" />
          </div>
        </div>

        {/* ---------- CAROUSEL ---------- */}
        <div className="zm-stage">
          <div className="zm-orb zm-orb-a" aria-hidden="true" />
          <div className="zm-orb zm-orb-b" aria-hidden="true" />

          <div
            className="zm-carousel"
            ref={carouselRef}
            style={{ '--zm-v': visible, '--zm-gap': `${gap}px` }}
            role="region"
            aria-roledescription="carousel"
            aria-label="Expert mentors"
            tabIndex={0}
            onKeyDown={onKeyDown}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={() => setHovering(false)}
          >
            <button
              type="button"
              className="zm-nav zm-prev"
              onClick={prevSlide}
              aria-label="Previous mentor"
            >
              <Chevron dir="prev" />
            </button>

            <div
              className={`zm-viewport${dragging ? ' is-dragging' : ''}`}
              ref={viewportRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClickCapture={(e) => {
                if (suppressClickRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <div className="zm-track" ref={trackRef}>
                {mentorsList.map((mentor, i) => {
                  const isActive = i === activeIndex;
                  const inWindow = i >= index && i < index + visible;

                  return (
                    <div
                      className={`zm-slide${isActive ? ' is-active' : ''}`}
                      key={mentor.name}
                      aria-hidden={!inWindow}
                    >
                      <div className="zm-scale">
                        <article className="zm-card">
                          <div className="zm-photo">
                            <img
                              src={mentor.image}
                              alt={mentor.name}
                              className="zm-photo-img"
                              draggable="false"
                              loading="lazy"
                            />
                            <span className="zm-photo-tint" />
                            <span className="zm-photo-fade" />
                            <span className="zm-scan" />
                            <span className="zm-exp">{mentor.experience}</span>
                          </div>

                          <div className="zm-info">
                            <h3 className="zm-name">
                              <span>{mentor.name}</span>
                            </h3>
                            <div className="zm-name-line" />

                            <span className="zm-role">{mentor.role}</span>
                            <p className="zm-bio">{mentor.bio}</p>

                            <div className="zm-stats">
                              <div className="zm-stat">
                                <span className="zm-stat-num">
                                  {mentor.stats.students}
                                </span>
                                <span className="zm-stat-label">Students</span>
                              </div>
                              <div className="zm-stat">
                                <span className="zm-stat-num">
                                  {mentor.stats.winRate}
                                </span>
                                <span className="zm-stat-label">Win Rate</span>
                              </div>
                              <div className="zm-stat">
                                <span className="zm-stat-num">
                                  {mentor.stats.rating}
                                </span>
                                <span className="zm-stat-label">Rating</span>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="zm-nav zm-next"
              onClick={nextSlide}
              aria-label="Next mentor"
            >
              <Chevron dir="next" />
            </button>

            <div className="zm-dots" role="group" aria-label="Choose mentors">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`zm-dot${i === index ? ' is-on' : ''}`}
                  onClick={() => goTo(i)}
                  aria-label={`Show mentors ${i + 1} of ${maxIndex + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIVE WEBINAR ================= */}

      
              
    </div>
  );
}