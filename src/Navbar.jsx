import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

/* ====================================================================
   ZONEX navbar - "floating glass" concept

   ---- ROUTES: these MUST match the <Route path="..."> in App.jsx ----
   ==================================================================== */
const ROUTES = {
  mentors: '/mentors',
  webinar: '/webinar',
  review: '/student-reviews',
};

/* `to` starting with "#"  -> scrolls to the section with that id on the home page
   `to` starting with "/"  -> normal React Router page */
const LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT', to: '#about' },
  { label: 'WHY US', to: '#why-us' },
  { label: 'COURSES', to: '#courses' },
  { label: 'MENTORS', to: ROUTES.mentors },
  { label: 'WEBINAR', to: ROUTES.webinar, live: true },
  { label: 'STUDENT REVIEW', to: ROUTES.review },
  { label: 'CONTACT', to: '#contact' },
];
const CTA = { label: 'JOIN NOW', to: '#contact' };

/* ---- Logo: picks your logo from src/assets automatically ---- */
const logoModules = import.meta.glob(
  [
    '/src/assets/*logo*',
    '/src/assets/*Logo*',
    '/src/assets/*LOGO*',
    '/src/assets/*zonex*',
    '/src/assets/*Zonex*',
    '/src/assets/*ZONEX*',
  ],
  { eager: true, import: 'default' }
);
const logoKeys = Object.keys(logoModules).filter((k) => /\.(png|jpe?g|svg|webp|avif)$/i.test(k));
const logoKey = logoKeys.find((k) => /logo/i.test(k)) || logoKeys[0];
const logoSrc = logoKey ? logoModules[logoKey] : null;

