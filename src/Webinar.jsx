import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Webinar.css";

/* ---------------------------------------------------------
   IMAGES & VIDEOS  ->  src/assets/
   Keep these imports matching your real files.
   Remove the // only after the file is in src/assets/
   --------------------------------------------------------- */
// VIDEO SECTION COVER PHOTO (separate from video thumbnails)
import videoCoverImg from "./assets/webina-cover.png";

// OFFLINE SEMINAR main photo
import seminarMainImg from "./assets/webina-cover.png";

// SEMINAR gallery photos
import seminar1Img from "./assets/seminar1.png";
import seminar2Img from "./assets/seminar2.png";
import seminar3Img from "./assets/seminar3.png";

// WEBINAR moments photos
import webinar1Img from "./assets/webinar1.png";
import webinar2Img from "./assets/webinar2.png";
import webinar3Img from "./assets/webinar3.png";

// WEBINAR videos and their thumbnails
import video1 from "./assets/webinar-video1.mp4";
import video2 from "./assets/webinar-video2.mp4";
import thumb1Img from "./assets/webina-cover.png";

/* After importing, connect the files here */
const VIDEO_COVER = null; // change to: videoCoverImg
const COVER_POSITION_DESKTOP = "50% 50%"; // "left right  top bottom"
const COVER_POSITION_MOBILE = "50% 50%"; // e.g. "70% 40%" keeps the right side visible
const SEMINAR_MAIN_PHOTO = null; // change to: seminarMainImg

// New seminar every month? Import the photo and add one line (newest first).
const SEMINAR_PHOTOS = [
  { src: seminar1Img, title: "Monthly Seminar Moment 1" },
  { src: seminar2Img, title: "Monthly Seminar Moment 2" },
  { src: seminar3Img, title: "Monthly Seminar Moment 3" },
];

const WEBINAR_PHOTOS = [
  { src: webinar1Img, title: "Webinar Moment 1" },
  { src: webinar2Img, title: "Webinar Moment 2" },
  { src: webinar3Img, title: "Webinar Moment 3" },
];

const VIDEOS = [
  { src: video1, poster: thumb1Img, title: "Live Session Highlights" },
  { src: video2, title: "Market Discussion" },
];

/* ---------------------------------------------------------
   LINKS
   --------------------------------------------------------- */
const WEBINAR_URL = ""; // your existing Google Meet / webinar registration link
const PAST_WEBINARS_URL = ""; // "" = scroll to the video section
const WHATSAPP_NUMBER = "919207248038"; // both forms are sent to +91 92072 48038
const SEMINAR_MAP_URL = "https://maps.app.goo.gl/abUmXPqcyDSr2FSL8?g_st=ic"; // ZONEX office on Google Maps
const SESSION_MINUTES = 90; // how long the LIVE state lasts

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   IST SCHEDULE: every Friday, 8:30 PM IST (UTC+05:30, no DST)
   Works the same whatever the visitor's own timezone is.
   ========================================================= */
const IST_OFFSET = 330 * 60 * 1000;
const DAY = 86400000;
const WEEK = 7 * DAY;

