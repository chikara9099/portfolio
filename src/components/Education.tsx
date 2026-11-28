import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { EDUCATION } from '../data/content';
import { CourseworkModal } from './CourseworkModal';
import { COURSEWORK_DETAILS } from '../data/courseworkDetails';
import type { CourseDetail } from '../data/courseworkDetails';
import { SpecSection } from './SpecSection';
import './Education.css';

export const Education = () => {
  const [selectedCourse, setSelectedCourse] = useState<CourseDetail | null>(null);

  const openCourse = (courseName: string) => {
    setSelectedCourse(
      COURSEWORK_DETAILS[courseName] || {
        title: courseName,
        focus: 'Comprehensive curriculum at the Department of Computer Science & Engineering, BUET.',
        highlights: ['Rigorous theoretical foundations and laboratory sessions'],
        tools: ['BUET CSE'],
      },
    );
  };

  return (
    <>
      <SpecSection id="education" title="Education">
        <div className="spec__block">
          <h3 className="spec__subhead">{EDUCATION.institution}</h3>
          <p className="edu__degree">{EDUCATION.degree}</p>

          <dl className="spec__facts">
            <div className="spec__fact">
              <dt className="spec__fact-label">CGPA</dt>
              <dd className="spec__fact-value">{EDUCATION.cgpa}</dd>
            </div>
            <div className="spec__fact">
              <dt className="spec__fact-label">Graduation</dt>
              <dd className="spec__fact-value">{EDUCATION.graduation}</dd>
            </div>
            <div className="spec__fact">
              <dt className="spec__fact-label">Location</dt>
              <dd className="spec__fact-value">{EDUCATION.location}</dd>
            </div>
          </dl>
        </div>

        <div className="spec__block">
          <div className="edu__course-head">
            <h3 className="spec__subhead">Key coursework</h3>
            <p className="edu__hint">Select a course to see what it covered and what I built</p>
          </div>
          <ul className="edu__courses">
            {EDUCATION.coursework.map((course) => (
              <li key={course}>
                <button type="button" className="edu__course" onClick={() => openCourse(course)}>
                  <span>{course}</span>
                  <ChevronRight size={16} strokeWidth={2} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </SpecSection>

      <CourseworkModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </>
  );
};
