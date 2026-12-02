import { ArrowRight } from 'lucide-react';
import { LEADERSHIP, RESEARCH_INTERESTS } from '../data/content';

export const LeadershipResearch = () => (
  <section id="leadership-research" className="row xp">
    <div className="cell cell--pink side-label">
      <h2 className="h-section">Leadership</h2>
      <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
    </div>
    <div className="cell">
      <div className="timeline">
        <div className="job">
          <h3 className="h-card">
            {LEADERSHIP.role} <span style={{ color: 'var(--purple)' }}>•</span> {LEADERSHIP.organization}
          </h3>
          <p className="copy">{LEADERSHIP.description}</p>
        </div>
      </div>
    </div>
    <div className="cell cell--paper stack">
      <h3 className="h-section">Research interests</h3>
      <ul className="chips">
        {RESEARCH_INTERESTS.map((r) => (
          <li key={r} className="chip">
            {r}
          </li>
        ))}
      </ul>
    </div>
  </section>
);
