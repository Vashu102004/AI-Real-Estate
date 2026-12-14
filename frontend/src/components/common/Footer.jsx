import React from 'react';
import Logo from './Logo';
import { ShieldCheck, MapPin, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-slate-300 border-t border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo size="md" showTagline light />
            <p className="text-sm leading-relaxed text-slate-400">
              AI-powered real estate discovery and property management platform. Built for transparent Buy, Rent, and Land listings starting with Indore.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-teal-300">
              <MapPin className="h-3.5 w-3.5" />
              Indore-First Demo Edition
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Explore Listings</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><a href="#featured-listings" className="hover:text-teal-300 transition-colors">Residential Flats &amp; Villas</a></li>
              <li><a href="#featured-listings" className="hover:text-teal-300 transition-colors">Land &amp; Residential Plots</a></li>
              <li><a href="#featured-listings" className="hover:text-teal-300 transition-colors">Commercial Offices &amp; Shops</a></li>
              <li><a href="#featured-listings" className="hover:text-teal-300 transition-colors">PG &amp; Rental Rooms</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">AI &amp; Location Tools</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                <a href="#ai-intelligence" className="hover:text-teal-300 transition-colors">AI Smart Search</a>
              </li>
              <li><a href="#ai-intelligence" className="hover:text-teal-300 transition-colors">AI Location Summary</a></li>
              <li><a href="#ai-intelligence" className="hover:text-teal-300 transition-colors">Side-by-Side Comparison</a></li>
              <li><a href="#plot-calculator" className="hover:text-teal-300 transition-colors">Plot Size &amp; Unit Calculator</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Platform Roles</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><a href="#platform-roles" className="hover:text-teal-300 transition-colors">Buyer &amp; Tenant Portal</a></li>
              <li><a href="#platform-roles" className="hover:text-teal-300 transition-colors">Property Owner Workspace</a></li>
              <li><a href="#platform-roles" className="hover:text-teal-300 transition-colors">Admin Moderation Console</a></li>
            </ul>
            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-400">
              <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                Demo &amp; Verification Notice
              </div>
              <p className="mt-1 leading-relaxed">
                Sample listings are clearly labelled <span className="text-slate-200 font-medium">Sample/Demo</span>. Maps and AI previews do not replace legal title checks.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} EstateIQ — AI-Powered Real Estate Management Platform.</p>
          <p>Day 1 UI/UX Foundation • React + Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
