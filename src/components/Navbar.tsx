import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#about' },
  { label: 'Education', href: '#education' },
  { label: 'Leadership', href: '#leadership-research' },
];

/** Bar row: lime logo cell, caps links, purple contact cell. Links fold into a sheet row under 900px. */
export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // Highlight the section in view (one observer, no scroll handler)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    NAV_LINKS.forEach((l) => {
      const el = document.getElementById(l.href.slice(1));
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="row bar">
        <a className="bar__logo" href="#hero" aria-label="Shahriar Alam Patwary, back to top">
          &lt;/&gt; Shahriar Alam
        </a>
        <nav className="bar__nav" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} aria-current={active === l.href.slice(1) ? 'location' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="bar__cta" href="#contact">
          Contact me <ArrowRight size={12} strokeWidth={2.5} aria-hidden />
        </a>
        <button
          type="button"
          className="bar__menu"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="bar-sheet"
        >
          {open ? <X size={14} strokeWidth={2.5} aria-hidden /> : <Menu size={14} strokeWidth={2.5} aria-hidden />}
          Menu
        </button>
      </header>
      <nav id="bar-sheet" className="row bar__sheet" data-open={open} aria-label="Primary (mobile)">
        {[...NAV_LINKS, { label: 'Contact', href: '#contact' }].map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </nav>
    </>
  );
};
