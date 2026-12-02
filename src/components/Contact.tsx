import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE, AVAILABILITY } from '../data/content';
import { useToast } from './Toast';
import { playSuccessChime, playBlip } from '../utils/sound';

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
    <section id="contact" className="row contact-row">
      <div className="cell cell--purple cell--grid-light cta">
        <h2 className="h-display">Working on AI, systems or hardware? Let’s talk</h2>
        <p className="copy">
          Open to research opportunities, prototypes, systems work and interesting technical conversations
        </p>
        <a className="btn" href={`mailto:${PROFILE.email}`} onClick={() => playBlip(1400)}>
          Get in touch <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden />
        </a>
        <svg className="sticker" viewBox="0 0 100 100" aria-hidden="true">
          <polygon
            points="50,2 61,24 84,12 80,38 98,50 78,62 86,88 60,80 50,98 40,80 14,88 22,62 2,50 20,38 16,12 39,24"
            fill="#ff7e9d"
            stroke="#0a0a0a"
            strokeWidth="3.5"
          />
        </svg>
      </div>

      <div className="cell stack">
        <span className="tag" style={{ justifySelf: 'start' }}>
          {AVAILABILITY}
        </span>
        <ul className="contact-list">
          {links.map(({ label, value, href, Icon, external }) => (
            <li key={label} className="contact-item">
              <a
                className="btn"
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                onClick={() => playBlip(1400)}
              >
                <Icon size={14} strokeWidth={2.25} aria-hidden />
                <span className="contact-item__label">{label}</span>
                <span className="contact-item__value">{value}</span>
                <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden />
              </a>
              {label === 'Email' && (
                <button
                  type="button"
                  className="btn-square btn-square--pink"
                  onClick={copyEmail}
                  aria-label={copied ? 'Email copied' : 'Copy email address'}
                  title="Copy email"
                >
                  {copied ? <Check size={14} strokeWidth={2.5} /> : <Copy size={14} strokeWidth={2.25} />}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
