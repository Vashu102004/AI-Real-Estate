import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Sparkles, Building2, Compass } from 'lucide-react';
import Logo from './Logo';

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
