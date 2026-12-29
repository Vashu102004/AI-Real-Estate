import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
  ShieldCheck,
  KeyRound,
  ArrowRight,
  X,
  CheckCircle2,
  Star,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import Badge from '../components/common/Badge';
import PropertyCard from '../components/property/PropertyCard';
import PlotCalculator from '../components/property/PlotCalculator';
import CompareModal from '../components/property/CompareModal';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { normalizeProperty } from '../utils/propertyMapper';
import {
  DEMO_PROPERTIES,
  PROPERTY_CATEGORIES,
} from '../data/demoProperties';

const CATEGORY_ICONS = {
  all: Compass,
  residential: Building2,
  land: Trees,
  commercial: Store,
  rental: BedDouble,
};

const POPULAR_LOCATIONS = [
  {
    name: 'Vijay Nagar',
    tag: 'Prime Residential & IT Hub',
    listings: 'Flats, Penthouses & Offices',
  },
  {
    name: 'Nipania',
    tag: 'Fast-Growing Luxury Corridor',
    listings: 'Villas, 2-3 BHK Apartments',
  },
  {
    name: 'New Palasia',
    tag: 'Central Lifestyle District',
    listings: 'Furnished Rentals & Showrooms',
  },
  {
    name: 'Super Corridor',
    tag: 'Future Growth & Plots',
    listings: 'Residential Plots & Townships',
  },
  {
    name: 'Scheme No. 140',
    tag: 'Upscale Family Neighbourhood',
    listings: 'Luxury 3 BHK & Duplexes',
  },
  {
    name: 'AB Road',
    tag: 'Commercial Spine',
    listings: 'Corporate Offices & Retail',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Deshmukh',
    role: 'Homebuyer • Vijay Nagar',
    quote:
      'EstateIQ made comparing 3 BHK apartments effortless. The AI summary highlighted exact price-per-sq-ft differences before we even booked a site visit.',
  },
  {
    name: 'Vikramaditya Joshi',
    role: 'Property Owner • Nipania',
    quote:
      'Listing our villa took minutes. The owner studio keeps all enquiries organized, and we could track admin approval in real time.',
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Plot Investor • Super Corridor',
    quote:
      'The built-in Plot Size & Unit Calculator saved us from manual Gaj-to-sq-ft conversions while evaluating multiple residential plots.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { favourites, toggleFavourite, user } = useAuth();

  const [purpose, setPurpose] = useState('All');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [comparedIds, setComparedIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [liveProperties, setLiveProperties] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiRequest('/properties?limit=12');
        const list = (res.properties || []).map(normalizeProperty);
        if (mounted && list.length > 0) setLiveProperties(list);
      } catch {
        // Gracefully fall back to clearly labeled demo portfolio
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const normalizedDemos = useMemo(() => DEMO_PROPERTIES.map(normalizeProperty), []);
  const sourceProperties = liveProperties.length > 0 ? liveProperties : normalizedDemos;
  const usingLiveListings = liveProperties.length > 0;

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceProperties.filter((item) => {
      const matchesPurpose =
        purpose === 'All' ||
        ((purpose === 'Buy' || purpose === 'Rent') && item.purpose === purpose) ||
        (purpose === 'Commercial' && item.category === 'commercial') ||
        (purpose === 'PG' && item.category === 'rental');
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
  }, [purpose, activeCategory, searchQuery, sourceProperties]);

  const comparedProperties = useMemo(
    () => sourceProperties.filter((p) => comparedIds.includes(p.id)),
    [comparedIds, sourceProperties]
  );

  const handleToggleCompare = (id) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (purpose === 'Buy' || purpose === 'Rent') params.set('listingType', purpose);
    else if (purpose === 'Commercial' || purpose === 'PG') params.set('propertyType', purpose);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <main className="bg-ivory">
      {/* 1. BRIGHT LUXURY ARCHITECTURAL HERO SECTION */}
      <section className="relative overflow-hidden border-b border-surface-200/80 bg-ivory">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=85')",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/80 via-ivory/45 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ivory/90 via-transparent to-white/15" />

        <div className="container relative py-16 sm:py-20 lg:py-24">
          <div className="max-w-2xl text-left">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold text-navy-950">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                AI-Powered Luxury Real Estate
              </span>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold text-ink-700">
                <MapPin className="h-3.5 w-3.5 text-gold-600" />
                Indore &amp; Emerging Markets
              </span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-5xl lg:text-[56px] lg:leading-[1.1]">
              Discover Exceptional Residences with{' '}
              <span className="italic text-gold-600">Timeless Clarity</span>
            </h1>

            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-ink-800 sm:text-lg">
              Buy, rent, or list luxury villas, modern apartments, commercial spaces, and residential plots—powered by AI smart search and verified owner connections.
            </p>
          </div>

          {/* 2. FLOATING GLASS PROPERTY SEARCH BAR */}
          <div className="eiq-glass mx-auto mt-10 max-w-4xl rounded-3xl p-4 sm:p-6">
            {/* Top Mode Tabs + Sell/List Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div className="inline-flex flex-wrap rounded-xl bg-ivory/95 p-1 shadow-inner">
                {[
                  { id: 'All', label: 'All' },
                  { id: 'Buy', label: 'Buy' },
                  { id: 'Rent', label: 'Rent' },
                  { id: 'Commercial', label: 'Commercial' },
                  { id: 'PG', label: 'PG' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPurpose(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 sm:text-sm ${
                      purpose === tab.id
                        ? 'bg-navy-950 text-white shadow-sm'
                        : 'text-ink-700 hover:text-navy-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 text-xs font-semibold text-navy-900 md:inline-flex">
                  <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                  AI Smart Search
                </span>
                <Link
                  to={user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold-300/80 bg-gold-50/90 px-3.5 py-1.5 text-xs font-semibold text-navy-950 transition hover:bg-gold-100 sm:text-sm"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-gold-600" />
                  Sell / List Property
                </Link>
              </div>
            </div>

            {/* Unified Search Input + CTA */}
            <div className="flex flex-col gap-2 rounded-2xl border border-surface-200/90 bg-white/95 p-1.5 shadow-soft sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleHeroSearch()}
                  placeholder="Search locality, 3 BHK, luxury villa, plot, or office..."
                  className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-9 text-sm font-medium text-ink-900 placeholder:text-ink-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:bg-surface-100 hover:text-ink-900"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleHeroSearch}
                className="eiq-btn-gold shrink-0 rounded-xl px-6 py-2.5"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>

            {/* Clean Quick-Tap Chips */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                Quick Picks:
              </span>
              {[
                { label: 'Vijay Nagar', value: 'Vijay Nagar' },
                { label: 'Palasia', value: 'Palasia' },
                { label: 'Nipania', value: 'Nipania' },
                { label: 'Super Corridor', value: 'Super Corridor' },
                { label: '3 BHK', value: '3 BHK' },
                { label: 'Villa', value: 'Villa' },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setSearchQuery(chip.value)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    searchQuery.toLowerCase() === chip.value.toLowerCase()
                      ? 'border-navy-950 bg-navy-950 text-white'
                      : 'border-surface-200 bg-white/90 text-ink-700 hover:border-gold-400 hover:bg-gold-50 hover:text-navy-950'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Floating Glass Trust Cards */}
          <div className="mx-auto mt-7 max-w-4xl">
            <div className="row g-3">
              {[
                { value: 'Buy & Rent', label: 'Verified Homes & Rentals', icon: Building2 },
                { value: '4 Categories', label: 'Villas, Flats, Plots, Office', icon: Compass },
                { value: 'AI + Maps', label: 'Smart Search & Live Maps', icon: Sparkles },
                { value: 'Verified Roles', label: 'Buyer, Owner & Admin', icon: ShieldCheck },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.value} className="col-6 col-md-3">
                    <div className="eiq-glass flex h-full items-center gap-3 p-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-gold-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="mb-0 truncate font-display text-sm font-bold text-navy-950 sm:text-base">
                          {stat.value}
                        </p>
                        <p className="mb-0 truncate text-[11px] font-medium text-ink-500">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. BUY, RENT & SELL ACTION CARDS */}
      <section className="container py-14">
        <div className="row g-4">
          {[
            {
              title: 'Buy a Home',
              desc: 'Explore verified apartments, independent villas, and residential plots with transparent pricing.',
              cta: 'Browse Buy Listings',
              to: '/properties?listingType=Buy',
              icon: Building2,
            },
            {
              title: 'Rent a Property',
              desc: 'Find furnished flats, family homes, and student PG accommodations in prime neighbourhoods.',
              cta: 'Explore Rentals',
              to: '/properties?listingType=Rent',
              icon: KeyRound,
            },
            {
              title: 'Sell or List Property',
              desc: 'Publish your property with AI-assisted descriptions, photo uploads, and direct buyer enquiries.',
              cta: 'List Your Property',
              to: user?.role === 'owner' ? '/owner/properties/new' : '/register?role=owner',
              icon: PlusCircle,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="col-12 col-md-4">
                <div className="eiq-card flex h-full flex-col justify-between p-6 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-elevated">
                  <div>
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-950">
                      <Icon className="h-6 w-6 text-gold-600" />
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-ink-900">{card.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-500">{card.desc}</p>
                  </div>
                  <Link
                    to={card.to}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-950 transition hover:text-gold-600"
                  >
                    {card.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED PROPERTIES */}
      <section id="featured-listings" className="container pb-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant={usingLiveListings ? 'success' : 'brand'}>
              {usingLiveListings ? 'Live Verified Portfolio' : 'Featured Portfolio'}
            </Badge>
            <h2 className="mt-2.5 text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Featured Properties in Indore
            </h2>
            <p className="mb-0 mt-1 text-sm text-ink-500">
              {usingLiveListings
                ? 'Approved listings directly from verified property owners.'
                : 'Curated sample listings across residential, commercial, and land segments.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm font-bold text-navy-950 shadow-sm transition hover:border-gold-400 hover:bg-gold-50"
          >
            View All Properties <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Pills */}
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
                    ? 'border-navy-950 bg-navy-950 text-white shadow-sm'
                    : 'border-surface-200 bg-white text-ink-700 hover:border-gold-400 hover:bg-gold-50/40'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-gold-400' : 'text-gold-600'}`} />
                <div>
                  <p className="mb-0 text-xs font-bold leading-none">{cat.label}</p>
                  <p
                    className={`mb-0 mt-1 text-[10px] leading-none ${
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

        {/* Compare Bar */}
        {comparedProperties.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="h-4 w-4 text-navy-950" />
              <span className="text-sm font-bold text-navy-950">
                Compare Selection ({comparedProperties.length}/3)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setComparedIds([])}
                className="text-xs font-semibold text-ink-600 hover:text-navy-950 hover:underline"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={comparedProperties.length < 2}
                onClick={() => setCompareOpen(true)}
                className="eiq-btn-primary py-2 text-xs"
              >
                Compare with AI
              </button>
            </div>
          </div>
        )}

        {/* Property Grid using Bootstrap Grid */}
        {filteredProperties.length > 0 ? (
          <div className="row g-4 mt-3">
            {filteredProperties.slice(0, 6).map((property) => (
              <div key={property.id} className="col-12 col-md-6 col-lg-4">
                <PropertyCard
                  property={property}
                  isFavourite={favourites.includes(property.id)}
                  isCompared={comparedIds.includes(property.id)}
                  onToggleFavourite={toggleFavourite}
                  onToggleCompare={handleToggleCompare}
                  onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
            <p className="text-base font-bold text-ink-900">No properties match your filter</p>
            <button
              type="button"
              onClick={() => {
                setPurpose('All');
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="eiq-btn-primary mt-4 text-xs"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 5. POPULAR PROPERTY LOCATIONS */}
      <section className="border-y border-surface-200 bg-white py-16">
        <div className="container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="navy">Prime Neighbourhoods</Badge>
              <h2 className="mt-2.5 text-2xl font-extrabold text-ink-900 sm:text-3xl">
                Popular Locations in Indore
              </h2>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Explore high-demand residential and commercial corridors.
              </p>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-950 hover:text-gold-600"
            >
              Explore All Areas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="row g-4 mt-4">
            {POPULAR_LOCATIONS.map((loc) => (
              <div key={loc.name} className="col-12 col-sm-6 col-lg-4">
                <button
                  type="button"
                  onClick={() => navigate(`/properties?location=${encodeURIComponent(loc.name)}`)}
                  className="eiq-card flex w-full items-center justify-between p-5 text-left hover:-translate-y-0.5 hover:border-gold-400"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gold-600" />
                      <h3 className="mb-0 text-base font-bold text-ink-900">{loc.name}</h3>
                    </div>
                    <p className="mb-0 mt-1 text-xs font-semibold text-amberwarm-700">{loc.tag}</p>
                    <p className="mb-0 mt-1 text-xs text-ink-500">{loc.listings}</p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-50 text-navy-950">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE ESTATEIQ & AI RECOMMENDATIONS */}
      <section id="ai-intelligence" className="container py-16">
        <div className="row g-5 align-items-center">
          <div className="col-12 col-lg-6">
            <Badge variant="brand">
              <Sparkles className="h-3.5 w-3.5" />
              Why Choose EstateIQ
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-ink-900">
              Built for Clarity, Speed &amp; Trust in Real Estate
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-500">
              Every listing is structured with verified specifications, deterministic area math, and AI-powered discovery so buyers, owners, and admins work from one reliable source of truth.
            </p>

            <div className="mt-6 space-y-4">
              {[
                {
                  title: 'AI Smart Search & Personalized Matching',
                  desc: 'Search naturally by budget, BHK, or locality and get instant match scores in your Buyer Dashboard.',
                  icon: Sparkles,
                },
                {
                  title: 'Admin-Moderated Approvals',
                  desc: 'Every owner-submitted property goes through admin verification before appearing in public search.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Direct Owner Enquiries & Tracking',
                  desc: 'Connect directly with property owners and track enquiry status from New to Contacted or Closed.',
                  icon: TrendingUp,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5 rounded-2xl border border-surface-200 bg-white p-4 shadow-soft">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-gold-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="mb-0 text-sm font-bold text-ink-900">{item.title}</h3>
                      <p className="mb-0 mt-1 text-xs leading-relaxed text-ink-500">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="relative overflow-hidden rounded-3xl border border-gold-500/25 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 p-7 text-white shadow-elevated sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/10 blur-3xl" />
              <div className="relative inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-white/5 px-3.5 py-1 text-xs font-semibold text-gold-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                AI Property Recommendations
              </div>
              <h3 className="relative mt-4 text-2xl font-extrabold text-white">
                Tailored Matches for Your Budget &amp; Lifestyle
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Sign in to your Buyer Dashboard to configure your preferred city, budget, property type, and bedrooms—our recommendation engine ranks approved listings by match score.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  'Price-per-sq-ft comparison across up to 3 properties',
                  'Instant AI description generator for property owners',
                  'Interactive Gemini AI Assistant available on every page',
                ].map((point) => (
                  <div key={point} className="flex items-center gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/dashboard" className="eiq-btn-gold">
                  Open AI Recommendations
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/properties"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Browse Listings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLOT CALCULATOR */}
      <PlotCalculator />

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="border-t border-surface-200 bg-white py-16">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="brand">Client Stories</Badge>
            <h2 className="mt-2.5 text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Trusted by Buyers, Owners &amp; Investors
            </h2>
          </div>

          <div className="row g-4 mt-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="col-12 col-md-4">
                <div className="eiq-card flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex gap-1 text-gold-500">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-ink-700">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-surface-100 pt-4">
                    <p className="mb-0 text-sm font-bold text-ink-900">{t.name}</p>
                    <p className="mb-0 text-xs text-ink-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION */}
      <section className="bg-navy-900 py-14 text-white">
        <div className="container">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Ready to Find or List Your Next Property?
              </h2>
              <p className="mb-0 mt-2 text-sm text-slate-300 sm:text-base">
                Create a free EstateIQ account as a Buyer/Tenant or Property Owner and experience smart real estate management.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/properties" className="eiq-btn-gold">
                Explore Properties
              </Link>
              <Link
                to="/register?role=owner"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-400/50 bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                <PlusCircle className="h-4 w-4 text-gold-400" />
                List Property Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CompareModal
        properties={comparedProperties}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
      />
    </main>
  );
}
