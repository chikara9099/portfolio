import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PROFILE, AVAILABILITY } from '../data/content';
import resumePdf from '../assets/Shahriar_Alam_Patwary_Resume.pdf';
import { Socials } from './Socials';
import { Stage } from './Stage';

export const Hero = () => (
  <section id="hero" className="row hero-row">
    <div className="cell cell--grid intro">
      <span className="tag">{AVAILABILITY}</span>
      <h1 className="h-display">{PROFILE.name}</h1>
      <p className="copy">{PROFILE.statement}</p>
      <div className="btns">
        <a className="btn btn--lime" href="#projects">
          View projects <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden />
        </a>
        <a className="btn" href={resumePdf} download="Shahriar_Alam_Patwary_Resume.pdf">
          Download resume <ArrowDown size={12} strokeWidth={2.5} aria-hidden />
        </a>
      </div>
      <div>
        <p className="label">Find me on</p>
        <div className="socials">
          <Socials iconSize={15} />
        </div>
      </div>
    </div>
    <Stage />
  </section>
);
