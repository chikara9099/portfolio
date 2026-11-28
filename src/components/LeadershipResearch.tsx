import { LEADERSHIP, RESEARCH_INTERESTS } from '../data/content';
import { SpecSection } from './SpecSection';
import './LeadershipResearch.css';

export const LeadershipResearch = () => (
  <SpecSection id="leadership-research" title="Leadership and research">
    <div className="spec__block">
      <h3 className="spec__subhead">{LEADERSHIP.organization}</h3>
      <p className="lead__role">{LEADERSHIP.role}</p>
      <p className="lead__desc">{LEADERSHIP.description}</p>
    </div>

    <div className="spec__block">
      <h3 className="spec__subhead">Research interests</h3>
      <ul className="lead__interests">
        {RESEARCH_INTERESTS.map((interest) => (
          <li key={interest}>{interest}</li>
        ))}
      </ul>
    </div>
  </SpecSection>
);
