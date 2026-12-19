import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import PropertyCard from '../components/property/PropertyCard';
import CompareModal from '../components/property/CompareModal';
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
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
    minArea: '',
    sort: 'latest',
  });

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [liveProperties, setLiveProperties] = useState([]);
  const [usingDemoFallback, setUsingDemoFallback] = useState(false);
  const [aiParsedBadge, setAiParsedBadge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [compared, setCompared] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    const paramPurpose = searchParams.get('listingType');
    const paramQ = searchParams.get('q');
    if (paramPurpose || paramQ !== null) {
      setFilters((prev) => ({
        ...prev,
        ...(paramPurpose ? { listingType: paramPurpose } : {}),
        ...(paramQ !== null ? { q: paramQ } : {}),
      }));
      setPage(1);
    }
  }, [searchParams]);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.city.trim()) params.set('city', filters.city.trim());
      if (filters.location.trim()) params.set('location', filters.location.trim());
      if (filters.listingType !== 'All') params.set('listingType', filters.listingType);
      if (filters.propertyType !== 'All') params.set('propertyType', filters.propertyType);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
      if (filters.bathrooms) params.set('bathrooms', filters.bathrooms);
      if (filters.minArea) params.set('minArea', filters.minArea);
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
      if (activeFilters.minArea && p.area < Number(activeFilters.minArea)) return false;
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
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      minArea: '',
      sort: 'latest',
    });
    setAiParsedBadge(null);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-surface-50">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-600">
              Explore Real Estate
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-ink-900 sm:text-4xl">
              Find Your Perfect Property
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              Filter by city, locality, price range, bedrooms, area, or try AI Smart Search.
            </p>
          </div>

          <span
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              usingDemoFallback
                ? 'bg-amber-50 text-amber-700'
                : 'bg-green-50 text-green-700'
            }`}
          >
            {usingDemoFallback ? 'Sample Demo Portfolio' : `${totalCount} Live Approved Listings`}
          </span>
        </div>

        {/* Main Search + Filters Bar */}
        <div className="mb-6 rounded-2xl border border-surface-200 bg-white p-4 shadow-soft space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder='Search city, locality, or try AI: "3 BHK flat in Vijay Nagar under 75 Lakh"'
                value={filters.q}
                onChange={(e) => {
                  setFilters({ ...filters, q: e.target.value });
                  setPage(1);
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleAISmartSearch()}
                className="w-full rounded-xl border border-surface-200 bg-surface-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={handleAISmartSearch}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Sparkles className="h-4 w-4" />
              AI Smart Search
            </button>

            <select
              value={filters.listingType}
              onChange={(e) => {
                setFilters({ ...filters, listingType: e.target.value });
                setPage(1);
              }}
              className="rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm font-semibold text-ink-700 outline-none"
            >
              <option value="All">Buy &amp; Rent</option>
              <option value="Buy">Buy</option>
              <option value="Rent">Rent</option>
            </select>

            <select
              value={filters.propertyType}
              onChange={(e) => {
                setFilters({ ...filters, propertyType: e.target.value });
                setPage(1);
              }}
              className="rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm font-semibold text-ink-700 outline-none"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold text-ink-800 hover:bg-surface-100"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-600" />
              Filters
            </button>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-2 gap-3 border-t border-surface-100 pt-3 sm:grid-cols-3 lg:grid-cols-7">
              <input
                type="text"
                placeholder="City (e.g. Indore)"
                value={filters.city}
                onChange={(e) => {
                  setFilters({ ...filters, city: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500"
              />
              <input
                type="text"
                placeholder="Locality (e.g. Vijay Nagar)"
                value={filters.location}
                onChange={(e) => {
                  setFilters({ ...filters, location: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500"
              />
              <input
                type="number"
                placeholder="Min Price (₹)"
                value={filters.minPrice}
                onChange={(e) => {
                  setFilters({ ...filters, minPrice: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500"
              />
              <input
                type="number"
                placeholder="Max Price (₹)"
                value={filters.maxPrice}
                onChange={(e) => {
                  setFilters({ ...filters, maxPrice: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500"
              />
              <select
                value={filters.bedrooms}
                onChange={(e) => {
                  setFilters({ ...filters, bedrooms: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="">Any Bedrooms</option>
                <option value="1">1+ BHK</option>
                <option value="2">2+ BHK</option>
                <option value="3">3+ BHK</option>
                <option value="4">4+ BHK</option>
              </select>
              <select
                value={filters.bathrooms}
                onChange={(e) => {
                  setFilters({ ...filters, bathrooms: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="">Any Bathrooms</option>
                <option value="1">1+ Bath</option>
                <option value="2">2+ Baths</option>
                <option value="3">3+ Baths</option>
              </select>
              <input
                type="number"
                placeholder="Min Area (sq.ft)"
                value={filters.minArea}
                onChange={(e) => {
                  setFilters({ ...filters, minArea: e.target.value });
                  setPage(1);
                }}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-medium outline-none focus:border-brand-500"
              />
            </div>
          )}

          {/* Sort + Reset row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {aiParsedBadge && Object.keys(aiParsedBadge).length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Extracted: {Object.entries(aiParsedBadge).map(([k, v]) => `${k}=${v}`).join(', ')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-semibold text-ink-700 outline-none"
              >
                <option value="latest">Sort: Latest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: Largest First</option>
              </select>

              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 rounded-xl bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <X className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>

        {/* Compare Bar */}
        {comparedProperties.length > 0 && (
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 font-bold text-brand-900">
                <GitCompareArrows className="h-4 w-4" />
                Compare Properties ({comparedProperties.length}/3)
              </h3>
              <p className="mt-1 text-sm text-brand-700">
                {comparedProperties.length < 2
                  ? 'Select at least 2 properties to compare side-by-side.'
                  : 'Ready for AI side-by-side comparison.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompared([])}
                className="rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-xs font-bold text-brand-800"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={comparedProperties.length < 2}
                onClick={() => setCompareOpen(true)}
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Compare Now
              </button>
            </div>
          </div>
        )}

        {/* Property Cards */}
        {loading ? (
          <div className="rounded-2xl bg-white p-16 text-center text-sm text-ink-500 shadow-soft">
            Loading properties...
          </div>
        ) : displayedProperties.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {displayedProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavourite={favourites.includes(property.id)}
                  isCompared={compared.includes(property.id)}
                  onToggleFavourite={toggleFavourite}
                  onToggleCompare={toggleCompare}
                  onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                />
              ))}
            </div>

            {/* Pagination (for live DB results) */}
            {!usingDemoFallback && totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-surface-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-surface-100 disabled:opacity-50"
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
                  className="inline-flex items-center gap-1 rounded-xl border border-surface-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-surface-100 disabled:opacity-50"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-surface-200 bg-white py-16 text-center">
            <h3 className="text-lg font-bold text-ink-900">No Properties Found</h3>
            <p className="mt-2 text-sm text-ink-500">Try changing your search or filters.</p>
          </div>
        )}
      </section>

      <CompareModal
        properties={comparedProperties}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
      />
    </main>
  );
}
