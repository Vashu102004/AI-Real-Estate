import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  PlusCircle,
  Heart,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  KeyRound,
  User,
  ChevronDown,
  MessageSquare,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const { user, isAuthenticated, favourites, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isNavActive = (item) => {
    const params = new URLSearchParams(location.search);
    const listingType = params.get('listingType');
    if (item.to === '/') return location.pathname === '/';
    if (item.to === '/properties') return location.pathname === '/properties' && !listingType;
    if (item.to.includes('listingType=Buy')) return location.pathname === '/properties' && listingType === 'Buy';
    if (item.to.includes('listingType=Rent')) return location.pathname === '/properties' && listingType === 'Rent';
    return false;
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Home', to: '/', end: true },
    { label: 'Properties', to: '/properties', end: true },
    { label: 'Buy', to: '/properties?listingType=Buy' },
    { label: 'Rent', to: '/properties?listingType=Rent' },
  ];

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'owner'
        ? '/owner/dashboard'
        : '/dashboard';

  const dashboardLabel =
    user?.role === 'admin'
      ? 'Admin Console'
      : user?.role === 'owner'
        ? 'Owner Studio'
        : 'My Dashboard';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        scrolled
          ? 'border-surface-200/80 bg-white/90 backdrop-blur-xl shadow-soft'
          : 'border-white/70 bg-white/70 backdrop-blur-xl'
      }`}
    >
      <div className="container">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus:outline-none">
            <Logo size="md" showTagline />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isNavActive(item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                    active
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'text-ink-600 hover:bg-gold-50/70 hover:text-navy-950'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/#plot-calculator"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-ink-600 transition-all hover:bg-gold-50/70 hover:text-navy-950"
            >
              Plot Calculator
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/favourites"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition-all hover:border-gold-500/60 hover:text-navy-950"
              title="Saved Properties"
            >
              <Heart className="h-4 w-4 text-rose-500" />
              <span>Saved</span>
              {favourites.length > 0 && (
                <span className="inline-flex h-4 min-w-[18px] items-center justify-center rounded-full bg-navy-950 px-1 text-[10px] font-bold text-gold-200">
                  {favourites.length}
                </span>
              )}
            </Link>

            <Link
              to={user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gold-200 bg-gold-50 px-3.5 py-2 text-sm font-semibold text-navy-950 transition-all hover:border-gold-400 hover:bg-gold-100"
            >
              <PlusCircle className="h-4 w-4 text-gold-600" />
              List Property
            </Link>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900"
                  aria-expanded={profileOpen}
                >
                  {user.role === 'admin' ? (
                    <ShieldCheck className="h-4 w-4 text-gold-400" />
                  ) : user.role === 'owner' ? (
                    <KeyRound className="h-4 w-4 text-gold-400" />
                  ) : (
                    <User className="h-4 w-4 text-gold-400" />
                  )}
                  <span className="max-w-[120px] truncate">{user?.name || dashboardLabel}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-gold-200 transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-surface-200 bg-white p-2 shadow-elevated">
                    <div className="border-b border-surface-100 px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-ink-900">{user?.name}</p>
                      <p className="truncate text-xs text-ink-500">{user?.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-gold-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amberwarm-700">
                        {user?.role || 'user'}
                      </span>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <Link
                        to={dashboardPath}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-surface-50 hover:text-navy-950"
                      >
                        <LayoutDashboard className="h-4 w-4 text-gold-600" />
                        {dashboardLabel}
                      </Link>
                      <Link
                        to="/enquiries"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-surface-50 hover:text-navy-950"
                      >
                        <MessageSquare className="h-4 w-4 text-gold-600" />
                        My Enquiries
                      </Link>
                      <Link
                        to="/favourites"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-surface-50 hover:text-navy-950"
                      >
                        <Heart className="h-4 w-4 text-rose-500" />
                        Saved Properties ({favourites.length})
                      </Link>
                    </div>

                    <div className="mt-1 border-t border-surface-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-ink-700 transition hover:bg-surface-100 hover:text-navy-950"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-navy-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-navy-900"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-surface-200 bg-white p-2 text-ink-700 hover:bg-surface-100 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-surface-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="container px-0">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100 hover:text-navy-950"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="/#plot-calculator"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100 hover:text-navy-950"
              >
                Plot Calculator
              </a>
              <Link
                to="/favourites"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100"
              >
                <span>Saved Favourites</span>
                <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-bold text-navy-950">
                  {favourites.length}
                </span>
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-surface-200 pt-4">
              <Link
                to={user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner'}
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gold-200 bg-gold-50 px-4 py-2.5 text-sm font-semibold text-navy-950"
              >
                <PlusCircle className="h-4 w-4 text-gold-600" />
                List Property
              </Link>

              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4 text-gold-400" />
                    {dashboardLabel} ({user.name})
                  </Link>
                  <Link
                    to="/enquiries"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm font-semibold text-ink-700"
                  >
                    <MessageSquare className="h-4 w-4 text-gold-600" />
                    My Enquiries
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-ink-900"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-navy-950 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
