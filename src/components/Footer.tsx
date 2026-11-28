import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/content';
import { playBlip } from '../utils/sound';
import './Footer.css';

const FOOTER_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Leadership', href: '#leadership-research' },
  { label: 'Contact', href: '#contact' },
];

/** Wayfinding: name, mini-nav, back to top. */
export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="footer__copy">
          © {year} {PROFILE.name}
        </span>

        <nav className="footer__nav" aria-label="Footer">
          {FOOTER_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="footer__link" onClick={() => playBlip(1100)}>
              {link.label}
            </a>
          ))}
        </nav>

        <a href="#hero" className="footer__link footer__top" onClick={() => playBlip(1100)}>
          Back to top
          <ArrowUp size={14} strokeWidth={1.5} aria-hidden />
        </a>
      </div>
    </footer>
  );
};
