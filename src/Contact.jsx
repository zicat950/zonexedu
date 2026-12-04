import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Contact.css";

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
   EDITABLE CONFIGURATION
   Fill these with your REAL details. Nothing is invented: any empty value
   keeps the related button in a safe "not configured" state.
   ========================================================================== */
const CONFIG = {
  phoneDisplay: "", // e.g. "+91 98765 43210"  (shown on the card)
  phoneTel: "", // digits with country code, e.g. "+919876543210"
  whatsappNumber: "", // digits only with country code, e.g. "919876543210"
  email: "", // e.g. "info@yourdomain.com"
  officeName: "ZONEX EDU HUB",
  officeLocation: "Palarivattom, Kerala, India",
  mapsLink: "", // your real Google Maps share link (used for Get Directions)
  mapsEmbed: "", // optional: "Embed a map" iframe src from Google Maps
  enquiryEndpoint: "", // your backend / enquiry API URL (POST, JSON)
  coursesRoute: "/courses",
  webinarRoute: "/webinar",
  whatsappGreeting:
    "Hello ZONEX team, I would like to know more about your trading education programs.",
  visitMessage:
    "Hello ZONEX team, I would like to plan a visit to the ZONEX EDU HUB office at Palarivattom.",
};

const OFFICE_QUERY = encodeURIComponent(`${CONFIG.officeName} ${CONFIG.officeLocation}`);
const MAP_SRC =
  CONFIG.mapsEmbed || `https://www.google.com/maps?q=${OFFICE_QUERY}&output=embed`;
const DIRECTIONS =
  CONFIG.mapsLink ||
  `https://www.google.com/maps/dir/?api=1&destination=${OFFICE_QUERY}`;

const waLink = (msg) =>
  CONFIG.whatsappNumber
    ? `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`
    : null;

const ENQUIRIES = [
  "Stock Market Courses",
  "Cryptocurrency Courses",
  "Forex Trading Courses",
  "Trading Strategies",
  "Mentor Support",
  "Live Webinars",
  "Offline Seminars",
  "Funded Account Opportunities",
  "General Enquiry",
];

const FAQS = [
  {
    q: "Where is ZONEX located?",
    a: `ZONEX is based at ${CONFIG.officeName}, ${CONFIG.officeLocation}. Use the "Get Directions" button on this page to open the location in Google Maps.`,
  },
  {
    q: "How can I enquire about trading courses?",
    a: "Fill in the enquiry form on this page and choose the course category you are interested in, or message our team directly on WhatsApp. You can also browse the Courses page first.",
  },
  {
    q: "Does ZONEX provide online and offline classes?",
    a: "ZONEX runs live online sessions as well as offline seminars. For the exact format available for a particular program, please send us an enquiry and our team will guide you.",
  },
  {
    q: "How can I join the weekly live webinars?",
    a: "ZONEX hosts a weekly live Trading Masterclass on Google Meet. Open the Webinar page to register and view the session details.",
  },
  {
    q: "Does ZONEX conduct monthly offline seminars?",
    a: "Yes, ZONEX conducts offline seminars. Select “Offline Seminars” in the enquiry form or message us on WhatsApp and our team will share the upcoming details.",
  },
  {
    q: "How can I contact a trading mentor?",
    a: "Choose “Mentor Support” in the enquiry form, or reach us through WhatsApp or phone. Our team will connect you with the right mentor.",
  },
  {
    q: "How can I visit the ZONEX office?",
    a: "Use the “Plan Your Visit” button to message our team and coordinate your visit to the Palarivattom office before you come.",
  },
];

/* ------------------------------ icons ------------------------------------ */
const I = {
  phone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
  ),
  wa: (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.2 1.6 6L0 24l6.3-1.7a12 12 0 0 0 5.700 1.500c6.600 0 11.900-5.300 11.900-11.900 0-3.200-1.200-6.200-3.400-8.400zM12 21.800c-1.800 0-3.500-.5-5-1.400l-.4-.2-3.700 1 1-3.600-.2-.4a9.900 9.900 0 0 1-1.500-5.300C2.200 6.400 6.600 2 12 2c2.600 0 5.100 1 7 2.900a9.800 9.800 0 0 1 2.900 7c0 5.400-4.400 9.900-9.900 9.900zm5.400-7.400c-.3-.1-1.800-.9-2-1-.3-.1-.5-.1-.7.100-.2.300-.8 1-.9 1.200-.2.200-.3.200-.6.100-.3-.1-1.200-.4-2.300-1.400-.9-.8-1.400-1.700-1.600-2-.2-.3 0-.5.100-.6l.4-.5c.1-.2.200-.3.300-.5.100-.2 0-.4 0-.5l-.9-2.100c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400-.3.300-1 1-1 2.500s1.100 2.900 1.200 3.100c.1.200 2.100 3.200 5.100 4.500.7.300 1.300.5 1.700.6.700.2 1.400.2 1.900.1.600-.1 1.800-.7 2-1.400.3-.7.300-1.300.2-1.400-.1-.1-.3-.2-.6-.3z" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m2 7 10 7 10-7" /></svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  ),
};

