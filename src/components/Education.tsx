import { lazy, Suspense, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { EDUCATION } from '../data/content';
import { COURSEWORK_DETAILS } from '../data/courseworkDetails';
import type { CourseDetail } from '../data/courseworkDetails';

// Modal (and framer-motion with it) loads on first open
const CourseworkModal = lazy(() => import('./CourseworkModal'));

export const Education = () => {
  const [selectedCourse, setSelectedCourse] = useState<CourseDetail | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);

  const openCourse = (courseName: string) => {
    setModalLoaded(true);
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
    <section id="education" className="row xp">
      <div className="cell cell--purple side-label">
        <h2 className="h-section">Education</h2>
        <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
      </div>

      <div className="cell stack">
        <div className="stack" style={{ gap: 8 }}>
          <h3 className="h-card">{EDUCATION.institution}</h3>
          <p className="copy">
            {EDUCATION.degree} · {EDUCATION.location}
          </p>
        </div>
        <div className="stack" style={{ gap: 12 }}>
          <h3 className="label">Key coursework · select one to see what it covered</h3>
          <ul className="courses">
            {EDUCATION.coursework.map((course) => (
              <li key={course}>
                <button type="button" className="btn btn--sm" onClick={() => openCourse(course)}>
                  {course}
                  <ArrowRight size={12} strokeWidth={2.5} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="cell cell--lime cell--grid big-stat">
        <span className="label">CGPA</span>
        <span className="h-display">{EDUCATION.cgpa.split(' ')[0]}</span>
        <span className="label">Out of 4.00 · {EDUCATION.graduation}</span>
      </div>

      {modalLoaded && (
        <Suspense fallback={null}>
          <CourseworkModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
        </Suspense>
      )}
    </section>
  );
};
