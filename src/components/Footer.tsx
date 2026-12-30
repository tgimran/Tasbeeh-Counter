import React from 'react';
import {SectionId} from '../types/tasbeeh';
import {BrandLogo} from './BrandLogo';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

const SOCIAL_LINKS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@GW_IMRAN',
    label: 'Visit GW IMRAN on YouTube',
    hoverClass: 'hover:text-[#FF4E45] hover:border-[#FF4E45]/45 hover:bg-[#FF4E45]/10',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/gw_imran_23/?hl=am-et',
    label: 'Visit GW IMRAN on Instagram',
    hoverClass: 'hover:text-[#E1306C] hover:border-[#E1306C]/45 hover:bg-[#E1306C]/10',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/gwimran23/',
    label: 'Visit GW IMRAN on Facebook',
    hoverClass: 'hover:text-[#4C9BFF] hover:border-[#4C9BFF]/45 hover:bg-[#4C9BFF]/10',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: 'https://github.com/tgimran',
    label: 'Visit GW IMRAN on GitHub',
    hoverClass: 'hover:text-[#F5F5F0] hover:border-[#F5F5F0]/45 hover:bg-[#F5F5F0]/10',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    ),
  },
];

export const Footer: React.FC<FooterProps> = ({onNavigate}) => {
  return (
    <footer className="mt-12 rounded-[26px] border border-[#D8B66A]/18 bg-[#080D0B] px-6 py-8 text-[#F5F5F0]">
      <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="Go to Home"
            className="rounded-[22%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]"
          >
            <BrandLogo size="sm" className="ring-1 ring-[#D8B66A]/30" />
          </button>
          <div>
            <p className="font-display text-xl font-semibold text-[#F5F5F0]">Tasbeeh Counter</p>
            <p className="text-[11px] text-[#D8B66A]">Your Daily Dhikr Companion.</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              title={social.name}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8B66A]/22 bg-[#123A2D]/35 text-[#D8B66A] transition-all hover:-translate-y-0.5 ${social.hoverClass}`}
            >
              {social.icon}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-[#D8B66A]/14 pt-4 text-center">
        <p className="text-xs tracking-wide text-[#9EB0A8]">
          © Developed and maintained by GW IMRAN
        </p>
      </div>
    </footer>
  );
};
