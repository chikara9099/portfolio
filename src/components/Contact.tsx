import { useState } from 'react';
import { Github, Linkedin, Mail, ArrowUpRight, Copy, Check } from 'lucide-react';
import { PROFILE, AVAILABILITY } from '../data/content';
import { useToast } from './Toast';
import { playSuccessChime, playBlip } from '../utils/sound';
import { SpecSection } from './SpecSection';
import './Contact.css';

export const Contact = () => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(PROFILE.email);
    setCopied(true);
    playSuccessChime();
    showToast('Email copied');
    setTimeout(() => setCopied(false), 2500);
  };

  const links = [
    { label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}`, Icon: Mail, external: false },
    { label: 'GitHub', value: 'chikara9099', href: PROFILE.github, Icon: Github, external: true },
    { label: 'LinkedIn', value: 'Shahriar Alam Patwary', href: PROFILE.linkedin, Icon: Linkedin, external: true },
  ];

  return (
    <SpecSection id="contact" title="Contact">
      <p className="spec__lede">
        Open to research opportunities, prototypes, systems work and interesting technical conversations.
      </p>
      <p className="contact__status">
        <span className="contact__status-dot" aria-hidden />
        {AVAILABILITY}
      </p>

      <ul className="contact__list">
        {links.map(({ label, value, href, Icon, external }) => (
          <li key={label} className="contact__row">
            <a
              href={href}
              className="contact__link"
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
              onClick={() => playBlip(1400)}
            >
              <Icon size={20} strokeWidth={1.5} className="contact__icon" aria-hidden />
              <span className="contact__label">{label}</span>
              <span className="contact__value">{value}</span>
              <ArrowUpRight size={18} strokeWidth={1.75} className="contact__arrow" aria-hidden />
            </a>
            {label === 'Email' && (
              <button
                type="button"
                className="contact__copy"
                onClick={copyEmail}
                aria-label={copied ? 'Email copied' : 'Copy email address'}
                title="Copy email"
              >
                {copied ? <Check size={16} strokeWidth={2} className="contact__copied" /> : <Copy size={16} strokeWidth={1.75} />}
              </button>
            )}
          </li>
        ))}
      </ul>
    </SpecSection>
  );
};
