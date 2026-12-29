import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  LayoutGrid,
  List,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import PropertyCard from '../components/property/PropertyCard';
import CompareModal from '../components/property/CompareModal';
import Badge from '../components/common/Badge';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { normalizeProperty } from '../utils/propertyMapper';

const TYPE_OPTIONS = [
  { value: 'All', label: 'All Types' },
  { value: 'Residential', label: 'Residential (Flats & Houses)' },
  { value: 'Flat', label: 'Flat / Apartment' },
  { value: 'House', label: 'House / Villa' },
  { value: 'Land', label: 'Land / Plots' },
  { value: 'Commercial', label: 'Commercial' },
  { value: 'PG', label: 'PG / Rooms' },
];

const SUBTYPE_OPTIONS_BY_TYPE = {
  Residential: ['Flat', 'Apartment', 'Studio Apartment', 'Penthouse', 'Villa', 'Duplex'],
  Flat: ['Flat', 'Apartment', 'Studio Apartment', 'Penthouse'],
  House: ['Villa', 'Duplex', 'Luxury Villa'],
  Land: ['Residential Plot', 'Commercial Land'],
  Commercial: ['IT Office Space', 'Retail Shop', 'Showroom', 'Co-working Space', 'Commercial Suite', 'Warehouse'],
  PG: ['PG', 'Shared PG', 'Hostel Room', 'Single Room'],
};

