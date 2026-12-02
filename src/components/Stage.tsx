import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import resumePdf from '../assets/Shahriar_Alam_Patwary_Resume.pdf';
import portrait from '../assets/portrait-1bit.png';
import type { Stage3D } from './stage3d';
import './Stage.css';

/** Parallax depth in px for a .px layer */
const depth = (d: number) => ({ '--d': d }) as CSSProperties;

const GHOST = 'Agentic AI · Systems · Embedded · Robotics · Compilers ·';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Data-saver users keep the CSS scene and never download three.js */
const saveData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * The hero Stage: sky, ghost marquee, name lockup and a clay desk scene.
 * The CSS scene renders first; the three.js version is a lazy chunk that
 * loads once the Stage is on screen and the browser is idle.
 * Always interactive; people who ask the OS for reduced motion get a still scene.
 */
export const Stage = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);

  // Pointer parallax + CSS-scene pupils (one rAF per pointer frame)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion()) return;

    let raf = 0;
    let last: { x: number; y: number } | null = null;
    const frame = () => {
      raf = 0;
      if (!last) return;
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const nx = Math.max(-1, Math.min(1, ((last.x - r.left) / r.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((last.y - r.top) / r.height - 0.5) * 2));
      stage.style.setProperty('--px', nx.toFixed(3));
      stage.style.setProperty('--py', ny.toFixed(3));
      if (stage.dataset.threed === 'true') return; // 3D eyes handle themselves
      stage.querySelectorAll<HTMLElement>('.pupil').forEach((p) => {
        const e = p.parentElement!.getBoundingClientRect();
        const max = e.width * 0.22;
        const dx = last!.x - (e.left + e.width / 2);
        const dy = last!.y - (e.top + e.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(max, d) / d;
        p.style.translate = `${(dx * k).toFixed(1)}px ${(dy * k).toFixed(1)}px`;
      });
    };
    const onMove = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => {
      stage.style.setProperty('--px', '0');
      stage.style.setProperty('--py', '0');
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Lazy 3D: wait until the Stage is visible, then for an idle moment, then import the chunk
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || saveData()) return;
    let cancelled = false;
    let idleId = 0;
    let gl: Stage3D | null = null;
    // Safari has no requestIdleCallback; a short timeout is close enough
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idle = (cb: () => void) => (hasIdle ? window.requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300));
    const cancelIdle = (id: number) => (hasIdle ? window.cancelIdleCallback(id) : clearTimeout(id));

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        idleId = idle(() => {
          import('./stage3d')
            .then(({ mountStage3D }) => {
              if (cancelled) return;
              gl = mountStage3D(stage, linkRef.current, portrait, prefersReducedMotion());
            })
            .catch(() => {
              /* chunk failed to load: the CSS scene stays */
            });
        });
      },
      { rootMargin: '200px' },
    );
    io.observe(stage);

    return () => {
      cancelled = true;
      io.disconnect();
      if (idleId) cancelIdle(idleId);
      gl?.dispose();
    };
  }, []);

  return (
    <div className="stage" ref={stageRef}>
      <div className="stage__sky" aria-hidden="true" />
      <div className="ghost" aria-hidden="true">
        <div className="ghost__track px" style={depth(6)}>
          <span>{GHOST}</span>
          <span>{GHOST}</span>
        </div>
      </div>
      <div className="name px" style={depth(-4)} aria-hidden="true">
        <small>Hi, I’m</small>
        <strong>Shahriar</strong>
      </div>
      <div className="pedestal" aria-hidden="true" />

      <a ref={linkRef} className="print3d" href={resumePdf} target="_blank" rel="noreferrer">
        View resume
      </a>

      {/* CSS scene: shown until (or instead of) the WebGL scene */}
      <div className="scene">
        <div className="wing l px" style={depth(8)} aria-hidden="true" />
        <div className="wing r px" style={depth(8)} aria-hidden="true" />
        <div className="mon px" style={depth(10)} aria-hidden="true">
          <div className="bezel">
            <div className="screen">
              <div className="win">
                <img className="win__face" src={portrait} alt="" width={144} height={144} decoding="async" />
                <b>
                  <span className="win__cmd">$ whoami</span>
                  shahriar_
                </b>
              </div>
            </div>
          </div>
          <i className="knob a" />
          <i className="knob b" />
        </div>
        <div className="neck" aria-hidden="true" />
        <div className="paper" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="base">
          <a className="print" href={resumePdf} target="_blank" rel="noreferrer">
            View resume
          </a>
          <div className="slot" aria-hidden="true" />
        </div>
        <div className="bot px" style={depth(14)} aria-hidden="true">
          <div className="bot__antenna" />
          <div className="bot__face">
            <div className="eye">
              <div className="pupil" />
            </div>
            <div className="eye">
              <div className="pupil" />
            </div>
          </div>
        </div>
        <div className="dip px" style={depth(18)} aria-hidden="true">
          <b>ATMEGA32</b>
        </div>
      </div>
    </div>
  );
};
