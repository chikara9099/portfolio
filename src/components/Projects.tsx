import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Images } from 'lucide-react';
import { PROJECTS } from '../data/content';
import type { Project } from '../data/content';
import { PROJECT_GALLERY } from '../data/gallery';
import { playBlip } from '../utils/sound';

// Gallery (and framer-motion with it) loads on first open
const ProjectViewerLayer = lazy(() => import('./ProjectViewer'));

const FRAMES = ['', 'project__frame--lime', 'project__frame--purple'];

const Ladder = ({ rounds }: { rounds: NonNullable<Project['rounds']> }) => (
  <ol className="ladder" aria-label="Progression by round">
    {rounds.map((r) => (
      <li key={r.label}>
        <span className="label">{r.label}</span>
        <span className="ladder__figure">{r.figure}</span>
        <span className="ladder__detail">{r.detail}</span>
      </li>
    ))}
  </ol>
);

const ProjectCard = ({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) => {
  const gallery = PROJECT_GALLERY[project.id];
  const cover = gallery?.[0];

  return (
    <article id={`project-${project.id}`} className="project">
      <div className={`project__frame ${FRAMES[index % FRAMES.length]}`}>
        {cover ? (
          <button
            type="button"
            className="project__shot"
            onClick={() => {
              playBlip(1400);
              onOpen();
            }}
            aria-label={`Open ${gallery.length} screenshots of ${project.title}`}
          >
            <img src={cover.src} alt="" loading="lazy" decoding="async" draggable={false} />
            <span className="chip project__count">
              <Images size={12} strokeWidth={2.25} aria-hidden />
              {gallery.length}
            </span>
          </button>
        ) : (
          project.rounds && <Ladder rounds={project.rounds} />
        )}
      </div>

      <div className="project__body">
        {project.achievement && <span className="label">{project.achievement}</span>}
        <h3 className="h-card">{project.title}</h3>
        <p className="copy">{project.description}</p>
        {project.note && <p className="project__note">{project.note}</p>}
        <ul className="chips">
          {project.tech.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
        {(project.github || project.live) && (
          <div className="project__links">
            {project.github && (
              <a className="btn btn--sm" href={project.github} target="_blank" rel="noreferrer" onClick={() => playBlip(1600)}>
                Source <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden />
              </a>
            )}
            {project.live && (
              <a
                className="btn btn--sm btn--lime"
                href={project.live}
                target="_blank"
                rel="noreferrer"
                onClick={() => playBlip(1800)}
              >
                Live site <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

/** "Champion · IUT 12th ICT Fest 2026" → ["Champion", "IUT 12th ICT Fest 2026"] */
const splitAchievement = (a: string) => {
  const [head, ...rest] = a.split(' · ');
  return [head, rest.join(' · ')];
};

export const Projects = () => {
  const [viewer, setViewer] = useState<{ id: string; index: number; open: boolean } | null>(null);
  const viewerProject = viewer ? PROJECTS.find((p) => p.id === viewer.id) : null;
  const viewerImages = viewerProject ? PROJECT_GALLERY[viewerProject.id] : null;
  const wins = PROJECTS.filter((p) => p.highlight && p.achievement);

  return (
    <section id="projects" className="row work">
      <div className="cell">
        <div className="work__head">
          <h2 className="h-section">Projects</h2>
          <p className="copy">Systems in production, competition results and lab builds from the last two years</p>
        </div>
        <div className="projects">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} onOpen={() => setViewer({ id: p.id, index: 0, open: true })} />
          ))}
        </div>
      </div>

      <aside className="cell cell--lime certs" aria-labelledby="recognition-title">
        <h2 id="recognition-title" className="h-section">
          Recognition
        </h2>
        {wins.map((p) => {
          const [head, detail] = splitAchievement(p.achievement!);
          return (
            <a key={p.id} className="cert" href={`#project-${p.id}`}>
              <span className="cert__big">{head}</span>
              {detail && <span className="label">{detail}</span>}
              <span className="copy">{p.title}</span>
            </a>
          );
        })}
      </aside>

      {viewerProject && viewerImages && viewer && (
        <Suspense fallback={null}>
          <ProjectViewerLayer
            open={viewer.open}
            title={viewerProject.title}
            images={viewerImages}
            index={viewer.index}
            onClose={() => setViewer({ ...viewer, open: false })}
            onNavigate={(index) => setViewer({ ...viewer, index })}
          />
        </Suspense>
      )}
    </section>
  );
};