export default function PropertiesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { favourites, toggleFavourite } = useAuth();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    location: searchParams.get('location') || '',
    listingType: searchParams.get('listingType') || 'All',
    propertyType: searchParams.get('propertyType') || 'All',
    subType: searchParams.get('subType') || 'All',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
    minArea: '',
    maxArea: '',
    sort: 'latest',
  });

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [liveProperties, setLiveProperties] = useState([]);
  const [usingDemoFallback, setUsingDemoFallback] = useState(false);
  const [aiParsedBadge, setAiParsedBadge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const [compared, setCompared] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    const paramPurpose = searchParams.get('listingType');
    const paramType = searchParams.get('propertyType');
    const paramLocation = searchParams.get('location');
    const paramQ = searchParams.get('q');
    if (paramPurpose || paramType || paramLocation || paramQ !== null) {
      setFilters((prev) => ({
        ...prev,
        ...(paramPurpose ? { listingType: paramPurpose } : {}),
        ...(paramType ? { propertyType: paramType } : {}),
        ...(paramLocation ? { location: paramLocation } : {}),
        ...(paramQ !== null ? { q: paramQ } : {}),
      }));
      setPage(1);
    }
  }, [searchParams]);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const params = new URLSearchParams();
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.city.trim()) params.set('city', filters.city.trim());
      if (filters.location.trim()) params.set('location', filters.location.trim());
      if (filters.listingType !== 'All') params.set('listingType', filters.listingType);
      if (filters.propertyType !== 'All') params.set('propertyType', filters.propertyType);
      if (filters.subType && filters.subType !== 'All') params.set('subType', filters.subType);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
      if (filters.bathrooms) params.set('bathrooms', filters.bathrooms);
      if (filters.minArea !== '' && Number(filters.minArea) >= 0) params.set('minArea', filters.minArea);
      if (filters.maxArea !== '' && Number(filters.maxArea) >= 0) params.set('maxArea', filters.maxArea);
      if (filters.sort) params.set('sort', filters.sort);
      params.set('page', String(page));
      params.set('limit', '9');

      const res = await apiRequest(`/properties?${params.toString()}`);
      const list = (res.properties || []).map(normalizeProperty);
      setLiveProperties(list);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total ?? list.length);
      setUsingDemoFallback(list.length === 0);
    } catch {
      setLiveProperties([]);
      setUsingDemoFallback(true);
      setErrorMsg('Live server is currently unreachable. Showing sample portfolio listings.');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    setAiParsedBadge(null);
    fetchProperties();
  }, [fetchProperties]);

  const handleAISmartSearch = async () => {
    if (!filters.q.trim()) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await apiRequest('/ai/smart-search', {
        method: 'POST',
        body: JSON.stringify({ query: filters.q.trim() }),
      });
      setAiParsedBadge(res.parsedFilters || {});
      const list = (res.properties || []).map(normalizeProperty);
      setLiveProperties(list);
      setTotalPages(1);
      setTotalCount(list.length);
      setUsingDemoFallback(list.length === 0);
    } catch {
      fetchProperties();
    } finally {
      setLoading(false);
    }
  };

  const filteredDemoProperties = useMemo(() => {
    const activeFilters = aiParsedBadge ? { ...filters, ...aiParsedBadge } : filters;
    const qLower = (activeFilters.q || '').trim().toLowerCase();
    const cityLower = (activeFilters.city || '').trim().toLowerCase();
    const locLower = (activeFilters.location || '').trim().toLowerCase();

    const matched = DEMO_PROPERTIES.map(normalizeProperty).filter((p) => {
      if (activeFilters.listingType && activeFilters.listingType !== 'All' && p.listingType !== activeFilters.listingType) {
        return false;
      }
      if (activeFilters.propertyType && activeFilters.propertyType !== 'All') {
        if (activeFilters.propertyType === 'Residential') {
          if (p.category !== 'residential') return false;
        } else if (activeFilters.propertyType === 'Flat') {
          if (!['Apartment', 'Studio Apartment', 'Penthouse'].includes(p.subType)) return false;
        } else if (activeFilters.propertyType === 'House') {
          if (!['Villa', 'Duplex', 'Luxury Villa'].includes(p.subType)) return false;
        } else if (activeFilters.propertyType === 'Land') {
          if (p.category !== 'land') return false;
        } else if (activeFilters.propertyType === 'Commercial') {
          if (p.category !== 'commercial') return false;
        } else if (activeFilters.propertyType === 'PG') {
          if (p.category !== 'rental') return false;
        }
      }
      if (activeFilters.subType && activeFilters.subType !== 'All') {
        const stFilter = activeFilters.subType.toLowerCase();
        const propSt = (p.subType || '').toLowerCase();
        if (stFilter === 'pg') {
          if (!propSt.includes('pg')) return false;
        } else if (!propSt.includes(stFilter)) {
          return false;
        }
      }
      if (qLower) {
        const hay = `${p.title} ${p.locality} ${p.city} ${p.subType} ${p.description}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      if (cityLower && !p.city.toLowerCase().includes(cityLower)) return false;
      if (locLower && !p.locality.toLowerCase().includes(locLower)) return false;
      if (activeFilters.minPrice && p.price < Number(activeFilters.minPrice)) return false;
      if (activeFilters.maxPrice && p.price > Number(activeFilters.maxPrice)) return false;
      if (activeFilters.bedrooms && Number(p.bedrooms || 0) < Number(activeFilters.bedrooms)) return false;
      if (activeFilters.bathrooms && Number(p.bathrooms || 0) < Number(activeFilters.bathrooms)) return false;
      if (activeFilters.minArea !== '' && Number(activeFilters.minArea) >= 0 && p.area < Number(activeFilters.minArea)) return false;
      if (activeFilters.maxArea !== '' && Number(activeFilters.maxArea) > 0 && p.area > Number(activeFilters.maxArea)) return false;
      return true;
    });

    if (filters.sort === 'price_asc') matched.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price_desc') matched.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'area_desc') matched.sort((a, b) => b.area - a.area);

    return matched;
  }, [filters, aiParsedBadge]);

  const displayedProperties = usingDemoFallback ? filteredDemoProperties : liveProperties;

  const comparedProperties = useMemo(() => {
    const pool = [...liveProperties, ...DEMO_PROPERTIES.map(normalizeProperty)];
    return compared
      .map((id) => pool.find((p) => p.id === id))
      .filter(Boolean);
  }, [compared, liveProperties]);

  const toggleCompare = (id) => {
    setCompared((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length < 3
          ? [...prev, id]
          : [...prev.slice(1), id]
    );
  };

  const resetAllFilters = () => {
    setFilters({
      q: '',
      city: '',
      location: '',
      listingType: 'All',
      propertyType: 'All',
      subType: 'All',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      minArea: '',
      maxArea: '',
      sort: 'latest',
    });
    setAiParsedBadge(null);
    setPage(1);
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'propertyType' ? { subType: 'All' } : {}),
    }));
    setPage(1);
  };

  const availableSubTypes = SUBTYPE_OPTIONS_BY_TYPE[filters.propertyType] || [];

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.q.trim()) count += 1;
    if (filters.city.trim()) count += 1;
    if (filters.location.trim()) count += 1;
    if (filters.listingType !== 'All') count += 1;
    if (filters.propertyType !== 'All') count += 1;
    if (filters.subType && filters.subType !== 'All') count += 1;
    if (filters.minPrice) count += 1;
    if (filters.maxPrice) count += 1;
    if (filters.bedrooms) count += 1;
    if (filters.bathrooms) count += 1;
    if (filters.minArea) count += 1;
    if (filters.maxArea) count += 1;
    return count;
  }, [filters]);

  const FilterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-surface-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-gold-600" />
          <h2 className="mb-0 text-sm font-extrabold uppercase tracking-wider text-ink-900">
            Refine Search
          </h2>
        </div>
        <button
          type="button"
          onClick={resetAllFilters}
          className="text-xs font-bold text-amberwarm-700 hover:underline"
        >
          Reset All
        </button>
      </div>

      {/* Purpose */}
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-600">
          Listing Purpose
        </label>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-surface-100 p-1">
          {['All', 'Buy', 'Rent'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => updateFilter('listingType', opt)}
              className={`rounded-lg py-1.5 text-xs font-bold transition ${
                filters.listingType === opt
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-ink-600 hover:text-navy-950'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
          Property Type
        </label>
        <select
          value={filters.propertyType}
          onChange={(e) => updateFilter('propertyType', e.target.value)}
          className="eiq-input"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Property Subtype (Dynamic) */}
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
          Property Subtype
        </label>
        <select
          value={filters.subType}
          onChange={(e) => updateFilter('subType', e.target.value)}
          disabled={availableSubTypes.length === 0}
          className="eiq-input disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="All">All Subtypes</option>
          {availableSubTypes.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Location Filters */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-600">
          Location
        </label>
        <input
          type="text"
          placeholder="City (e.g. Indore)"
          value={filters.city}
          onChange={(e) => updateFilter('city', e.target.value)}
          className="eiq-input"
        />
        <input
          type="text"
          placeholder="Locality (e.g. Vijay Nagar)"
          value={filters.location}
          onChange={(e) => updateFilter('location', e.target.value)}
          className="eiq-input"
        />
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
          Budget Range (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="eiq-input"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="eiq-input"
          />
        </div>
      </div>

      {/* Bedrooms & Bathrooms */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Bedrooms
          </label>
          <select
            value={filters.bedrooms}
            onChange={(e) => updateFilter('bedrooms', e.target.value)}
            className="eiq-input"
          >
            <option value="">Any</option>
            <option value="1">1+ BHK</option>
            <option value="2">2+ BHK</option>
            <option value="3">3+ BHK</option>
            <option value="4">4+ BHK</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Bathrooms
          </label>
          <select
            value={filters.bathrooms}
            onChange={(e) => updateFilter('bathrooms', e.target.value)}
            className="eiq-input"
          >
            <option value="">Any</option>
            <option value="1">1+ Bath</option>
            <option value="2">2+ Baths</option>
            <option value="3">3+ Baths</option>
          </select>
        </div>
      </div>

      {/* Area Range */}
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
          Area Range (sq. ft.)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min sq. ft."
            value={filters.minArea}
            onChange={(e) => updateFilter('minArea', e.target.value)}
            className="eiq-input"
          />
          <input
            type="number"
            min="0"
            placeholder="Max sq. ft."
            value={filters.maxArea}
            onChange={(e) => updateFilter('maxArea', e.target.value)}
            className="eiq-input"
          />
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-ivory">
      {/* Bright Luxury Architectural Header */}
      <section className="relative overflow-hidden border-b border-surface-200 bg-white py-10">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-ivory/80 to-ivory" />

        <div className="container relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                Curated Portfolio
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950 sm:text-4xl">
                Find Your Ideal Residence
              </h1>
              <p className="mb-0 mt-1.5 text-sm text-ink-500">
                Filter by locality, budget, BHK, area, or search naturally with EstateIQ AI.
              </p>
            </div>

            <span
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                usingDemoFallback
                  ? 'border-gold-200 bg-gold-50/90 text-amberwarm-700'
                  : 'border-emerald-200 bg-emerald-50/90 text-emerald-700'
              }`}
            >
              {usingDemoFallback
                ? `Sample Portfolio (${displayedProperties.length} listings)`
                : `${totalCount} Live Approved Listings`}
            </span>
          </div>

          {/* Floating Glass Search Bar */}
          <div className="eiq-glass mt-6 rounded-2xl p-2.5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  placeholder='Search city, locality, or try AI: "3 BHK flat in Vijay Nagar under 75 Lakh"'
                  value={filters.q}
                  onChange={(e) => updateFilter('q', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAISmartSearch()}
                  className="eiq-input py-2.5 pl-10 pr-4"
                />
              </div>

              <button
                type="button"
                onClick={handleAISmartSearch}
                className="eiq-btn-gold shrink-0"
              >
                <Sparkles className="h-4 w-4" />
                AI Smart Search
              </button>

              <button
                type="button"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                className="eiq-btn-outline lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-gold-600" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-navy-950 px-1.5 text-[10px] font-bold text-gold-200">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-8">
        <div className="row g-4">
          {/* Desktop Glass Filter Sidebar */}
          <aside className="col-12 col-lg-3">
            <div className={`${showMobileFilters ? 'block' : 'hidden'} lg:block`}>
              <div className="eiq-glass sticky top-24 p-5">
                {FilterSidebarContent}
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(false)}
                  className="eiq-btn-primary mt-5 w-full py-2.5 text-xs lg:hidden"
                >
                  Apply &amp; View Results
                </button>
              </div>
            </div>
          </aside>

          {/* Main Listings Column */}
          <div className="col-12 col-lg-9">
            {/* Toolbar: AI badge + Sort + Grid/List toggle */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-soft">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-ink-600">
                  Showing <span className="text-navy-950">{displayedProperties.length}</span> properties
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 rounded-full border border-surface-200 bg-surface-50 px-2.5 py-1 text-[11px] font-semibold text-ink-700 transition hover:border-gold-400 hover:bg-gold-50 hover:text-navy-950"
                  >
                    <X className="h-3 w-3" />
                    Clear ({activeFilterCount})
                  </button>
                )}
                {aiParsedBadge && Object.keys(aiParsedBadge).length > 0 && (
                  <Badge variant="brand">
                    <Sparkles className="h-3 w-3" />
                    AI: {Object.entries(aiParsedBadge).map(([k, v]) => `${k}=${v}`).join(', ')}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <select
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-semibold text-ink-800 outline-none focus:border-navy-900"
                >
                  <option value="latest">Sort: Latest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="area_desc">Area: Largest First</option>
                </select>

                <div className="hidden items-center rounded-xl border border-surface-200 bg-surface-50 p-0.5 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    title="Grid view"
                    className={`rounded-lg p-1.5 transition ${
                      viewMode === 'grid'
                        ? 'bg-navy-950 text-white shadow-sm'
                        : 'text-ink-500 hover:text-navy-950'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    title="List view"
                    className={`rounded-lg p-1.5 transition ${
                      viewMode === 'list'
                        ? 'bg-navy-950 text-white shadow-sm'
                        : 'text-ink-500 hover:text-navy-950'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Compare Bar */}
            {comparedProperties.length > 0 && (
              <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="mb-0 flex items-center gap-2 text-sm font-bold text-navy-950">
                    <GitCompareArrows className="h-4 w-4 text-gold-600" />
                    Compare Properties ({comparedProperties.length}/3)
                  </h3>
                  <p className="mb-0 mt-0.5 text-xs text-ink-600">
                    {comparedProperties.length < 2
                      ? 'Select at least 2 properties to compare side-by-side.'
                      : 'Ready for AI side-by-side comparison.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompared([])}
                    className="eiq-btn-outline py-1.5 text-xs"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    disabled={comparedProperties.length < 2}
                    onClick={() => setCompareOpen(true)}
                    className="eiq-btn-primary py-1.5 text-xs"
                  >
                    Compare Now
                  </button>
                </div>
              </div>
            )}

            {/* Error State */}
            {errorMsg && (
              <div className="mb-5 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Loading / Grid / Empty States */}
            {loading ? (
              <div className="row g-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="col-12 col-md-6 col-xl-4">
                    <div className="eiq-card overflow-hidden p-4">
                      <div className="h-44 w-full animate-pulse rounded-xl bg-surface-100" />
                      <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-surface-100" />
                      <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-surface-100" />
                      <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-surface-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : displayedProperties.length > 0 ? (
              <>
                <div className="row g-4">
                  {displayedProperties.map((property) => (
                    <div
                      key={property.id}
                      className={
                        viewMode === 'list' ? 'col-12' : 'col-12 col-md-6 col-xl-4'
                      }
                    >
                      <PropertyCard
                        property={property}
                        viewMode={viewMode}
                        isFavourite={favourites.includes(property.id)}
                        isCompared={compared.includes(property.id)}
                        onToggleFavourite={toggleFavourite}
                        onToggleCompare={toggleCompare}
                        onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {!usingDemoFallback && totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="eiq-btn-outline py-2 text-xs"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    <span className="text-sm font-bold text-ink-700">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="eiq-btn-outline py-2 text-xs"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white py-16 px-6 text-center">
                <Building2 className="mx-auto h-12 w-12 text-ink-300" />
                <h3 className="mt-4 text-lg font-bold text-ink-900">No Properties Found</h3>
                <p className="mt-1 text-sm text-ink-500">
                  Try adjusting your search keywords, budget range, or location filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="eiq-btn-primary mt-5 text-xs"
                >
                  <X className="h-3.5 w-3.5" /> Reset All Filters
                </button>
              </div>
            )}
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