export function getWebinarState(now = Date.now(), sessionMinutes = SESSION_MINUTES) {
  const length = sessionMinutes * 60000;
  const ist = new Date(now + IST_OFFSET); // read with getUTC* to get IST values
  const toFriday = (5 - ist.getUTCDay() + 7) % 7;
  let start =
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + toFriday, 20, 30) - IST_OFFSET;

  if (now >= start + length) start += WEEK;
  if (now < start - WEEK + length) start -= WEEK; // previous session still running

  const isLive = now >= start && now < start + length;
  const remaining = Math.max(0, (isLive ? start + length : start) - now);
  const total = Math.ceil(remaining / 1000);

  return {
    isLive,
    start,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function useWebinarClock() {
  const [state, setState] = useState(() => getWebinarState());
  useEffect(() => {
    const tick = () => setState(getWebinarState());
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return state;
}

/* ---------- Icons ---------- */
const Icon = ({ d, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={d} />
  </svg>
);
const ICONS = {
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  video: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6",
  expert: "M12 3l9 5-9 5-9-5zM6 10v6c3 3 9 3 12 0v-6M21 8v6",
  chat: "M4 4h16v12H9l-5 4zM8 12l3-3 2 2 3-4",
  hands: "M12 3v4M5 6l3 3M19 6l-3 3M9 21v-5l-3-4 2-1 3 3V9h2v5l3-3 2 1-3 4v5",
  repeat: "M17 3l4 4-4 4M21 7H8a5 5 0 0 0-5 5M7 21l-4-4 4-4M3 17h13a5 5 0 0 0 5-5",
  pin: "M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  network: "M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10.5 8.5L6.5 15.5M13.5 8.5l4 7M8 18h8",
  image: "M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M16 9h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
};

const SCHEDULE = [
  { icon: "calendar", label: "Schedule", value: "Every Friday" },
  { icon: "clock", label: "Time", value: "8:30 PM IST" },
  { icon: "video", label: "Platform", value: "Google Meet" },
  { icon: "user", label: "Hosted by", value: "ZONEX EDU HUB" },
];

const BENEFITS = [
  { icon: "expert", title: "Expert Knowledge", text: "Learn trading concepts and strategies from experienced professionals." },
  { icon: "chat", title: "Live Market Discussions", text: "Understand market movements and real-world trading scenarios." },
  { icon: "hands", title: "Interactive Learning", text: "Ask questions and interact directly during live sessions." },
  { icon: "repeat", title: "Weekly Knowledge", text: "Stay consistent with a dedicated weekly learning experience." },
];

const SEMINAR_CARDS = [
  { icon: "hands", title: "Direct Mentor Interaction", text: "Meet and interact with trading mentors in person." },
  { icon: "chart", title: "Market Knowledge", text: "Explore financial market concepts and trading strategies." },
  { icon: "chat", title: "Live Discussions", text: "Participate in educational discussions and exchange ideas." },
  { icon: "network", title: "Student Networking", text: "Connect with other learners and become part of the ZONEX community." },
];

const COMPARE = [
  { tag: "ONLINE", title: "WEEKLY ONLINE WEBINARS", items: [["calendar", "Every Friday"], ["clock", "8:30 PM IST"], ["video", "Google Meet"], ["expert", "Learn from anywhere"], ["chat", "Interactive online sessions"]] },
  { tag: "OFFLINE", title: "MONTHLY OFFLINE SEMINARS", items: [["calendar", "Once every month"], ["pin", "ZONEX Office, Palarivattom"], ["expert", "In-person learning"], ["hands", "Direct mentor interaction"], ["network", "Student networking"]] },
];

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });

/* Pointer-driven 3D tilt (mouse only, so touch scrolling stays smooth) */
const tilt = {
  onPointerMove: (e) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 11}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  },
  onPointerLeave: (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  },
};

/* ---------- Background pieces ---------- */
const CANDLES = [38, 54, 46, 70, 62, 84, 58, 76, 96, 82, 110, 92, 120, 104, 134, 118];

function Candles({ className = "" }) {
  return (
    <div className={`wb-candles ${className}`} aria-hidden="true">
      {CANDLES.map((h, i) => (
        <span key={i} className={i % 3 === 2 ? "is-down" : ""}
          style={{ "--h": `${h / 1.5}%`, "--d": `${i * -0.37}s` }}>
          <i />
        </span>
      ))}
    </div>
  );
}

function ChartLines() {
  const a = "M0 230 L90 200 150 215 240 150 310 175 400 120 480 140 570 80 650 110 740 60 820 85 910 35 1000 50";
  const b = "M0 270 L110 250 190 265 280 210 380 235 470 190 560 205 660 160 760 180 870 120 1000 135";
  return (
    <svg className="wb-lines" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
      <path d={a} />
      <path d={b} />
    </svg>
  );
}

function Particles() {
  return (
    <div className="wb-particles" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <span key={i} style={{
          left: `${(i * 41 + 7) % 100}%`, top: `${(i * 67 + 13) % 100}%`,
          "--d": `${(i % 9) * -1.1}s`, "--t": `${7 + (i % 6)}s`,
        }} />
      ))}
    </div>
  );
}

