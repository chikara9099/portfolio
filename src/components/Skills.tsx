import { ArrowRight } from 'lucide-react';
import { SKILLS } from '../data/content';

export const Skills = () => (
  <section id="skills" className="row skills">
    <div className="cell cell--purple side-label">
      <h2 className="h-section">Skills</h2>
      <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
    </div>
    <div className="skills__groups">
      {SKILLS.map((group) => (
        <div key={group.label} className="cell cell--paper skills__group">
          <h3 className="label">{group.label}</h3>
          <ul className="chips">
            {group.skills.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);
