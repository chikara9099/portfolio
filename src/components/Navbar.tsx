import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/content';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useRespectfulMotion } from '../motion';
import resumePdf from '../assets/Shahriar_Alam_Patwary_Resume.pdf';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Leadership', href: '#leadership-research' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { reduced, fade, spring } = useRespectfulMotion();

  useEffect(() => {
    let ticking = false;
    let rafId = 0;

    // At most one update per frame
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 8);

      const sections = NAV_LINKS.map((l) => l.href.slice(1));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveSection(sections[i]);
          return;
        }
      }
      setActiveSection('');
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Close the sheet on Escape and on scroll
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onScroll = () => setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [menuOpen]);

  return (
    <nav className={`navbar ${scrolled || menuOpen ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <a href="#hero" className="navbar__logo" aria-label={`${PROFILE.name}, back to top`}>
          <span className="navbar__logo-full">{PROFILE.name}</span>
          <span className="navbar__logo-short">Shahriar Alam</span>
        </a>

        <div className="navbar__right">
          <div className="navbar__links">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`navbar__link ${activeSection === link.href.slice(1) ? 'navbar__link--active' : ''}`}
                aria-current={activeSection === link.href.slice(1) ? 'location' : undefined}
              >
                {link.label}
              </a>
            ))}
          </div>

          <ThemeSwitcher />

          <a
            href={resumePdf}
            download="Shahriar_Alam_Patwary_Resume.pdf"
            className="btn btn--secondary btn--sm navbar__resume-btn"
            target="_blank"
            rel="noreferrer"
          >
            <Download size={14} strokeWidth={1.75} />
            <span>Resume</span>
          </a>

          <button
            className="navbar__menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="navbar-menu-sheet"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="navbar-menu-sheet"
              className="navbar__sheet"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
              transition={reduced ? fade : spring}
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`navbar__sheet-link ${activeSection === link.href.slice(1) ? 'navbar__sheet-link--active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={resumePdf}
                download="Shahriar_Alam_Patwary_Resume.pdf"
                className="navbar__sheet-link navbar__sheet-link--resume"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <Download size={16} strokeWidth={1.5} />
                <span>Download resume</span>
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};
