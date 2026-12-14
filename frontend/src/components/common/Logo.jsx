import React from 'react';

/**
 * EstateIQ brand logo combining an architectural home roofline (Estate)
 * with a central 4-point intelligence spark and beacon node (IQ / AI + Location).
 */
export default function Logo({ size = 'md', showTagline = false, light = false }) {
  const sizes = {
    sm: { box: 'w-8 h-8', text: 'text-lg', tag: 'text-[9px]' },
    md: { box: 'w-10 h-10', text: 'text-xl', tag: 'text-[10px]' },
    lg: { box: 'w-12 h-12', text: 'text-2xl', tag: 'text-[11px]' },
  };

  const current = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <div className={`${current.box} shrink-0 transition-transform duration-200 group-hover:scale-105`}>
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <defs>
            <linearGradient id="eiq-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#134E4A" />
            </linearGradient>
            <linearGradient id="eiq-spark" x1="22" y1="24" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#eiq-bg)" />
          <rect
            x="2.75"
            y="2.75"
            width="58.5"
            height="58.5"
            rx="15.25"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.5"
          />
          {/* Architectural roofline */}
          <path
            d="M14 31L32 16L50 31"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Structural walls */}
          <path
            d="M20 27.5V45.5C20 47.433 21.567 49 23.5 49H40.5C42.433 49 44 47.433 44 45.5V27.5"
            stroke="#CBD5E1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Central AI intelligence spark */}
          <path
            d="M32 25.5C32.9 30.2 34.8 32.1 39.5 33C34.8 33.9 32.9 35.8 32 40.5C31.1 35.8 29.2 33.9 24.5 33C29.2 32.1 31.1 30.2 32 25.5Z"
            fill="url(#eiq-spark)"
          />
          {/* Smart location beacon */}
          <circle cx="47.5" cy="16.5" r="3.2" fill="#2DD4BF" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className={`${current.text} font-extrabold tracking-tight`}>
          <span className={light ? 'text-white' : 'text-ink-900'}>Estate</span>
          <span className={light ? 'text-teal-300' : 'text-brand-600'}>IQ</span>
        </span>
        {showTagline && (
          <span
            className={`${current.tag} font-semibold uppercase tracking-[0.16em] mt-1 ${
              light ? 'text-slate-300' : 'text-ink-500'
            }`}
          >
            Smart Property Platform
          </span>
        )}
      </div>
    </div>
  );
}
