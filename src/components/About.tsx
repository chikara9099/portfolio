import { ArrowRight } from 'lucide-react';
import { PROFILE, EDUCATION } from '../data/content';

export const About = () => (
  <section id="about" className="row split">
    <div className="cell cell--pink side-label">
      <h2 className="h-section">About</h2>
      <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
    </div>
    <div className="cell stack">
      <p className="copy" style={{ maxWidth: '68ch' }}>
        {PROFILE.bio}
      </p>
      <dl className="facts">
        <div className="fact">
          <dt className="label">Based in</dt>
          <dd>{EDUCATION.location}</dd>
        </div>
        <div className="fact">
          <dt className="label">Studying</dt>
          <dd>CSE at BUET, class of 2028</dd>
        </div>
      </dl>
    </div>
  </section>
);
