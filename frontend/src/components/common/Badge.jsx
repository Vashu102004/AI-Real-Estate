import React from 'react';

const VARIANTS = {
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  dark: 'bg-ink-900 text-white border-ink-900',
  amber: 'bg-amberwarm-50 text-amberwarm-700 border-amberwarm-100',
  neutral: 'bg-surface-100 text-ink-700 border-surface-200',
  glass: 'bg-white/90 backdrop-blur-md text-ink-900 border-white/60 shadow-sm',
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
