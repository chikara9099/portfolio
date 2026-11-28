import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ChevronRight, Images } from 'lucide-react';
import { PROJECTS } from '../data/content';
import type { Project } from '../data/content';
import { PROJECT_GALLERY } from '../data/gallery';
import { SectionHeader } from './SectionHeader';
import { ProjectViewer } from './ProjectViewer';
import { playBlip } from '../utils/sound';
import { useRespectfulMotion } from '../motion';
import './Projects.css';
import './SectionHeader.css';

type Variant = 'feature' | 'feature-reversed' | 'feature-text' | 'half';

/** The first two shipped projects and the text-only competition entry span the
 *  full width; the remaining builds sit side by side as a pair. */
const variantFor = (p: Project, i: number): Variant => {
  if (!PROJECT_GALLERY[p.id]?.length) return 'feature-text';
  if (i === 0) return 'feature';
  if (i === 1) return 'feature-reversed';
  return 'half';
};

const Label = ({ project }: { project: Project }) =>
  project.achievement ? (
    <p className={`work__label ${project.highlight ? 'work__label--highlight' : ''}`}>
      {project.highlight && <Award size={14} strokeWidth={2} aria-hidden />}
      {project.achievement}
    </p>
  ) : null;

const Links = ({ project }: { project: Project }) =>
  project.github || project.live ? (
    <div className="work__links">
      {project.github && project.github !== '#' && (
        <a href={project.github} target="_blank" rel="noreferrer" className="work__link" onClick={() => playBlip(1600)}>
          View source
          <ChevronRight size={16} strokeWidth={2} aria-hidden />
        </a>
      )}
      {project.live && (
        <a href={project.live} target="_blank" rel="noreferrer" className="work__link" onClick={() => playBlip(1800)}>
          Visit live site
          <ChevronRight size={16} strokeWidth={2} aria-hidden />
        </a>
      )}
    </div>
  ) : null;

/** Round-by-round ladder for the competition entry — the field narrowing to a placing. */
const Ladder = ({ rounds }: { rounds: NonNullable<Project['rounds']> }) => (
  <ol className="ladder" aria-label="Progression by round">
    {rounds.map((r, i) => (
      <li key={r.label} className={`ladder__step ${i === rounds.length - 1 ? 'ladder__step--final' : ''}`}>
        <span className="ladder__text">
          <span className="ladder__label">{r.label}</span>
          <span className="ladder__detail">{r.detail}</span>
        </span>
        <span className="ladder__figure">{r.figure}</span>
      </li>
    ))}
  </ol>
);

interface CardProps {
  project: Project;
  variant: Variant;
  onOpenGallery: (id: string) => void;
}

const WorkCard = ({ project, variant, onOpenGallery }: CardProps) => {
  const { reduced, transitionSlow, spring } = useRespectfulMotion();
  const gallery = PROJECT_GALLERY[project.id];
  const cover = gallery?.[0];

  return (
    <motion.article
      id={`project-${project.id}`}
      className={`work__card work__card--${variant}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      whileHover={reduced ? undefined : { y: -4, transition: spring }}
      transition={transitionSlow}
    >
      {cover && gallery && (
        <motion.button
          type="button"
          layoutId={`project-shot-${project.id}`}
          className="work__media"
          onClick={() => {
            playBlip(1400);
            onOpenGallery(project.id);
          }}
          whileTap={reduced ? undefined : { scale: 0.99 }}
          transition={spring}
          aria-label={`Open ${gallery.length} screenshots of ${project.title}`}
        >
          <img src={cover.src} alt={cover.caption} loading="lazy" draggable={false} />
          <span className="work__count">
            <Images size={14} strokeWidth={1.75} aria-hidden />
            {gallery.length}
          </span>
        </motion.button>
      )}

      <div className="work__body">
        <Label project={project} />
        <h3 className="work__title">{project.title}</h3>
        <p className="work__desc">{project.description}</p>
        {project.note && <p className="work__note">{project.note}</p>}
        <p className="work__tech">{project.tech.join(' · ')}</p>
        <Links project={project} />
      </div>

      {project.rounds && (
        <div className="work__aside">
          <Ladder rounds={project.rounds} />
        </div>
      )}
    </motion.article>
  );
};

export const Projects = () => {
  const [viewer, setViewer] = useState<{ id: string; index: number } | null>(null);
  const viewerProject = viewer ? PROJECTS.find((p) => p.id === viewer.id) : null;
  const viewerImages = viewerProject ? PROJECT_GALLERY[viewerProject.id] : null;

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHeader
          title="Projects and achievements"
          lede="Systems in production, competition results and lab builds from the last two years."
        />

        <div className="work">
          {PROJECTS.map((p, i) => (
            <WorkCard
              key={p.id}
              project={p}
              variant={variantFor(p, i)}
              onOpenGallery={(id) => setViewer({ id, index: 0 })}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {viewerProject && viewerImages && viewer && (
          <ProjectViewer
            key={viewerProject.id}
            title={viewerProject.title}
            images={viewerImages}
            index={viewer.index}
            layoutId={`project-shot-${viewerProject.id}`}
            onClose={() => setViewer(null)}
            onNavigate={(index) => setViewer({ id: viewerProject.id, index })}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
