import React, { useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  MapPin,
  Building2,
  Trees,
  Store,
  BedDouble,
  Compass,
  GitCompareArrows,
  FileText,
  ShieldCheck,
  UserCheck,
  KeyRound,
  ArrowRight,
  X,
} from 'lucide-react';
import Badge from '../components/common/Badge';
import PropertyCard from '../components/property/PropertyCard';
import PlotCalculator from '../components/property/PlotCalculator';
import PropertyPreviewModal from '../components/property/PropertyPreviewModal';
import {
  DEMO_PROPERTIES,
  PROPERTY_CATEGORIES,
  AI_SEARCH_PROMPTS,
} from '../data/demoProperties';

const CATEGORY_ICONS = {
  all: Compass,
  residential: Building2,
  land: Trees,
  commercial: Store,
  rental: BedDouble,
};

export default function HomePage({ favourites = [], onToggleFavourite, onOpenAuthPreview }) {
  const [purpose, setPurpose] = useState('All');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [comparedIds, setComparedIds] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEMO_PROPERTIES.filter((item) => {
      const matchesPurpose = purpose === 'All' || item.purpose === purpose;
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.locality.toLowerCase().includes(q) ||
        item.subType.toLowerCase().includes(q) ||
        item.aiMatchReason.toLowerCase().includes(q) ||
        item.purpose.toLowerCase().includes(q);
      return matchesPurpose && matchesCategory && matchesQuery;
    });
  }, [purpose, activeCategory, searchQuery]);

  const comparedProperties = useMemo(
    () => DEMO_PROPERTIES.filter((p) => comparedIds.includes(p.id)),
    [comparedIds]
  );

  const handleToggleCompare = (id) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <main>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-surface-200 bg-white bg-grid-slate">
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(20,184,166,0.28) 0%, rgba(15,23,42,0.06) 65%, transparent 100%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2">
              <Badge variant="brand">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Real Estate Platform
              </Badge>
              <Badge variant="neutral">
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                Indore-First Demo Edition
              </Badge>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Find the right property with{' '}
              <span className="bg-gradient-to-r from-brand-700 via-brand-600 to-teal-500 bg-clip-text text-transparent">
                clarity &amp; intelligence
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
              Explore Buy, Rent, Commercial, and Land listings across Indore with structured search,
              deterministic plot math, and grounded location insights.
            </p>
          </div>

          {/* SMART SEARCH BAR CARD */}
          <div className="mx-auto mt-9 max-w-4xl rounded-3xl border border-surface-200 bg-white p-3 shadow-elevated sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-100 pb-3">
              <div className="inline-flex rounded-xl bg-surface-100 p-1">
                {['All', 'Buy', 'Rent'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPurpose(tab)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                      purpose === tab
                        ? 'bg-ink-900 text-white shadow-sm'
                        : 'text-ink-600 hover:text-ink-900'
                    }`}
                  >
                    {tab === 'All' ? 'All Purposes' : tab}
                  </button>
                ))}
              </div>

              <span className="hidden items-center gap-1.5 text-xs font-semibold text-brand-700 sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5" />
                Natural-language filter preview
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try: Vijay Nagar, Super Corridor, Villa, Plot, Office..."
                  className="w-full rounded-2xl border border-surface-200 bg-surface-50 py-3 pl-10 pr-9 text-sm font-medium text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:bg-surface-200 hover:text-ink-800"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <a
                href="#featured-listings"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-700 active:scale-[0.99]"
              >
                <Sparkles className="h-4 w-4" />
                Explore Listings
              </a>
            </div>

            {/* Clickable AI Search Prompts */}
            <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                Try prompt:
              </span>
              {AI_SEARCH_PROMPTS.map((prompt) => {
                const keyword = prompt.includes('Vijay Nagar')
                  ? 'Vijay Nagar'
                  : prompt.includes('Palasia')
                    ? 'Palasia'
                    : prompt.includes('Super Corridor')
                      ? 'Super Corridor'
                      : 'AB Road';
                return (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setSearchQuery(keyword)}
                    className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs font-medium text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                  >
                    {prompt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick stats */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: 'Buy + Rent', label: 'Unified Listing Model' },
              { value: '4 Categories', label: 'Residential, Land, Commercial, PG' },
              { value: 'Indore-First', label: 'Local Sample Portfolio' },
              { value: '3 Portals', label: 'User, Owner & Admin' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-surface-200/80 bg-white/80 p-3.5 text-center backdrop-blur-sm"
              >
                <p className="text-sm font-extrabold text-ink-900">{stat.value}</p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED INDORE DEMO LISTINGS */}
      <section id="featured-listings" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="amber">Sample / Demo Listings</Badge>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Featured Properties in Indore
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Clearly labelled demonstration listings across Residential, Land, Commercial, and PG categories.
            </p>
          </div>

          <div className="text-xs font-semibold text-ink-500">
            Showing <span className="text-ink-900">{filteredProperties.length}</span> of{' '}
            {DEMO_PROPERTIES.length} sample listings
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-7 flex gap-2.5 overflow-x-auto pb-2">
          {PROPERTY_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Compass;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left transition-all ${
                  active
                    ? 'border-ink-900 bg-ink-900 text-white shadow-sm'
                    : 'border-surface-200 bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50/40'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-teal-300' : 'text-brand-600'}`} />
                <div>
                  <p className="text-xs font-bold leading-none">{cat.label}</p>
                  <p
                    className={`mt-1 text-[10px] leading-none ${
                      active ? 'text-slate-300' : 'text-ink-400'
                    }`}
                  >
                    {cat.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Compare Preview Tray */}
        {comparedProperties.length > 0 && (
          <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GitCompareArrows className="h-4 w-4 text-brand-700" />
                <span className="text-sm font-bold text-ink-900">
                  Compare Selection ({comparedProperties.length}/3)
                </span>
                <span className="text-xs text-ink-500">
                  {comparedProperties.length < 2
                    ? 'Select 1 more property to compare side-by-side.'
                    : 'Side-by-side UI preview ready:'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setComparedIds([])}
                className="text-xs font-semibold text-brand-800 hover:underline"
              >
                Clear selection
              </button>
            </div>

            {comparedProperties.length >= 2 && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {comparedProperties.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-brand-200 bg-white p-3 text-xs shadow-sm"
                  >
                    <p className="font-bold text-ink-900 line-clamp-1">{item.title}</p>
                    <p className="mt-1 text-brand-700 font-extrabold">{item.priceFormatted}</p>
                    <p className="mt-1 text-ink-500">
                      {item.area} {item.areaUnit} • {item.subType} • {item.locality}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Property Cards Grid */}
        {filteredProperties.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavourite={favourites.includes(property.id)}
                isCompared={comparedIds.includes(property.id)}
                onToggleFavourite={onToggleFavourite}
                onToggleCompare={handleToggleCompare}
                onSelectProperty={setSelectedProperty}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
            <p className="text-base font-bold text-ink-900">No demo properties match your filter</p>
            <p className="mt-1 text-sm text-ink-500">
              Try clearing the search query or switching back to All Categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setPurpose('All');
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white hover:bg-ink-800"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* AI & MAPS INTELLIGENCE SHOWCASE */}
      <section
        id="ai-intelligence"
        className="border-y border-surface-200 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="brand">
              <Sparkles className="h-3.5 w-3.5" />
              Grounded AI + Google Maps Architecture
            </Badge>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Intelligence built on verified listing &amp; route facts
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Every AI feature in EstateIQ is strictly grounded in stored MongoDB records and live Google Maps/Routes data — no fabricated specs or guesswork.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Search,
                title: 'AI Smart Search',
                desc: 'Converts natural language like "3 BHK near Vijay Nagar under 75L" into validated MongoDB search filters.',
                tag: 'Day 9 Integration',
              },
              {
                icon: MapPin,
                title: 'AI Location Summary',
                desc: 'Summarises nearby schools, hospitals, and transit with road distance & travel time from Places & Routes APIs.',
                tag: 'Day 8–9 Integration',
              },
              {
                icon: GitCompareArrows,
                title: 'AI Property Comparison',
                desc: 'Compares 2+ selected listings side-by-side on price, size, amenities, and flags any missing details.',
                tag: 'Day 9 Integration',
              },
              {
                icon: FileText,
                title: 'AI Listing Description',
                desc: 'Helps property owners draft clean, factual descriptions strictly from owner-entered dimensions and features.',
                tag: 'Owner Studio',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex flex-col justify-between rounded-2xl border border-surface-200 bg-surface-50/70 p-6 transition-all hover:border-brand-200 hover:bg-white hover:shadow-soft"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100/80 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-ink-900">{feature.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-500">{feature.desc}</p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-surface-200/70">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                      {feature.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DETERMINISTIC PLOT SIZE CALCULATOR */}
      <PlotCalculator />

      {/* PLATFORM ROLES SECTION */}
      <section id="platform-roles" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-ink-900 p-6 text-white sm:p-10 lg:p-12">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <Badge variant="glass">Multi-Role SaaS Workflow</Badge>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Three dedicated portals in one platform
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Clean role-based separation for property seekers, owners, and platform administrators.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuthPreview?.('login')}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Preview Portal Access
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: UserCheck,
                role: 'Buyer / Tenant Panel',
                points: [
                  'Browse & filter approved listings',
                  'Save favourites & send owner enquiries',
                  'Use AI Smart Search & Compare tools',
                ],
              },
              {
                icon: KeyRound,
                role: 'Property Owner Panel',
                points: [
                  'Add listings with dimensions & amenities',
                  'Upload multiple Cloudinary photos',
                  'Track Draft, Pending, Approved & Sold status',
                ],
              },
              {
                icon: ShieldCheck,
                role: 'Admin Moderation Console',
                points: [
                  'Review & approve/reject submitted listings',
                  'Manage users, categories & flagged reports',
                  'Monitor platform totals & Recharts analytics',
                ],
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{item.role}</h3>
                  <ul className="mt-3 space-y-2 text-xs text-slate-300">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PropertyPreviewModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
      />
    </main>
  );
}