/* ---------- Buttons ---------- */
function ActionButton({ href, onClick, variant = "solid", children, className = "" }) {
  const cls = `wb-btn wb-btn--${variant} ${className}`;
  const body = (<><span>{children}</span><Icon d={ICONS.arrow} /></>);
  if (href) {
    const external = /^https?:/i.test(href);
    return (
      <a className={cls} href={href} onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {body}
      </a>
    );
  }
  return <button type="button" className={cls} onClick={onClick}>{body}</button>;
}

/* ---------- Countdown ---------- */
function Ring({ value, max, label }) {
  const text = String(value).padStart(2, "0");
  const R = 44;
  const C = 2 * Math.PI * R;
  return (
    <div className="wb-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} className="wb-ring__track" />
        <circle cx="50" cy="50" r={R} className="wb-ring__bar"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(value / max, 1))} />
      </svg>
      <div className="wb-ring__content">
        <strong key={text}>{text}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

function Countdown({ clock, onRegister }) {
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(clock.start);

  return (
    <aside className={`wb-panel ${clock.isLive ? "is-live" : ""}`}>
      <div className="wb-panel__top">
        <div className="wb-calendar"><Icon d={ICONS.calendar} /></div>
        <span className="wb-status" role="status">
          <i />{clock.isLive ? "LIVE NOW" : "UPCOMING"}
        </span>
      </div>

      <h2 className="wb-panel__title">FRIDAY TRADING MASTERCLASS</h2>
      <p className="wb-panel__date">{clock.isLive ? "Session in progress" : `Next session: ${date}`}</p>
      <p className="wb-panel__caption">{clock.isLive ? "Live session window closes in" : "Starts in"}</p>

      <div className="wb-timer" role="timer"
        aria-label={`${clock.days} days, ${clock.hours} hours, ${clock.minutes} minutes`}>
        <Ring value={clock.days} max={7} label="Days" />
        <Ring value={clock.hours} max={24} label="Hours" />
        <Ring value={clock.minutes} max={60} label="Minutes" />
        <Ring value={clock.seconds} max={60} label="Seconds" />
      </div>

      <div className="wb-panel__meta">
        <span><Icon d={ICONS.clock} />Every Friday at 8:30 PM IST</span>
        <span><Icon d={ICONS.video} />Google Meet</span>
      </div>

      <ActionButton href={WEBINAR_URL} onClick={onRegister} className="wb-btn--block">
        {clock.isLive ? "JOIN LIVE NOW" : "JOIN WEBINAR"}
      </ActionButton>
      <Candles className="wb-candles--panel" />
    </aside>
  );
}

