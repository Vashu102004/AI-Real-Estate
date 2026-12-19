import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Sparkles,
  PlusCircle,
  Heart,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  KeyRound,
  User,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, favourites, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Explore', to: '/properties' },
    { label: 'Buy', to: '/properties?listingType=Buy' },
    { label: 'Rent', to: '/properties?listingType=Rent' },
    { label: 'AI & Maps', to: '/#ai-intelligence' },
  ];

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'owner'
        ? '/owner/dashboard'
        : '/dashboard';

  const dashboardLabel =
    user?.role === 'admin'
      ? 'Admin Panel'
      : user?.role === 'owner'
        ? 'Owner Studio'
        : 'My Dashboard';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-surface-200/80 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <Logo size="md" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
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
            href="/#plot-calculator"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Plot Calculator
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/favourites"
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition-all hover:border-brand-300 hover:text-brand-700"
            title="Saved Properties"
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>Saved</span>
            {favourites.length > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {favourites.length}
              </span>
            )}
          </Link>

          <Link
            to={user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-800 transition-all hover:bg-brand-100"
          >
            <PlusCircle className="h-4 w-4 text-brand-600" />
            List Property
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-800"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4 text-teal-300" />
                ) : user.role === 'owner' ? (
                  <KeyRound className="h-4 w-4 text-teal-300" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-teal-300" />
                )}
                <span>{dashboardLabel}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-200 text-ink-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-ink-800"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-surface-200 p-2 text-ink-700 hover:bg-surface-100 md:hidden"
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
            <Link
              to="/favourites"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100"
            >
              <span>Saved Favourites</span>
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                {favourites.length}
              </span>
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-surface-200 pt-4">
            <Link
              to={user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner'}
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-800"
            >
              <PlusCircle className="h-4 w-4" />
              List Property
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4" />
                  {dashboardLabel} ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full rounded-xl bg-ink-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
