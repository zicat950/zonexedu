import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';

import Navbar from './Navbar';
import Hero from './Hero';
import About from './About';
import WhyUs from './WhyUs';
import Courses from './Courses';
import Mentors from './Mentors';
import Profit from './Profit';
import Contact from './Contact';
import Webinar from './Webinar';
import Review from './Review';

/* Forces the whole website to cover the full browser width.
   (Overrides leftover starter styles like #root{max-width:1280px} or body{display:flex}.) */
const FULL_WIDTH_CSS = `
  html, body {
    width: 100% !important;
    max-width: none !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
    place-items: initial !important;
    overflow-x: hidden;
  }
  #root {
    width: 100% !important;
    max-width: none !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
    text-align: initial !important;
  }
  .zx-app {
    width: 100%;
    max-width: none;
    margin: 0;
    padding: 0;
    display: block;
  }
  .zx-app > * {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  /* keeps a section's top from hiding under the floating navbar when scrolled to */
  .zx-app section[id] { scroll-margin-top: 80px; }
`;

/* ---- the separate P&L landing page lives at this path ---- */
const PROFIT_PATH = '/profit';

/* Navbar links (routes) -> the section they scroll to on the home page.
   Paths must match ROUTES in Navbar.jsx. */
const PATH_TO_SECTION = {
  '/mentors': 'mentors',
  '/webinar': 'webinar',
  '/student-reviews': 'student-reviews',
};

/* Full-width wrapper that carries the id the navbar scrolls to. */
const Section = ({ id, children }) => (
  <section id={id} style={{ display: 'block', width: '100%', maxWidth: '100%', minWidth: 0 }}>
    {children}
  </section>
);

/* Home page = one continuous scroll:
   Hero -> About -> Why Us -> Courses -> Mentors -> Webinar -> Reviews -> Contact.
   The Profit section is NOT here: it is a separate landing page that opens
   from the "View Live P&L" button. */
const Home = () => (
  <>
    <Hero />
    <Section id="about"><About /></Section>
    <Section id="why-us"><WhyUs /></Section>
    <Section id="courses"><Courses /></Section>
    <Section id="mentors"><Mentors /></Section>
    <Section id="webinar"><Webinar /></Section>
    <Section id="student-reviews"><Review /></Section>
    <Section id="contact"><Contact /></Section>
  </>
);

/* Separate P&L landing page (space on top so the floating navbar does not cover it) */
const ProfitPage = () => (
  <div style={{ minHeight: '100vh', paddingTop: 96, background: '#050505' }}>
    <Profit />
  </div>
);

/* Scrolling behaviour on every route change:
   - /mentors, /webinar, /student-reviews -> show the home page and scroll to that section
   - a #hash link                          -> left to the Navbar's own handler
   - anything else                         -> start at the top */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;

    const sectionId = PATH_TO_SECTION[pathname];
    if (!sectionId) {
      window.scrollTo(0, 0);
      return;
    }

    // wait until the sections have rendered, then scroll (retries for slow renders)
    let tries = 0;
    let timer;
    const go = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (tries++ < 20) {
        timer = setTimeout(go, 50);
      }
    };
    timer = setTimeout(go, 30);
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  return null;
};

/* Makes the Hero "View Live P&L" button open the /profit landing page,
   so Hero.jsx does not need to be edited. */
const LivePnlButton = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target.closest && e.target.closest('button, a');
      if (!el) return;
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (/view\s*live\s*p\s*&\s*l/i.test(text)) {
        e.preventDefault();
        e.stopPropagation();
        navigate(PROFIT_PATH);
      }
    };
    document.addEventListener('click', onClick, true); // capture: runs before the old scroll handler
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate]);
  return null;
};

export default function App() {
  return (
    <BrowserRouter>
      <style>{FULL_WIDTH_CSS}</style>
      <ScrollToTop />
      <LivePnlButton />
      <Navbar />
      <div className="zx-app">
        <Routes>
          <Route path="/" element={<Home />} />

          {/* navbar links: same single-scroll page, jumps to the section */}
          <Route path="/mentors" element={<Home />} />
          <Route path="/webinar" element={<Home />} />
          <Route path="/student-reviews" element={<Home />} />

          {/* P&L landing page (opens from Hero "View Live P&L") */}
          <Route path={PROFIT_PATH} element={<ProfitPage />} />

          {/* old / alternate spellings still open the right page */}
          <Route path="/student-review" element={<Navigate to="/student-reviews" replace />} />
          <Route path="/reviews" element={<Navigate to="/student-reviews" replace />} />

          {/* unknown url -> home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}