import React from 'react';

const VARIANTS = {
  brand: 'bg-gold-50/90 text-amberwarm-700 border-gold-200 backdrop-blur-sm',
  navy: 'bg-navy-950/90 text-white border-navy-950 backdrop-blur-sm',
  gold: 'bg-gold-500/95 text-navy-950 border-gold-400 backdrop-blur-sm',
  dark: 'bg-navy-950/90 text-white border-navy-950 backdrop-blur-sm',
  amber: 'bg-gold-50/90 text-amberwarm-700 border-gold-200 backdrop-blur-sm',
  neutral: 'bg-white/80 text-ink-700 border-surface-200 backdrop-blur-sm',
  glass: 'bg-white/80 backdrop-blur-md text-navy-950 border-white/70 shadow-sm',
  success: 'bg-emerald-50/90 text-emerald-700 border-emerald-200',
  danger: 'bg-rose-50/90 text-rose-700 border-rose-200',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
