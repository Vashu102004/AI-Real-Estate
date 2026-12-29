import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Sparkles,
  Building2,
  Compass,
  Instagram,
  Linkedin,
  Facebook,
  Mail,
  ExternalLink,
} from 'lucide-react';
import Logo from './Logo';
import { BRAND_SOCIAL, BRAND_EMAILS, buildMailtoHref } from '../../config/brandLinks';

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: Facebook,
};

export default function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="container py-14">
        <div className="row g-5">
          <div className="col-12 col-md-6 col-lg-4">
            <div className="space-y-4">
              <Logo size="md" showTagline light />
              <p className="text-sm leading-relaxed text-slate-300/85">
                EstateIQ is an AI-powered real estate discovery and property management platform built for transparent Buy, Rent, Commercial, and Land listings.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-gold-200">
                <MapPin className="h-3.5 w-3.5 text-gold-500" />
                Indore-First Full-Stack Edition
              </div>

              {/* Connect With Us */}
              <div className="pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                  Connect With Us
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {BRAND_SOCIAL.map((item) => {
                    const Icon = SOCIAL_ICONS[item.id] || ExternalLink;
                    const configured = Boolean(item.url);
                    const ariaText = configured
                      ? `Visit EstateIQ on ${item.label}${item.handle ? ` (${item.handle})` : ''}`
                      : `${item.label}${item.handle ? ` (${item.handle})` : ''} — link pending account setup`;

                    return configured ? (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={ariaText}
                        title={ariaText}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-800 bg-navy-900 text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-500/60 hover:bg-gold-500/10 hover:text-gold-400"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    ) : (
                      <span
                        key={item.id}
                        role="img"
                        aria-label={ariaText}
                        title={ariaText}
                        className="inline-flex h-10 w-10 cursor-default items-center justify-center rounded-xl border border-navy-800/80 bg-navy-900/60 text-slate-400 transition-colors hover:border-gold-500/40 hover:text-gold-200"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    );
                  })}
                </div>
                <p className="mb-0 mt-2 text-[11px] text-slate-400">
                  Suggested Instagram handle:{' '}
                  <span className="font-semibold text-gold-200">@estateiq.official</span>
                </p>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400">
              Quick Links
            </h3>
            <ul className="mt-4 list-unstyled space-y-2.5 text-sm text-slate-300/80">
              <li>
                <Link to="/" className="transition-colors hover:text-gold-200">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="transition-colors hover:text-gold-200">
                  Explore Properties
                </Link>
              </li>
              <li>
                <Link to="/favourites" className="transition-colors hover:text-gold-200">
                  Saved Favourites
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-gold-200">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-gold-200">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-3 col-lg-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400">
              Property Categories
            </h3>
            <ul className="mt-4 list-unstyled space-y-2.5 text-sm text-slate-300/80">
              <li>
                <Link
                  to="/properties?listingType=Buy"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-gold-200"
                >
                  <Building2 className="h-3.5 w-3.5 text-gold-500" />
                  Buy Residential &amp; Villas
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?listingType=Rent"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-gold-200"
                >
                  <Compass className="h-3.5 w-3.5 text-gold-500" />
                  Rent Flats &amp; PG Rooms
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?propertyType=Land"
                  className="transition-colors hover:text-gold-200"
                >
                  Land &amp; Residential Plots
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?propertyType=Commercial"
                  className="transition-colors hover:text-gold-200"
                >
                  Commercial Offices &amp; Shops
                </Link>
              </li>
              <li>
                <a href="/#plot-calculator" className="inline-flex items-center gap-1.5 transition-colors hover:text-gold-200">
                  <Sparkles className="h-3.5 w-3.5 text-gold-500" />
                  Plot Size Calculator
                </a>
              </li>
            </ul>
          </div>

          <div className="col-12 col-lg-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400">
              Platform Portals
            </h3>
            <ul className="mt-4 list-unstyled space-y-2.5 text-sm text-slate-300/80">
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-gold-200">
                  Buyer &amp; Tenant Dashboard
                </Link>
              </li>
              <li>
                <Link to="/owner/dashboard" className="transition-colors hover:text-gold-200">
                  Property Owner Studio
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition-colors hover:text-gold-200">
                  Admin Moderation Console
                </Link>
              </li>
            </ul>
            <div className="mt-5 rounded-xl border border-navy-800 bg-navy-900/90 p-3.5 text-xs text-slate-300/85">
              <div className="flex items-center gap-1.5 font-semibold text-gold-200">
                <Mail className="h-4 w-4 text-gold-500" />
                Contact Us
              </div>
              <ul className="mt-2.5 mb-0 list-unstyled space-y-2">
                {BRAND_EMAILS.map((entry) => {
                  const href = buildMailtoHref(entry.address, `EstateIQ — ${entry.label}`);
                  return (
                    <li key={entry.id} className="flex items-center justify-between gap-2">
                      {href ? (
                        <a
                          href={href}
                          aria-label={`Email ${entry.label} at ${entry.address}`}
                          className="inline-flex items-center gap-1.5 text-slate-300/90 transition-colors hover:text-gold-200"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0 text-gold-500" />
                          <span>{entry.label}</span>
                        </a>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 text-slate-400"
                          title="Email address awaiting configuration in src/config/brandLinks.js"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0 text-gold-500/70" />
                          <span>{entry.label}</span>
                        </span>
                      )}
                      {!href && (
                        <span className="text-[10px] font-medium text-slate-500">Pending</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-3 rounded-xl border border-navy-800 bg-navy-900/90 p-3.5 text-xs text-slate-300/85">
              <div className="flex items-center gap-1.5 font-semibold text-gold-200">
                <ShieldCheck className="h-4 w-4 text-gold-500" />
                Verified &amp; Demo Notice
              </div>
              <p className="mt-1.5 mb-0 leading-relaxed">
                Sample listings are labelled <span className="font-semibold text-white">Sample/Demo</span>. Always complete legal title checks before transacting.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p className="mb-0">© {new Date().getFullYear()} EstateIQ. All rights reserved.</p>
          <p className="mb-0">AI-Powered Real Estate Platform • Indore &amp; Beyond</p>
        </div>
      </div>
    </footer>
  );
}
