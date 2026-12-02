import { Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/content';

const SOCIALS = [
  { label: 'GitHub', href: PROFILE.github, Icon: Github, external: true },
  { label: 'LinkedIn', href: PROFILE.linkedin, Icon: Linkedin, external: true },
  { label: 'Email', href: `mailto:${PROFILE.email}`, Icon: Mail, external: false },
];

/** Square social buttons, shared by the hero and the footer. */
export const Socials = ({ iconSize }: { iconSize: number }) =>
  SOCIALS.map(({ label, href, Icon, external }) => (
    <a
      key={label}
      className="btn-square"
      href={href}
      aria-label={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      <Icon size={iconSize} strokeWidth={2.25} aria-hidden />
    </a>
  ));