/* Auto-trim empty space around the logo artwork. Falls back to the original on any error. */
const trimLogo = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return resolve(src);
        const sc = Math.min(1, 900 / Math.max(w, h));
        const cw = Math.round(w * sc);
        const ch = Math.round(h * sc);
        const c = document.createElement('canvas');
        c.width = cw;
        c.height = ch;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, cw, ch);
        const d = ctx.getImageData(0, 0, cw, ch).data;
        let hasAlpha = false;
        for (let i = 3; i < d.length; i += 4) {
          if (d[i] < 250) { hasAlpha = true; break; }
        }
        let x0 = cw; let y0 = ch; let x1 = -1; let y1 = -1;
        for (let y = 0; y < ch; y += 1) {
          for (let x = 0; x < cw; x += 1) {
            const i = (y * cw + x) * 4;
            const on = hasAlpha ? d[i + 3] > 24 : d[i] + d[i + 1] + d[i + 2] > 90;
            if (on) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < 0) return resolve(src);
        const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
        x0 = Math.max(0, x0 - pad);
        y0 = Math.max(0, y0 - pad);
        x1 = Math.min(cw - 1, x1 + pad);
        y1 = Math.min(ch - 1, y1 + pad);
        const bw = x1 - x0 + 1;
        const bh = y1 - y0 + 1;
        if (bw * bh > cw * ch * 0.9) return resolve(src);
        const out = document.createElement('canvas');
        out.width = bw;
        out.height = bh;
        out.getContext('2d').drawImage(c, x0, y0, bw, bh, 0, 0, bw, bh);
        return resolve(out.toDataURL('image/png'));
      } catch (err) {
        return resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

const keyOf = (item) => item.to;
const idOf = (item) => item.to.slice(1);
const isHashLink = (item) => item.to.startsWith('#');
const isRouteLink = (item) => item.to.startsWith('/') && item.to !== '/';

/* "/Webinar/" -> "/webinar"  (so trailing slash / capital letters never break the highlight) */
const normPath = (p) => {
  const s = (p || '/').toLowerCase().replace(/\/+$/, '');
  return s || '/';
};

const Arrow = () => (
  <svg className="zn-cta-arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Navbar = () => {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const path = normPath(pathname);
  const onHome = path === '/';

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [ind, setInd] = useState({ x: 0, w: 0, show: false });

  const [logo, setLogo] = useState(logoSrc);

  useEffect(() => {
    if (!logoSrc) return undefined;
    let dead = false;
    trimLogo(logoSrc).then((r) => { if (!dead) setLogo(r); });
    return () => { dead = true; };
  }, []);

  const listRef = useRef(null);
  const itemRefs = useRef({});

  /* ---------- active item ---------- */
  const isActive = useCallback(
    (item) => {
      if (item.to === '/') return onHome && !activeId;
      if (isRouteLink(item)) {
        const target = normPath(item.to);
        return path === target || path.startsWith(`${target}/`);
      }
      return onHome && activeId === idOf(item);
    },
    [path, onHome, activeId]
  );
  const activeItem = LINKS.find(isActive);
  const activeKey = activeItem ? keyOf(activeItem) : null;

  /* ---------- scroll: glass state + section spy ---------- */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      if (!onHome) {
        setActiveId('');
        return;
      }
      const line = window.innerHeight * 0.35;
      let found = '';
      LINKS.forEach((item) => {
        if (!isHashLink(item)) return;
        const el = document.getElementById(idOf(item));
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) found = idOf(item);
      });
      setActiveId(found);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    const t = setTimeout(update, 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [onHome]);

  /* ---------- gliding indicator ---------- */
  const measure = useCallback(() => {
    const el = activeKey && itemRefs.current[activeKey];
    const list = listRef.current;
    if (!el || !list || !list.offsetWidth) {
      setInd((p) => (p.show ? { ...p, show: false } : p));
      return;
    }
    setInd({ x: el.offsetLeft, w: el.offsetWidth, show: true });
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  /* ---------- scroll to a section ---------- */
  const scrollToId = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const y = el.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    return true;
  }, []);

  /* ---------- on every route / hash change ----------
     - another page (webinar, student review...) -> always start at the top
     - home + #hash -> keep retrying until the section has mounted, then scroll to it */
  useEffect(() => {
    if (!onHome) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }
    let tries = 0;
    let timer;
    const attempt = () => {
      if (scrollToId(hash.slice(1)) || tries >= 15) return;
      tries += 1;
      timer = setTimeout(attempt, 100);
    };
    timer = setTimeout(attempt, 80);
    return () => clearTimeout(timer);
  }, [path, hash, onHome, scrollToId]);

  /* ---------- link click ---------- */
  const handleNav = (e, item) => {
    setOpen(false);
    if (item.to === '/') {
      if (onHome) {
        e.preventDefault();
        if (hash) navigate({ pathname: '/', hash: '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (isHashLink(item)) {
      e.preventDefault();
      if (onHome) {
        scrollToId(idOf(item));
        if (hash !== item.to) navigate({ pathname: '/', hash: item.to }, { replace: true });
      } else {
        navigate({ pathname: '/', hash: item.to });
      }
    }
    // real routes (/webinar, /student-reviews): <Link> handles it
  };

  const hrefOf = (item) => (isHashLink(item) ? `/${item.to}` : item.to);

  /* ---------- mobile menu ---------- */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 1200 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className={`zn-wrap${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="zn-bar">
        <Link to="/" className="zn-logo" onClick={(e) => handleNav(e, LINKS[0])} aria-label="ZONEX home">
          {logo ? (
            <img src={logo} alt="ZONEX Edu Hub" className="zn-logo-img" decoding="async" />
          ) : (
            <span className="zn-logo-missing">ZONEX</span>
          )}
        </Link>

        <nav className="zn-nav" aria-label="Main navigation">
          <ul className="zn-list" ref={listRef}>
            <li
              className={`zn-indicator${ind.show ? ' is-on' : ''}`}
              style={{ '--x': `${ind.x}px`, '--w': `${ind.w}px` }}
              aria-hidden="true"
            />
            {LINKS.map((item, i) => (
              <li key={keyOf(item)} style={{ '--n': i }} ref={(el) => { itemRefs.current[keyOf(item)] = el; }}>
                <Link
                  to={hrefOf(item)}
                  className={`zn-link${isActive(item) ? ' is-active' : ''}`}
                  aria-current={isActive(item) ? 'page' : undefined}
                  onClick={(e) => handleNav(e, item)}
                >
                  {item.live && <i className="zn-live" aria-hidden="true" />}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="zn-right">
          <Link to={hrefOf(CTA)} className="zn-cta" onClick={(e) => handleNav(e, CTA)}>
            <span>{CTA.label}</span>
            <Arrow />
          </Link>

          <button
            type="button"
            className="zn-burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="zn-panel"
            onClick={() => setOpen((v) => !v)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <div
        className="zn-panel"
        id="zn-panel"
        aria-hidden={!open}
        onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
      >
        <div className="zn-panel-glow" aria-hidden="true"></div>
        <nav
          className="zn-panel-inner"
          aria-label="Mobile navigation"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <ul className="zn-panel-list">
            {LINKS.map((item, i) => (
              <li key={keyOf(item)} style={{ '--i': i }}>
                <Link
                  to={hrefOf(item)}
                  className={`zn-plink${isActive(item) ? ' is-active' : ''}`}
                  aria-current={isActive(item) ? 'page' : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => handleNav(e, item)}
                >
                  <em>{String(i + 1).padStart(2, '0')}</em>
                  <span>{item.label}</span>
                  {item.live && <i className="zn-live" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to={hrefOf(CTA)}
            className="zn-cta zn-cta--panel"
            style={{ '--i': LINKS.length }}
            tabIndex={open ? 0 : -1}
            onClick={(e) => handleNav(e, CTA)}
          >
            <span>{CTA.label}</span>
            <Arrow />
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;