/* ---------- Modal (video player + photo viewer) ---------- */
function Modal({ items, index, type, onChange, onClose }) {
  const ref = useRef(null);
  const touchX = useRef(null);
  const item = items[index];
  const step = useCallback(
    (n) => onChange((index + n + items.length) % items.length),
    [index, items.length, onChange]
  );

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector(".wb-modal__close")?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (type === "photo" && e.key === "ArrowLeft") step(-1);
      if (type === "photo" && e.key === "ArrowRight") step(1);
      if (e.key === "Tab") {
        const nodes = [...ref.current.querySelectorAll("button, video")];
        const i = nodes.indexOf(document.activeElement);
        e.preventDefault();
        nodes[(i + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step, type]);

  return createPortal(
    <div className="wb-modal" ref={ref} role="dialog" aria-modal="true" aria-label={item.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (type !== "photo" || touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
        touchX.current = null;
      }}>
      <div className="wb-modal__box">
        <div className="wb-modal__bar">
          <p>{item.title}</p>
          <button type="button" className="wb-modal__close" onClick={onClose} aria-label="Close">
            <Icon d={ICONS.close} />
          </button>
        </div>
        {type === "video"
          ? <video key={item.src} src={item.src} poster={item.poster} controls autoPlay playsInline tabIndex={0} />
          : <img key={item.src} src={item.src} alt={item.title} />}
        {type === "photo" && items.length > 1 && (
          <div className="wb-modal__nav">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><Icon d={ICONS.prev} /></button>
            <span>{index + 1} / {items.length}</span>
            <button type="button" onClick={() => step(1)} aria-label="Next photo"><Icon d={ICONS.next} /></button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ---------- Shared ---------- */
const Words = ({ text, accent = false }) =>
  text.split(" ").map((w, i) => (
    <React.Fragment key={i}>
      <span className="wb-word"><span className={accent ? "wb-accent" : ""}>{w}</span></span>{" "}
    </React.Fragment>
  ));

const SectionHead = ({ kicker, title, text }) => (
  <header className="wb-head" data-reveal>
    {kicker && <span className="wb-kicker">{kicker}</span>}
    <h2>{title}</h2>
    {text && <p>{text}</p>}
  </header>
);

/* Honest placeholder shown until real photos / videos are added */
const Placeholder = ({ icon, title, text }) => (
  <div className="wb-placeholder" data-reveal>
    <div className="wb-placeholder__tile wb-placeholder__tile--big">
      <Icon d={ICONS[icon]} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
    <div className="wb-placeholder__tile" aria-hidden="true"><Icon d={ICONS[icon]} /></div>
    <div className="wb-placeholder__tile" aria-hidden="true"><Icon d={ICONS[icon]} /></div>
  </div>
);

function Gallery({ photos, onOpen, featured = false }) {
  return (
    <div className={`wb-masonry ${featured ? "wb-masonry--featured" : ""} ${photos.length < 3 ? "wb-masonry--few" : ""}`}>
      {photos.map((p, i) => (
        <div className="wb-photo-wrap" key={`${p.src}-${i}`}>
          <button type="button" className="wb-photo" aria-label={`View ${p.title}`} onClick={() => onOpen(photos, i)}>
            <img src={p.src} alt={p.title} loading="lazy" decoding="async" />
            <span className="wb-photo__caption">{p.title}</span>
          </button>
        </div>
      ))}
    </div>
  );
}

const Cards = ({ items }) => (
  <div className="wb-cards" data-stagger>
    {items.map((c, i) => (
      <div key={c.title}>
        <article className="wb-card" {...tilt}>
          <span className="wb-card__num">0{i + 1}</span>
          <span className="wb-card__icon"><Icon d={ICONS[c.icon]} /></span>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </article>
      </div>
    ))}
  </div>
);

/* ---------- Registration forms (sent to WhatsApp) ---------- */
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" })
    .format(new Date(value));
const todayIST = () => new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 10);

/* The next 6 webinar Fridays, skipping a session that is already running */
const upcomingFridays = () => {
  const { start, isLive } = getWebinarState();
  const first = isLive ? start + WEEK : start;
  return Array.from({ length: 6 }, (_, i) => formatDate(first + i * WEEK + IST_OFFSET));
};

const Field = ({ label, wide, children }) => (
  <label className={wide ? "is-wide" : ""}>{label}{children}</label>
);

const Select = ({ name, options, placeholder }) => (
  <select name={name} defaultValue="" required>
    <option value="" disabled>{placeholder}</option>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

function RegistrationForm({ heading, button, rows, children }) {
  const [status, setStatus] = useState({ text: "", link: "" });

  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k) => String(data.get(k) || "").trim();
    const fail = (text) => setStatus({ text, link: "" });

    if (!get("name")) return fail("Please enter your full name.");
    const digits = get("phone").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) return fail("Please enter a valid phone number.");
    if (data.has("date") && get("date") < todayIST()) return fail("Please choose today or a future date.");

    const lines = [
      `*${heading}*`,
      "",
      `Name: ${get("name")}`,
      `Phone: ${get("phone")}`,
      `Email: ${get("email")}`,
      ...rows.map(([label, key]) => {
        const value = key === "date" ? formatDate(get(key)) : get(key);
        return `${label}: ${value || "-"}`;
      }),
    ];
    const link = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(link, "_blank", "noopener,noreferrer");
    setStatus({ text: "Press send in WhatsApp to complete your registration.", link });
  };

  return (
    <form className="wb-form" onSubmit={submit}>
      <Field label="Full Name"><input name="name" autoComplete="name" placeholder="Your full name" required /></Field>
      <Field label="Phone Number"><input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="10-digit mobile number" required /></Field>
      <Field label="Email Address" wide><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></Field>
      {children}
      <button type="submit" className="wb-btn wb-btn--solid wb-btn--block">
        <span>{button}</span><Icon d={ICONS.arrow} />
      </button>
      <p className="wb-form__note">Your details are sent on WhatsApp to +91 92072 48038.</p>
      <p className="wb-form__msg" role="status">
        {status.text} {status.link && <a href={status.link} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>}
      </p>
    </form>
  );
}

const WebinarForm = () => (
  <RegistrationForm
    heading="ZONEX Live Webinar Registration (Online)"
    button="REGISTER FOR LIVE WEBINAR"
    rows={[["Webinar Friday (8:30 PM IST)", "friday"], ["Trading experience", "level"], ["Topic of interest", "topic"], ["Question for the mentor", "question"]]}
  >
    <Field label="Webinar Friday (8:30 PM IST)"><Select name="friday" placeholder="Choose a Friday" options={upcomingFridays()} /></Field>
    <Field label="Trading Experience"><Select name="level" placeholder="Choose your level" options={LEVELS} /></Field>
    <Field label="Topic You Want to Learn" wide>
      <Select name="topic" placeholder="Choose a topic" options={["Trading basics", "Trading strategies", "Understanding market movements", "Live market discussion"]} />
    </Field>
    <Field label="Question for the Mentor (optional)" wide><textarea name="question" rows="3" placeholder="What would you like to ask in the live session?" /></Field>
  </RegistrationForm>
);

const SeminarForm = () => (
  <RegistrationForm
    heading="ZONEX Offline Seminar Registration (Palarivattom)"
    button="REGISTER FOR OFFLINE SEMINAR"
    rows={[["Preferred seminar date", "date"], ["Number of seats", "seats"], ["Trading experience", "level"], ["Coming from", "place"], ["Message", "message"]]}
  >
    <Field label="Preferred Seminar Date"><input name="date" type="date" min={todayIST()} required /></Field>
    <Field label="Number of Seats"><Select name="seats" placeholder="Choose seats" options={["1", "2", "3", "4", "5 or more"]} /></Field>
    <Field label="Trading Experience"><Select name="level" placeholder="Choose your level" options={LEVELS} /></Field>
    <Field label="Your Place / City"><input name="place" autoComplete="address-level2" placeholder="e.g. Kochi" required /></Field>
    <Field label="Message (optional)" wide><textarea name="message" rows="3" placeholder="Anything you want to know about the seminar?" /></Field>
  </RegistrationForm>
);

/* ---------- Page ---------- */
export default function Webinar() {
  const root = useRef(null);
  const clock = useWebinarClock();
  const [modal, setModal] = useState(null);

  const closeModal = useCallback(() => setModal(null), []);
  const changeModal = useCallback((index) => setModal((m) => ({ ...m, index })), []);
  const openPhoto = (items, index) => setModal({ type: "photo", items, index });
  const openVideo = (index) => setModal({ type: "video", items: VIDEOS, index });

  // With no Meet link set, join buttons take visitors to the webinar form
  const joinWebinar = () => {
    if (!WEBINAR_URL) goTo("register-webinar");
  };
  const playVideos = () => (VIDEOS.length ? openVideo(0) : goTo("video-gallery"));

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = (sel) => gsap.utils.toArray(sel);

      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".wb-hero .wb-kicker", { y: 20, autoAlpha: 0, duration: 0.6 })
        .from(".wb-hero h1 .wb-word > span", { yPercent: 115, duration: 1, stagger: 0.07 }, "-=0.3")
        .from(".wb-hero__text", { y: 30, autoAlpha: 0, duration: 0.7 }, "-=0.6")
        .from(".wb-portal-wrap", { y: 80, rotateX: -22, autoAlpha: 0, duration: 1.1, stagger: 0.16, clearProps: "transform" }, "-=0.5");

      gsap.to(".wb-glow", { xPercent: -20, yPercent: 15, scale: 1.2, duration: 8, yoyo: true, repeat: -1, ease: "sine.inOut" });

      gsap.to(".wb-hero__backdrop", { yPercent: 18, ease: "none",
        scrollTrigger: { trigger: ".wb-hero", start: "top top", end: "bottom top", scrub: true } });

      q("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 48, autoAlpha: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });

      q("[data-stagger]").forEach((group) => {
        gsap.from(group.children, { y: 64, autoAlpha: 0, duration: 0.85, stagger: 0.12, ease: "power3.out",
          clearProps: "transform", scrollTrigger: { trigger: group, start: "top 88%", once: true } });
      });

      q("[data-curtain], .wb-photo").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut", clearProps: "clipPath",
            scrollTrigger: { trigger: el.parentElement, start: "top 90%", once: true } });
      });

      q("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -5, scale: 1.14 }, { yPercent: 5, scale: 1.14, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      q("[data-words]").forEach((el) => {
        gsap.from(el.querySelectorAll(".wb-word > span"), { yPercent: 115, duration: 0.9, stagger: 0.07,
          ease: "power4.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });

      gsap.from(".wb-link i", { scale: 0, duration: 1.2, ease: "power2.inOut",
        scrollTrigger: { trigger: ".wb-compare", start: "top 75%", once: true } });
    });

    // Recalculate trigger positions when media changes the page height.
    const el = root.current;
    const refresh = () => ScrollTrigger.refresh();
    el.addEventListener("load", refresh, true);
    el.addEventListener("loadedmetadata", refresh, true);
    return () => {
      el.removeEventListener("load", refresh, true);
      el.removeEventListener("loadedmetadata", refresh, true);
      mm.revert();
    };
  }, []);

  return (
    <div className="wb" ref={root}>
      {/* 1. HERO */}
      <section className="wb-hero">
        <div className="wb-hero__backdrop" aria-hidden="true">
          <div className="wb-floor" />
          <Candles className="wb-candles--hero" />
          <ChartLines />
        </div>
        <div className="wb-glow" aria-hidden="true" />
        <Particles />
        <div className="wb-wrap">
          <span className="wb-kicker">ZONEX EVENTS &amp; LEARNING EXPERIENCES</span>
          <h1>
            <span className="wb-line"><Words text="LEARN ONLINE." /></span>
            <span className="wb-line wb-line--outline"><Words text="CONNECT IN PERSON." /></span>
            <span className="wb-line"><Words text="GROW WITH ZONEX." accent /></span>
          </h1>
          <p className="wb-hero__text">
            Experience trading education through our weekly live webinars and monthly offline seminars.
            Connect with experienced mentors, explore trading strategies, and become part of the ZONEX learning community.
          </p>
          <div className="wb-portals">
            <div className="wb-portal-wrap">
              <article className="wb-portal wb-portal--online" {...tilt}>
                <span className="wb-portal__num">01</span>
                <span className="wb-status"><i />{clock.isLive ? "LIVE NOW" : "ONLINE"}</span>
                <h2>LIVE WEBINARS</h2>
                <p><b>Every Friday | 8:30 PM IST</b>Platform: Google Meet</p>
                <ActionButton href={WEBINAR_URL} onClick={joinWebinar}>JOIN LIVE WEBINAR</ActionButton>
              </article>
            </div>
            <div className="wb-portal-wrap">
              <article className="wb-portal wb-portal--offline" {...tilt}>
                <span className="wb-portal__num">02</span>
                <span className="wb-status"><i />IN PERSON</span>
                <h2>OFFLINE SEMINARS</h2>
                <p><b>Once Every Month</b>Location: Palarivattom, Kerala</p>
                <ActionButton onClick={() => goTo("seminars")}>EXPLORE SEMINARS</ActionButton>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WEEKLY WEBINAR */}
      <section className="wb-section wb-section--alt" id="webinar">
        <div className="wb-wrap">
          <div className="wb-live">
            <div className="wb-live__copy" data-reveal>
              <span className="wb-kicker">MASTER THE MARKET.</span>
              <h2>WEEKLY LIVE TRADING WEBINARS</h2>
              <p>
                Join our weekly live trading webinars to explore market movements, understand trading concepts,
                learn strategies, and interact with experienced mentors.
              </p>
              <p>
                Join our exclusive weekly trading webinars and learn directly from experienced mentors. Discover
                strategies, understand market movements, and improve your trading knowledge.
              </p>
              <ul className="wb-schedule">
                {SCHEDULE.map((s) => (
                  <li key={s.label}>
                    <Icon d={ICONS[s.icon]} />
                    <div><small>{s.label}</small><b>{s.value}</b></div>
                  </li>
                ))}
              </ul>
              <ActionButton variant="ghost" href={PAST_WEBINARS_URL}
                onClick={PAST_WEBINARS_URL ? undefined : () => goTo("videos")}>
                EXPLORE PAST WEBINARS
              </ActionButton>
            </div>
            <div data-reveal><Countdown clock={clock} onRegister={joinWebinar} /></div>
          </div>
          <h3 className="wb-subtitle" data-reveal>WHY JOIN OUR WEBINARS?</h3>
          <Cards items={BENEFITS} />
        </div>
      </section>

      {/* 3. MONTHLY OFFLINE SEMINAR */}
      <section className="wb-section wb-seminar" id="seminars">
        <div className="wb-wrap wb-split">
          <div className="wb-split__copy" data-reveal>
            <span className="wb-badge">MONTHLY SEMINAR</span>
            <h2>EXPERIENCE TRADING EDUCATION IN PERSON.</h2>
            <h3>ZONEX MONTHLY OFFLINE SEMINARS</h3>
            <p>Step beyond online learning and experience trading education in person at ZONEX.</p>
            <p>
              Join our monthly offline seminars at our Palarivattom office, where students can connect with mentors,
              explore trading concepts, participate in educational discussions, and interact with the ZONEX learning community.
            </p>
            <dl className="wb-details">
              <div><dt>Event</dt><dd>Monthly Offline Trading Seminar</dd></div>
              <div><dt>Frequency</dt><dd>Once Every Month</dd></div>
              <div><dt>Location</dt><dd>ZONEX Office, Palarivattom, Kerala</dd></div>
            </dl>
            <div className="wb-split__actions">
              <ActionButton onClick={() => goTo("register-seminar")}>REGISTER FOR SEMINAR</ActionButton>
              <ActionButton variant="ghost" href={SEMINAR_MAP_URL}>VIEW ON GOOGLE MAPS</ActionButton>
            </div>
          </div>
          <div className="wb-split__visual">
            <figure className="wb-frame" data-curtain>
              {SEMINAR_MAIN_PHOTO ? (
                <img src={SEMINAR_MAIN_PHOTO} alt="ZONEX offline trading seminar" loading="lazy" data-parallax />
              ) : (
                <div className="wb-frame__empty">
                  <ChartLines />
                  <p>Seminar photograph coming soon</p>
                </div>
              )}
            </figure>
            <a className="wb-location" href={SEMINAR_MAP_URL} target="_blank" rel="noopener noreferrer"
              aria-label="Open ZONEX Office, Palarivattom in Google Maps">
              <span className="wb-pin"><Icon d={ICONS.pin} /></span>
              <span><b>Palarivattom, Kerala</b><small>ZONEX Office</small><em>Get directions &rarr;</em></span>
            </a>
          </div>
        </div>
      </section>

      {/* 4. SEMINAR EXPERIENCE */}
      <section className="wb-section wb-section--alt">
        <div className="wb-wrap">
          <SectionHead title="MORE THAN A SEMINAR. AN EXPERIENCE." />
          <Cards items={SEMINAR_CARDS} />
        </div>
      </section>

      {/* 5. VIDEO COVER  +  6. VIDEO SHOWCASE */}
      <section className="wb-videos-section" id="videos">
        <div className={`wb-cover ${VIDEO_COVER ? "" : "wb-cover--empty"}`} data-curtain
          style={{ "--pos": COVER_POSITION_DESKTOP, "--pos-mobile": COVER_POSITION_MOBILE }}>
          {VIDEO_COVER
            ? <img src={VIDEO_COVER} alt="" loading="lazy" data-parallax />
            : <><div className="wb-floor" /><Candles className="wb-candles--cover" /></>}
          <div className="wb-cover__shade" />
          <div className="wb-wrap wb-cover__content">
            <h2 data-words><Words text="EXPERIENCE OUR WEBINARS" /></h2>
            <p>Explore highlights, lessons, and memorable moments from our previous live trading sessions.</p>
            <button type="button" className="wb-playbig" onClick={playVideos}>
              <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" /></svg></span>
              PLAY VIDEOS
            </button>
          </div>
        </div>
        <div className="wb-wrap wb-videos-body" id="video-gallery">
          {VIDEOS.length ? (
            <div className="wb-videos" data-stagger>
              {VIDEOS.map((v, i) => (
                <div key={v.src}>
                  <button type="button" className="wb-video" onClick={() => openVideo(i)}>
                    <span className="wb-video__thumb">
                      {v.poster
                        ? <img src={v.poster} alt="" loading="lazy" />
                        : <video src={`${v.src}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} />}
                      <span className="wb-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" /></svg></span>
                    </span>
                    <span className="wb-video__title">{v.title}</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <Placeholder icon="video" title="Session videos are coming soon" text="Join us this Friday at 8:30 PM IST to experience a session live." />
          )}
        </div>
      </section>

      {/* 7. SEMINAR GALLERY */}
      <section className="wb-section wb-section--alt">
        <div className="wb-wrap">
          <SectionHead kicker="OFFLINE" title="MOMENTS FROM ZONEX SEMINARS" text="A glimpse into our offline learning experiences and student interactions." />
          {SEMINAR_PHOTOS.length
            ? <Gallery photos={SEMINAR_PHOTOS} onOpen={openPhoto} featured />
            : <Placeholder icon="image" title="Seminar moments will appear here" text="New photographs will be added from our monthly seminars." />}
        </div>
      </section>

      {/* 8. WEBINAR MOMENTS */}
      <section className="wb-section">
        <div className="wb-wrap">
          <SectionHead kicker="ONLINE" title="OUR WEBINAR MOMENTS" text="Highlights and memorable moments from our previous webinars." />
          {WEBINAR_PHOTOS.length
            ? <Gallery photos={WEBINAR_PHOTOS} onOpen={openPhoto} />
            : <Placeholder icon="image" title="Webinar moments are on the way" text="Photographs from our webinars will appear here." />}
        </div>
      </section>

      {/* 9. ONLINE vs OFFLINE */}
      <section className="wb-section wb-section--alt">
        <div className="wb-wrap">
          <SectionHead title="LEARN ONLINE AND OFFLINE" text="ZONEX offers both online and offline learning experiences." />
          <div className="wb-compare">
            {COMPARE.map((c, i) => (
              <React.Fragment key={c.tag}>
                {i === 1 && <div className="wb-link" aria-hidden="true"><i /><b>+</b></div>}
                <div className="wb-compare__col" data-reveal>
                  <article className="wb-side">
                    <span className="wb-badge">{c.tag}</span>
                    <h3>{c.title}</h3>
                    <ul>{c.items.map(([icon, t]) => <li key={t}><Icon d={ICONS[icon]} />{t}</li>)}</ul>
                  </article>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* 10. REGISTRATION */}
      <section className="wb-section wb-register">
        <Candles className="wb-candles--final" />
        <ChartLines />
        <div className="wb-wrap">
          <h2 className="wb-register__title" data-words><Words text="BE PART OF THE NEXT ZONEX EVENT." /></h2>
          <p className="wb-register__lead" data-reveal>
            <b>YOUR NEXT LEVEL STARTS WITH ONE SESSION.</b>
            Join our Friday live webinar and take another step towards becoming a more knowledgeable trader.
          </p>
          <div className="wb-options">
            <div data-reveal id="register-webinar">
              <article className="wb-option wb-option--webinar">
                <span className="wb-option__num">OPTION 1 &middot; ONLINE</span>
                <h3>LIVE WEBINAR</h3>
                <strong>EVERY FRIDAY | 8:30 PM IST</strong>
                <p>Google Meet. Hosted by ZONEX EDU HUB.</p>
                <WebinarForm />
                {WEBINAR_URL && <ActionButton variant="ghost" href={WEBINAR_URL} className="wb-btn--block">OPEN WEBINAR LINK</ActionButton>}
              </article>
            </div>
            <div data-reveal id="register-seminar">
              <article className="wb-option">
                <span className="wb-option__num">OPTION 2 &middot; IN PERSON</span>
                <h3>OFFLINE SEMINAR</h3>
                <strong>ONCE EVERY MONTH | PALARIVATTOM</strong>
                <p>ZONEX Office, Palarivattom, Kerala.</p>
                <SeminarForm />
              </article>
            </div>
          </div>
        </div>
      </section>
      {/* 11. Your existing footer stays in App.jsx, below this page */}

      {modal && <Modal {...modal} onChange={changeModal} onClose={closeModal} />}
    </div>
  );
}