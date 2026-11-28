import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useRespectfulMotion } from '../motion';
import './Spec.css';

interface SpecSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** Section shell: sticky title on the left, content on the right. */
export const SpecSection = ({ id, title, children }: SpecSectionProps) => {
  const { reduced, transitionSlow } = useRespectfulMotion();

  return (
    <section id={id} className="section spec">
      <div className="container">
        <motion.div
          className="spec__grid"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={transitionSlow}
        >
          <h2 className="spec__title">{title}</h2>
          <div className="spec__body">{children}</div>
        </motion.div>
      </div>
    </section>
  );
};
