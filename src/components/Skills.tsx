import { SKILLS } from '../data/content';
import { SpecSection } from './SpecSection';

/** Spec-sheet rows: category on the left, the skills as plain text on the right. */
export const Skills = () => (
  <SpecSection id="skills" title="Technical skills">
    <dl className="spec__rows">
      {SKILLS.map((category) => (
        <div key={category.label} className="spec__row">
          <dt className="spec__row-label">{category.label}</dt>
          <dd className="spec__row-value">{category.skills.join(', ')}</dd>
        </div>
      ))}
    </dl>
  </SpecSection>
);
