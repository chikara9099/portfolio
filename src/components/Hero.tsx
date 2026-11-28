import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion';
import { ChevronRight, Download } from 'lucide-react';
import { PROFILE } from '../data/content';
import profilePic from '../assets/picofme.png';
import resumePdf from '../assets/Shahriar_Alam_Patwary_Resume.pdf';
import { useRespectfulMotion } from '../motion';
import type { Variants } from 'framer-motion';
import './Hero.css';

/**
 * Hero: statement on the left, the portrait staged like a product shot on
 * the right, and a stat strip underneath. Entrance is one critically damped
 * spring with a short stagger (cross-fade under reduced motion).
 */
export const Hero = () => {
  const { reduced, spring, springSlow, fade } = useRespectfulMotion();

  // Grabbable portrait: tracks the pointer 1:1, leans into the throw
  // (rotation spring, damping ~0.8), and springs home on release.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const vx = useVelocity(px);
  const lean = useTransform(vx, [-2400, 0, 2400], [10, 0, -10], { clamp: true });
  const rotate = useSpring(lean, { stiffness: 250, damping: 20 });

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.06 } },
  };
  const item: Variants = reduced
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: fade } }
    : { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: spring } };
  const portrait: Variants = reduced
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: fade } }
    : {
        hidden: { opacity: 0, scale: 0.96 },
        visible: { opacity: 1, scale: 1, transition: springSlow },
      };

  return (
    <section id="hero" className="hero">
      <motion.div className="container" variants={container} initial="hidden" animate="visible">
        <div className="hero__grid">
          <div className="hero__intro">
            <motion.p className="hero__eyebrow" variants={item}>
              {PROFILE.tagline}
            </motion.p>

            <motion.h1 className="hero__name" variants={item}>
              {PROFILE.name}
            </motion.h1>

            <motion.p className="hero__statement" variants={item}>
              {PROFILE.statement}
            </motion.p>

            <motion.div className="hero__actions" variants={item}>
              <a href="#projects" className="btn btn--primary">
                View projects
              </a>
              <a
                href={resumePdf}
                download="Shahriar_Alam_Patwary_Resume.pdf"
                className="hero__text-link"
                target="_blank"
                rel="noreferrer"
              >
                <Download size={16} strokeWidth={1.75} aria-hidden />
                Download resume
                <ChevronRight size={16} strokeWidth={1.75} aria-hidden className="hero__chevron" />
              </a>
            </motion.div>
          </div>

          <motion.figure
            className="hero__portrait"
            variants={portrait}
            style={reduced ? undefined : { x: px, y: py, rotate }}
            drag={!reduced}
            dragSnapToOrigin
            dragElastic={0.5}
            dragTransition={{ bounceStiffness: 260, bounceDamping: 22 }}
            whileHover={reduced ? undefined : { scale: 1.01, transition: spring }}
            whileTap={reduced ? undefined : { scale: 0.98 }}
          >
            <img src={profilePic} alt={PROFILE.name} draggable={false} />
          </motion.figure>
        </div>
      </motion.div>
    </section>
  );
};
