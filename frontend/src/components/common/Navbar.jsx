import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Sparkles, PlusCircle, Heart } from 'lucide-react';
import Logo from './Logo';

export default function Navbar({ favouritesCount = 0, onOpenAuthPreview }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Explore', to: '/properties' },
    { label: 'Buy', to: '/?purpose=Buy' },
    { label: 'Rent', to: '/?purpose=Rent' },
    { label: 'AI & Maps', to: '/#ai-intelligence' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-surface-200/80 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <Logo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-700 transition-colors hover:bg-surface-100 hover:text-ink-900"
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href="#plot-calculator"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Plot Calculator
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenAuthPreview?.('saved')}
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition-all hover:border-brand-300 hover:text-brand-700"
            title="Saved Favourites (UI Preview)"
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>Saved</span>
            {favouritesCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {favouritesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenAuthPreview?.('owner')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-800 transition-all hover:bg-brand-100"
          >
            <PlusCircle className="h-4 w-4 text-brand-600" />
            List Property
          </button>

          <button
            type="button"
            onClick={() => onOpenAuthPreview?.('login')}
            className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-ink-800 active:scale-[0.99]"
          >
            Sign In
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-surface-200 p-2 text-ink-700 md:hidden hover:bg-surface-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-surface-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="#plot-calculator"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              Plot Calculator
            </a>
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-surface-200 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuthPreview?.('owner');
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-800"
            >
              <PlusCircle className="h-4 w-4" />
              List Property
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuthPreview?.('login');
              }}
              className="w-full rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Sign In / Register
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
