import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/content';
import { Socials } from './Socials';

export const Footer = () => (
  <footer className="row foot">
    <a className="foot__logo" href="#hero">
      &lt;/&gt; Shahriar Alam
    </a>
    <p className="foot__copy">
      © {new Date().getFullYear()} {PROFILE.name}
    </p>
    <div className="foot__social">
      <Socials iconSize={13} />
      <a className="btn-square btn-square--pink" href="#hero" aria-label="Back to top">
        <ArrowUp size={13} strokeWidth={2.5} aria-hidden />
      </a>
    </div>
  </footer>
);
