import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import PropertyCard from '../components/property/PropertyCard';
import {
    PROPERTY_CATEGORIES,
    DEMO_PROPERTIES,
} from '../data/demoProperties';

export default function PropertiesPage({ favourites, onToggleFavourite }) {

    const navigate = useNavigate();

    const [activeCategory, setActiveCategory] = useState('all');
    const [purpose, setPurpose] = useState('All');
    const [search, setSearch] = useState('');
    const [compared, setCompared] = useState([]);

    const filteredProperties = useMemo(() => {
        return DEMO_PROPERTIES.filter((property) => {

            const matchesCategory =
                activeCategory === 'all' ||
                property.category === activeCategory;

            const matchesPurpose =
                purpose === 'All' || property.purpose === purpose;

            const searchText = search.toLowerCase();

            const matchesSearch =
                property.title.toLowerCase().includes(searchText) ||
                property.locality.toLowerCase().includes(searchText) ||
                property.city.toLowerCase().includes(searchText);

            return matchesCategory && matchesPurpose && matchesSearch;
        });
    }, [activeCategory, purpose, search]);

    const toggleCompare = (id) => {
        setCompared((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : previous.length < 3
                    ? [...previous, id]
                    : previous
        );
    };

    // Navigate to Property Details Page
    const handleSelectProperty = (property) => {
        navigate(`/properties/${property.id}`);
    };

    return (
        <main className="min-h-screen bg-surface-50">
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

                <div className="mb-8">
                    <p className="text-sm font-bold uppercase tracking-widest text-brand-600">
                        Explore Real Estate
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold text-ink-900 sm:text-4xl">
                        Find Your Perfect Property
                    </h1>

                    <p className="mt-3 text-sm text-ink-500">
                        Discover properties across Indore for buying and renting.
                    </p>
                </div>

                {/* Search */}
                <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-surface-200 bg-white p-4 shadow-soft sm:flex-row">

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />

                        <input
                            type="text"
                            placeholder="Search property, locality or city..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-surface-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand-500"
                        />
                    </div>

                    <select
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm font-semibold text-ink-700 outline-none"
                    >
                        <option value="All">Buy & Rent</option>
                        <option value="Buy">Buy</option>
                        <option value="Rent">Rent</option>
                    </select>

                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            setPurpose('All');
                            setActiveCategory('all');
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                        <X className="h-4 w-4" />
                        Reset
                    </button>
                </div>

                {/* Categories */}
                <div className="mb-8">
                    <div className="mb-4 flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 text-brand-600" />

                        <h2 className="font-bold text-ink-900">
                            Browse Categories
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {PROPERTY_CATEGORIES.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => setActiveCategory(category.id)}
                                className={`rounded-xl border px-4 py-3 text-left transition-all ${
                                    activeCategory === category.id
                                        ? 'border-brand-600 bg-brand-50 text-brand-800'
                                        : 'border-surface-200 bg-white text-ink-700 hover:border-brand-300'
                                }`}
                            >
                                <span className="block text-sm font-bold">
                                    {category.label}
                                </span>

                                <span className="mt-1 block text-xs opacity-70">
                                    {category.subtitle}
                                </span>

                                <span className="mt-2 block text-xs font-semibold">
                                    {category.count} Properties
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Compare Bar */}
                {compared.length > 0 && (
                    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h3 className="font-bold text-brand-900">
                                Compare Properties ({compared.length}/3)
                            </h3>

                            <p className="mt-1 text-sm text-brand-700">
                                {compared.length < 2
                                    ? 'Select at least 2 properties to compare.'
                                    : 'Your properties are ready for comparison.'}
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={compared.length < 2}
                            onClick={() => alert('Comparison feature coming soon!')}
                            className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Compare Now
                        </button>
                    </div>
                )}

                {/* Results */}
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-extrabold text-ink-900">
                            Available Properties
                        </h2>

                        <p className="mt-1 text-sm text-ink-500">
                            Showing {filteredProperties.length} properties
                        </p>
                    </div>

                    <span className="rounded-lg bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700">
                        Indore
                    </span>
                </div>

                {/* Property Cards */}
                {filteredProperties.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                        {filteredProperties.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                isFavourite={favourites.includes(property.id)}
                                isCompared={compared.includes(property.id)}
                                onToggleFavourite={onToggleFavourite}
                                onToggleCompare={toggleCompare}
                                onSelectProperty={handleSelectProperty}
                            />
                        ))}

                    </div>
                ) : (
                    <div className="rounded-2xl border border-surface-200 bg-white py-16 text-center">

                        <h3 className="text-lg font-bold text-ink-900">
                            No Properties Found
                        </h3>

                        <p className="mt-2 text-sm text-ink-500">
                            Try changing your search or filters.
                        </p>

                    </div>
                )}

            </section>
        </main>
    );
}