/* --------------------------- hero canvas --------------------------------- */
function HeroCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = true;
    let candles = [], parts = [], step = 34, offset = 0;

    const newCandle = (prev) => {
      const o = prev ? prev.c : 0.55;
      const c = Math.min(0.9, Math.max(0.2, o + (Math.random() - 0.48) * 0.14));
      const hi = Math.max(o, c) + Math.random() * 0.05;
      const lo = Math.min(o, c) - Math.random() * 0.05;
      return { o, c, h: hi, l: lo };
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = w < 600 ? 22 : 34;
      const n = Math.ceil(w / step) + 3;
      candles = [];
      for (let i = 0; i < n; i++) candles.push(newCandle(candles[i - 1]));
      const pc = w < 600 ? 28 : 60;
      parts = Array.from({ length: pc }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        v: Math.random() * 0.35 + 0.1,
        a: Math.random() * 0.6 + 0.2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const top = h * 0.18, span = h * 0.64, bw = step * 0.46;
      candles.forEach((k, i) => {
        const x = i * step - offset;
        const up = k.c >= k.o;
        const y = (v) => top + (1 - v) * span;
        const fade = Math.min(1, Math.max(0.15, x / (w * 0.35)));
        ctx.strokeStyle = `rgba(226,226,5,${0.42 * fade})`;
        ctx.fillStyle = `rgba(226,226,5,${0.3 * fade})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y(k.h));
        ctx.lineTo(x, y(k.l));
        ctx.stroke();
        const by = y(Math.max(k.o, k.c));
        const bh = Math.max(2, Math.abs(y(k.o) - y(k.c)));
        if (up) ctx.fillRect(x - bw / 2, by, bw, bh);
        else ctx.strokeRect(x - bw / 2, by, bw, bh);
      });
      parts.forEach((p) => {
        ctx.fillStyle = `rgba(226,226,5,${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const tick = () => {
      if (visible) {
        offset += 0.35;
        if (offset >= step) {
          offset -= step;
          candles.shift();
          candles.push(newCandle(candles[candles.length - 1]));
        }
        parts.forEach((p) => {
          p.y -= p.v;
          if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
        });
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    setup();
    draw();
    if (!reduce) raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    let t;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { setup(); draw(); }, 150); };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className="zc-canvas" aria-hidden="true" />;
}

/* ---------------------- reusable action button --------------------------- */
function Action({ href, onFallback, external, className = "", children }) {
  if (href) {
    return (
      <a
        className={`zc-btn ${className}`}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span>{children}</span>
        {I.arrow}
      </a>
    );
  }
  return (
    <button type="button" className={`zc-btn zc-btn--off ${className}`} onClick={onFallback}>
      <span>{children}</span>
      {I.arrow}
    </button>
  );
}

/* ------------------------------ page ------------------------------------- */
const EMPTY = { name: "", phone: "", email: "", enquiry: "", message: "" };

export default function Contact() {
  const root = useRef(null);
  const formRef = useRef(null);
  const sending = useRef(false);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [open, setOpen] = useState(0);

  const scrollToForm = useCallback((enquiry, message) => {
    if (enquiry) setValues((v) => ({ ...v, enquiry }));
    if (message) setValues((v) => ({ ...v, message: v.message || message }));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  /* ---------------------------- animations ------------------------------- */
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".zc-eyebrow", { y: 20, opacity: 0, duration: 0.8 })
        .from(".zc-line > span", { yPercent: 115, duration: 1.1, stagger: 0.15 }, "-=0.4")
        .from(".zc-hero-desc, .zc-hero-hl", { y: 30, opacity: 0, duration: 0.9, stagger: 0.12 }, "-=0.6")
        .from(".zc-hero-cta > *", { y: 24, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=0.6");

      gsap.to(".zc-hero-inner", {
        yPercent: 8, ease: "none",
        scrollTrigger: { trigger: ".zc-hero", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.from(".zc-card", {
        y: 70, opacity: 0, duration: 0.9, stagger: 0.14, ease: "power3.out",
        scrollTrigger: { trigger: ".zc-cards", start: "top 85%" },
      });

      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

      gsap.from(".zc-marker", {
        scale: 0, transformOrigin: "50% 100%", duration: 0.9, ease: "back.out(2)",
        scrollTrigger: { trigger: ".zc-map-frame", start: "top 75%" },
      });

      gsap.from(".zc-faq-item", {
        y: 30, opacity: 0, duration: 0.6, stagger: 0.08,
        scrollTrigger: { trigger: ".zc-faq-list", start: "top 85%" },
      });

      gsap.from(".zc-final-title span", {
        yPercent: 110, duration: 1.1, stagger: 0.12, ease: "power4.out",
        scrollTrigger: { trigger: ".zc-final", start: "top 70%" },
      });
      gsap.from(".zc-final-sub, .zc-final-cta > *", {
        y: 30, opacity: 0, duration: 0.8, stagger: 0.1,
        scrollTrigger: { trigger: ".zc-final", start: "top 55%" },
      });
      gsap.to(".zc-final-bg", {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: ".zc-final", start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.fromTo(
        ".zc-chart-line",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", stagger: 0.3,
          scrollTrigger: { trigger: ".zc-final", start: "top 65%" },
        }
      );
    }, root);
    return () => ctx.revert();
  }, []);

  /* ------------------------- 3D tilt for cards --------------------------- */
  const tilt = (e) => {
    if (window.matchMedia("(hover: none)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const untilt = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  /* ------------------------------ form ----------------------------------- */
  const validate = (v) => {
    const e = {};
    if (v.name.trim().length < 2) e.name = "Please enter your full name.";
    const digits = v.phone.replace(/\D/g, "");
    if (!v.phone.trim()) e.phone = "Phone number is required.";
    else if (!/^\+?[0-9\s\-()]+$/.test(v.phone) || digits.length < 7 || digits.length > 15)
      e.phone = "Enter a valid phone number (7–15 digits).";
    if (!v.email.trim()) e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = "Enter a valid email address.";
    if (!v.enquiry) e.enquiry = "Please select your enquiry.";
    if (v.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
    return e;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending.current) return; // block duplicate submissions
    const er = validate(values);
    setErrors(er);
    if (Object.keys(er).length) {
      formRef.current?.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    if (!CONFIG.enquiryEndpoint) {
      setStatus("error");
      setErrorMsg(
        "The enquiry service is not connected yet, so your message was not sent. Please contact us on WhatsApp or by phone."
      );
      return;
    }
    sending.current = true;
    setStatus("loading");
    try {
      const res = await fetch(CONFIG.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, source: "contact-page" }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setStatus("success");
      setValues(EMPTY);
    } catch (err) {
      setStatus("error");
      setErrorMsg("Something went wrong while sending your enquiry. Please try again or message us on WhatsApp.");
    } finally {
      sending.current = false;
    }
  };

  const field = (name, label, props = {}) => (
    <div className={`zc-field ${errors[name] ? "has-err" : ""} ${values[name] ? "filled" : ""}`}>
      {props.as === "select" ? (
        <select id={`zc-${name}`} name={name} value={values[name]} onChange={onChange}
          aria-invalid={!!errors[name]} disabled={status === "loading"}>
          <option value="" disabled hidden />
          {ENQUIRIES.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : props.as === "textarea" ? (
        <textarea id={`zc-${name}`} name={name} rows={5} value={values[name]} onChange={onChange}
          aria-invalid={!!errors[name]} disabled={status === "loading"} placeholder=" " />
      ) : (
        <input id={`zc-${name}`} name={name} value={values[name]} onChange={onChange}
          aria-invalid={!!errors[name]} disabled={status === "loading"} placeholder=" " {...props} />
      )}
      <label htmlFor={`zc-${name}`}>{label}</label>
      <i className="zc-field-bar" />
      {errors[name] && <small role="alert">{errors[name]}</small>}
    </div>
  );

  const waGeneral = waLink(CONFIG.whatsappGreeting);
  const waVisit = waLink(CONFIG.visitMessage);
  const telHref = CONFIG.phoneTel ? `tel:${CONFIG.phoneTel}` : null;
  const mailHref = CONFIG.email ? `mailto:${CONFIG.email}` : null;

  const cards = [
    { icon: I.phone, n: "01", t: "CALL US", d: CONFIG.phoneDisplay || "Number will appear here", b: "CALL NOW", href: telHref, ext: false },
    { icon: I.wa, n: "02", t: "WHATSAPP", d: "Talk to our team directly on WhatsApp.", b: "CHAT ON WHATSAPP", href: waGeneral, ext: true },
    { icon: I.mail, n: "03", t: "EMAIL US", d: CONFIG.email || "Email will appear here", b: "SEND EMAIL", href: mailHref, ext: false },
    { icon: I.pin, n: "04", t: "VISIT OUR OFFICE", d: `${CONFIG.officeName}, ${CONFIG.officeLocation}`, b: "GET DIRECTIONS", href: DIRECTIONS, ext: true },
  ];

  return (
    <main className="zc" ref={root}>
      {/* 1. HERO */}
      <section className="zc-hero">
        <div className="zc-grid-bg" aria-hidden="true" />
        <HeroCanvas />
        <div className="zc-glow zc-glow--a" aria-hidden="true" />
        <div className="zc-glow zc-glow--b" aria-hidden="true" />
        <div className="zc-hero-inner">
          <p className="zc-eyebrow"><i /> LET'S CONNECT WITH ZONEX</p>
          <h1 className="zc-hero-title">
            <span className="zc-line"><span>HAVE <em>QUESTIONS?</em></span></span>
            <span className="zc-line"><span>LET'S TALK <em>TRADING.</em></span></span>
          </h1>
          <p className="zc-hero-desc">
            Whether you want to explore our trading courses, learn about our strategies, join our
            webinars, or visit our office, our team is here to help you.
          </p>
          <p className="zc-hero-hl">WE'RE JUST ONE MESSAGE AWAY.</p>
          <div className="zc-hero-cta">
            <Action href={waGeneral} external onFallback={() => scrollToForm()}>CHAT WITH ZONEX</Action>
            <button type="button" className="zc-btn zc-btn--ghost" onClick={() => scrollToForm()}>
              <span>SEND AN ENQUIRY</span>{I.arrow}
            </button>
          </div>
        </div>
        <div className="zc-scroll" aria-hidden="true"><i /></div>
      </section>

      {/* 2. CONTACT CARDS */}
      <section className="zc-section">
        <div className="zc-wrap">
          <div className="zc-cards">
            {cards.map((c) => (
              <article key={c.n} className="zc-card" onMouseMove={tilt} onMouseLeave={untilt}>
                <span className="zc-card-n">{c.n}</span>
                <div className="zc-icon">{c.icon}</div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
                <Action href={c.href} external={c.ext} onFallback={() => scrollToForm()}>{c.b}</Action>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 + 4. FORM + WHATSAPP */}
      <section className="zc-section zc-section--alt">
        <div className="zc-wrap zc-split">
          <div className="zc-form-card" ref={formRef} data-reveal>
            {status === "success" ? (
              <div className="zc-success" role="status">
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" />
                  <path d="m24 41 11 11 21-24" />
                </svg>
                <h3>ENQUIRY RECEIVED.</h3>
                <p>Thank you for reaching out to ZONEX. Our team will get back to you soon.</p>
                <button type="button" className="zc-btn zc-btn--ghost" onClick={() => setStatus("idle")}>
                  <span>SEND ANOTHER ENQUIRY</span>{I.arrow}
                </button>
              </div>
            ) : (
              <>
                <h2 className="zc-h2">HOW CAN WE <em>HELP YOU?</em></h2>
                <p className="zc-lead">Tell us what you're looking for. Our team will get back to you.</p>
                <form onSubmit={onSubmit} noValidate>
                  <div className="zc-row">
                    {field("name", "Full Name", { type: "text", autoComplete: "name" })}
                    {field("phone", "Phone Number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
                  </div>
                  {field("email", "Email Address", { type: "email", autoComplete: "email", inputMode: "email" })}
                  {field("enquiry", "Select Your Enquiry", { as: "select" })}
                  {field("message", "Your Message", { as: "textarea" })}
                  {status === "error" && <div className="zc-alert" role="alert">{errorMsg}</div>}
                  <button type="submit" className={`zc-submit ${status === "loading" ? "is-loading" : ""}`}
                    disabled={status === "loading"}>
                    <span className="zc-submit-txt">{status === "loading" ? "SENDING..." : "SEND YOUR ENQUIRY"}</span>
                    <span className="zc-spinner" aria-hidden="true" />
                  </button>
                </form>
              </>
            )}
          </div>

          <aside className="zc-wa" data-reveal>
            <div className="zc-wa-icon">{I.wa}</div>
            <h2 className="zc-h2">NEED QUICK <em>ASSISTANCE?</em></h2>
            <p className="zc-lead">
              Connect directly with the ZONEX team through WhatsApp for enquiries about our courses,
              webinars, seminars, and learning programs.
            </p>
            <Action href={waGeneral} external onFallback={() => scrollToForm()}>CHAT WITH ZONEX</Action>
            {!waGeneral && <small className="zc-note">Add your WhatsApp number in CONFIG to enable this.</small>}
          </aside>
        </div>
      </section>

      {/* 6. MAP */}
      <section className="zc-section">
        <div className="zc-wrap">
          <div className="zc-head" data-reveal>
            <p className="zc-eyebrow"><i /> {CONFIG.officeName}</p>
            <h2 className="zc-h2 zc-h2--xl">COME <em>VISIT US.</em></h2>
            <p className="zc-lead">
              Visit our office to connect with the ZONEX team and learn more about our trading
              education programs.
            </p>
          </div>
          <div className="zc-map-grid">
            <div className="zc-map-frame" data-reveal>
              <iframe title="ZONEX EDU HUB location" src={MAP_SRC} loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              <div className="zc-marker" aria-hidden="true">
                <span className="zc-pulse" /><span className="zc-pulse zc-pulse--2" />
                {I.pin}
              </div>
            </div>
            <div className="zc-office" data-reveal>
              <div className="zc-icon">{I.pin}</div>
              <h3>{CONFIG.officeName}</h3>
              <p>{CONFIG.officeLocation}</p>
              <Action href={DIRECTIONS} external>GET DIRECTIONS</Action>
            </div>
          </div>
        </div>
      </section>

      {/* 7. VISIT */}
      <section className="zc-section zc-section--alt">
        <div className="zc-wrap">
          <div className="zc-visit" data-reveal>
            <div>
              <h2 className="zc-h2 zc-h2--xl">LET'S MEET <em>IN PERSON.</em></h2>
              <p className="zc-lead">
                Planning to visit ZONEX? Contact our team to coordinate your office visit at Palarivattom.
              </p>
            </div>
            <Action
              href={waVisit}
              external
              onFallback={() => scrollToForm("General Enquiry", "I would like to plan a visit to the ZONEX office at Palarivattom.")}
            >
              PLAN YOUR VISIT
            </Action>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="zc-section">
        <div className="zc-wrap zc-wrap--narrow">
          <h2 className="zc-h2 zc-h2--xl zc-center" data-reveal>FREQUENTLY <em>ASKED QUESTIONS</em></h2>
          <div className="zc-faq-list">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className={`zc-faq-item ${isOpen ? "is-open" : ""}`}>
                  <button type="button" id={`zc-q${i}`} aria-expanded={isOpen}
                    aria-controls={`zc-a${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span className="zc-faq-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="zc-faq-q">{f.q}</span>
                    <span className="zc-pm" aria-hidden="true"><i /><i /></span>
                  </button>
                  <div className="zc-faq-a" id={`zc-a${i}`} role="region" aria-labelledby={`zc-q${i}`}>
                    <div><p>{f.a}</p>
                      {i === 3 && <Link to={CONFIG.webinarRoute} className="zc-inline">View webinar page →</Link>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="zc-final">
        <div className="zc-final-bg" aria-hidden="true">
          <div className="zc-grid-bg" />
          <svg viewBox="0 0 1200 400" preserveAspectRatio="none">
            <path className="zc-chart-line" pathLength="1" d="M0 320 L120 280 L220 300 L340 200 L440 230 L560 130 L680 170 L800 80 L920 120 L1040 40 L1200 60" />
            <path className="zc-chart-line zc-chart-line--2" pathLength="1" d="M0 360 L160 330 L300 345 L460 270 L600 290 L760 210 L900 240 L1050 160 L1200 180" />
          </svg>
        </div>
        <div className="zc-final-inner">
          <h2 className="zc-final-title">
            <span className="zc-mask"><span>YOUR NEXT STEP</span></span>
            <span className="zc-mask"><span>STARTS WITH A</span></span>
            <span className="zc-mask"><span><em>CONVERSATION.</em></span></span>
          </h2>
          <p className="zc-final-sub">
            Connect with ZONEX and discover the right learning experience for your trading journey.
          </p>
          <div className="zc-final-cta">
            <button type="button" className="zc-btn" onClick={() => scrollToForm()}>
              <span>CONTACT OUR TEAM</span>{I.arrow}
            </button>
            <Link to={CONFIG.coursesRoute} className="zc-btn zc-btn--ghost">
              <span>EXPLORE OUR COURSES</span>{I.arrow}
            </Link>
          </div>
        </div>
      </section>

      {/* floating WhatsApp */}
      {waGeneral && (
        <a className="zc-float" href={waGeneral} target="_blank" rel="noopener noreferrer" aria-label="Chat with ZONEX on WhatsApp">
          <span className="zc-float-ring" />
          {I.wa}
        </a>
      )}
    </main>
  );
}