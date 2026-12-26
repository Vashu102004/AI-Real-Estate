import React from 'react';
import { X, Lock, Building2, Heart, Layers } from 'lucide-react';
import Badge from './Badge';

const MODAL_CONTENT = {
  login: {
    icon: Lock,
    badge: 'Portal Access',
    title: 'User & Owner Sign In',
    description:
      'Sign in with your Buyer, Property Owner, or Admin account to access personalized dashboards, saved properties, and enquiries.',
  },
  owner: {
    icon: Building2,
    badge: 'Owner Studio',
    title: 'Owner Property Listing Studio',
    description:
      'Owners can submit properties with purpose (Buy/Rent), area, dimensions, photos, and Google Maps coordinates.',
  },
  saved: {
    icon: Heart,
    badge: 'Saved Collection',
    title: 'Saved Favourites List',
    description:
      'Click the Heart icon on any listing to save it to your collection and compare properties side-by-side.',
  },
};

export default function PreviewActionModal({ mode, favouritesCount = 0, onClose }) {
  if (!mode) return null;
  const info = MODAL_CONTENT[mode] || MODAL_CONTENT.login;
  const Icon = info.icon || Layers;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/75 bg-white/95 p-6 shadow-elevated backdrop-blur-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-950 text-gold-400">
            <Icon className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-400 hover:bg-surface-100 hover:text-navy-950"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <Badge variant="brand">{info.badge}</Badge>
          <h3 className="mt-3 text-xl font-extrabold text-ink-900">{info.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">{info.description}</p>
          {mode === 'saved' && (
            <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold text-ink-800">
              Currently saved in this session:{' '}
              <span className="font-bold text-navy-950">{favouritesCount}</span> listing(s)
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="eiq-btn-primary mt-6 w-full py-2.5"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
