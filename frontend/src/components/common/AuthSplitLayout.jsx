import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';
import Logo from './Logo';

export default function AuthSplitLayout({
  children,
  image = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
  headline = 'Curated Luxury Real Estate, Powered by Intelligence.',
  subtext = 'Discover verified residences, compare properties side-by-side, and connect directly with property owners.',
  maxWidth = 'max-w-md',
}) {
  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-ivory">
      <div className="container-fluid px-0">
        <div className="row g-0 min-h-[calc(100vh-4.5rem)]">
          {/* Left Architectural Split Panel (Desktop) */}
          <div className="col-lg-6 d-none d-lg-flex relative overflow-hidden bg-ivory p-10 flex-col justify-between">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('${image}')` }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/25 to-white/30" />

            <div className="relative z-10">
              <Link to="/" className="eiq-glass-badge inline-flex rounded-2xl px-4 py-2.5">
                <Logo size="sm" showTagline />
              </Link>
            </div>

            <div className="eiq-glass relative z-10 max-w-lg p-7">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50/90 px-3 py-1 text-xs font-semibold text-amberwarm-700">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                Bright Luxury &amp; Smart Realty
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-navy-950">
                {headline}
              </h2>
              <p className="mb-0 mt-2 text-sm leading-relaxed text-ink-600">{subtext}</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-navy-900">
                <ShieldCheck className="h-4 w-4 text-gold-600" />
                Verified Buyer, Owner &amp; Admin Portals
              </div>
            </div>
          </div>

          {/* Right Authentication Panel */}
          <div className="col-12 col-lg-6 flex items-center justify-center bg-ivory bg-grid-slate px-4 py-10 sm:px-8">
            <div
              className={`w-full ${maxWidth} rounded-3xl border border-white/80 bg-white/95 p-6 shadow-elevated backdrop-blur-xl sm:p-9`}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
