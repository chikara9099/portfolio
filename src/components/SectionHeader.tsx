import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { useRespectfulMotion } from '../motion';

interface SectionHeaderProps {
  /** Kept for call-site compatibility; section numbers are no longer shown */
  label?: string;
  title: string;
  /** Optional one-line lede under the title */
  lede?: string;
}

export const SectionHeader = ({ title, lede }: SectionHeaderProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const { reduced, transition } = useRespectfulMotion();

  return (
    <motion.div
      ref={ref}
      className="section-header"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={isInView ? (reduced ? { opacity: 1 } : { opacity: 1, y: 0 }) : {}}
      transition={transition}
    >
      <h2 className="section-header__title">{title}</h2>
      {lede && <p className="section-header__lede">{lede}</p>}
    </motion.div>
  );
};
