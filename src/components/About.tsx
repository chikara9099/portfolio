import { PROFILE, EDUCATION, AVAILABILITY } from '../data/content';
import { SpecSection } from './SpecSection';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const About = () => (
  <SpecSection id="about" title="About">
    <p className="spec__lede">{PROFILE.bio}</p>

    <dl className="spec__facts">
      <div className="spec__fact">
        <dt className="spec__fact-label">Based in</dt>
        <dd className="spec__fact-value">{EDUCATION.location}</dd>
      </div>
      <div className="spec__fact">
        <dt className="spec__fact-label">Studying</dt>
        <dd className="spec__fact-value">CSE at BUET, class of 2028</dd>
      </div>
      <div className="spec__fact">
        <dt className="spec__fact-label">Available</dt>
        <dd className="spec__fact-value">{capitalize(AVAILABILITY.replace(/^Open to /, ''))}</dd>
      </div>
    </dl>
  </SpecSection>
);
