import React from 'react';
import { X, Lock, Building2, Heart, Layers } from 'lucide-react';
import Badge from './Badge';

const MODAL_CONTENT = {
  login: {
    icon: Lock,
    badge: 'Day 4 Roadmap',
    title: 'User & Owner Sign In',
    description:
      'Role-based JWT authentication (Buyer/User, Property Owner, and seeded Admin) will be wired in Day 4. Today is our Day 1 UI/UX foundation milestone.',
  },
  owner: {
    icon: Building2,
    badge: 'Day 2 & Day 5 Roadmap',
    title: 'Owner Property Listing Studio',
    description:
      'Owners will be able to submit properties with purpose (Buy/Rent), area, dimensions, Cloudinary photos, and Google Maps pin — starting with UI screens on Day 2.',
  },
  saved: {
    icon: Heart,
    badge: 'Interactive Day 1 Preview',
    title: 'Saved Favourites List',
    description:
      'You can click the Heart icon on any Indore demo card right now to test saved state in the UI. Persistent MongoDB favourites will be added in Day 7.',
  },
};

export default function PreviewActionModal({ mode, favouritesCount = 0, onClose }) {
  if (!mode) return null;
  const info = MODAL_CONTENT[mode] || MODAL_CONTENT.login;
  const Icon = info.icon || Layers;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-surface-200 bg-white p-6 shadow-elevated sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Icon className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-400 hover:bg-surface-100 hover:text-ink-900"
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
              Currently saved in this session: <span className="text-brand-700">{favouritesCount}</span> listing(s)
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-ink-900 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
