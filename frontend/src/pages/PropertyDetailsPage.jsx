import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import EnquiryForm from '../components/property/EnquiryForm';

import {
    MapPin,
    BedDouble,
    Bath,
    Maximize2,
    ArrowLeft,
    CheckCircle,
    Phone,
    User,
    Home,
    ShieldCheck,
    Building2,
} from 'lucide-react';

export default function PropertyDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const property = DEMO_PROPERTIES.find(
        (item) => item.id === id
    );

    if (!property) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold">Property Not Found</h1>
                <button
                    onClick={() => navigate('/properties')}
                    className="mt-4 rounded-xl bg-brand-600 px-5 py-3 text-white"
                >
                    Back to Properties
                </button>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-surface-50">
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2 font-semibold text-ink-700 hover:text-brand-600"
                >
                    <ArrowLeft size={18} />
                    Back to Properties
                </button>

                {/* Property Image */}
                <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
                    <div className="relative">
                        <img
                            src={property.image}
                            alt={property.title}
                            className="h-[300px] w-full object-cover sm:h-[480px]"
                        />

                        <span className="absolute left-5 top-5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white">
                            For {property.purpose}
                        </span>

                        {property.isFeatured && (
                            <span className="absolute right-5 top-5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-brand-700">
                                Featured
                            </span>
                        )}
                    </div>

                    <div className="p-6 sm:p-8">
                        <p className="text-3xl font-extrabold text-brand-700">
                            {property.priceFormatted}
                        </p>

                        <h1 className="mt-3 text-2xl font-bold text-ink-900 sm:text-3xl">
                            {property.title}
                        </h1>

                        <p className="mt-3 flex items-center gap-2 text-ink-500">
                            <MapPin size={19} />
                            {property.locality}, {property.city}
                        </p>

                        {/* Property Specifications */}
                        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">

                            <div className="rounded-xl bg-surface-50 p-4">
                                <Maximize2 size={22} className="text-brand-600" />
                                <p className="mt-2 font-bold">
                                    {property.area} {property.areaUnit}
                                </p>
                                <p className="text-xs text-ink-500">Area</p>
                            </div>

                            {property.bedrooms > 0 && (
                                <div className="rounded-xl bg-surface-50 p-4">
                                    <BedDouble size={22} className="text-brand-600" />
                                    <p className="mt-2 font-bold">{property.bedrooms} BHK</p>
                                    <p className="text-xs text-ink-500">Bedrooms</p>
                                </div>
                            )}

                            {property.bathrooms > 0 && (
                                <div className="rounded-xl bg-surface-50 p-4">
                                    <Bath size={22} className="text-brand-600" />
                                    <p className="mt-2 font-bold">{property.bathrooms}</p>
                                    <p className="text-xs text-ink-500">Bathrooms</p>
                                </div>
                            )}

                            <div className="rounded-xl bg-surface-50 p-4">
                                <Home size={22} className="text-brand-600" />
                                <p className="mt-2 font-bold">{property.furnishing}</p>
                                <p className="text-xs text-ink-500">Furnishing</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Property Information */}
                <div className="mt-8 space-y-6">

                    {/* Description */}
                    <div className="rounded-2xl bg-white p-6 shadow-soft">
                        <h2 className="text-xl font-bold text-ink-900">
                            About This Property
                        </h2>
                        <p className="mt-4 leading-7 text-ink-600">
                            {property.description}
                        </p>
                    </div>

                    {/* AI Match Insight */}
                    <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6">
                        <h2 className="font-bold text-brand-800">
                            AI Match Insight
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-brand-700">
                            {property.aiMatchReason}
                        </p>
                    </div>

                    {/* Highlights */}
                    <div className="rounded-2xl bg-white p-6 shadow-soft">
                        <h2 className="text-xl font-bold text-ink-900">
                            Property Highlights
                        </h2>

                        <div className="mt-5 space-y-4">
                            {[property.furnishing + ' Furnishing', property.parking, property.nearbyHighlight].filter(Boolean).map((item, index) => (
                                <p key={index} className="flex items-center gap-3 text-ink-600">
                                    <CheckCircle className="shrink-0 text-green-600" size={19} />
                                    {item}
                                </p>
                            ))}
                        </div>
                    </div>

                    {/* Amenities */}
                    <div className="rounded-2xl bg-white p-6 shadow-soft">
                        <h2 className="text-xl font-bold text-ink-900">
                            Amenities & Facilities
                        </h2>

                        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                            {property.amenities?.map((amenity, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 rounded-xl bg-surface-50 p-3 text-sm font-medium text-ink-700"
                                >
                                    <CheckCircle size={17} className="shrink-0 text-green-600" />
                                    {amenity}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Location */}
                    <div className="rounded-2xl bg-white p-6 shadow-soft">
                        <h2 className="text-xl font-bold text-ink-900">
                            Location Details
                        </h2>

                        <div className="mt-5 flex items-start gap-3">
                            <MapPin className="mt-1 shrink-0 text-brand-600" />
                            <div>
                                <p className="font-semibold text-ink-800">
                                    {property.locality}
                                </p>
                                <p className="mt-1 text-sm text-ink-500">
                                    {property.city}, Madhya Pradesh
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Owner Enquiry Form */}
                    <EnquiryForm property={property} />

                    {/* Owner Information */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-brand-100 p-4">
                                <User size={30} className="text-brand-700" />
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-ink-900">
                                    Owner Information
                                </h2>
                                <p className="mt-1 text-sm text-ink-500">
                                    Property Listed By
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-xl bg-surface-50 p-5">
                            <h3 className="text-lg font-bold text-ink-900">
                                {property.ownerName || 'Property Owner'}
                            </h3>
                            <p className="mt-1 text-sm text-ink-500">
                                Property Owner
                            </p>

                            <div className="mt-5 flex items-center gap-2 text-green-700">
                                <ShieldCheck size={21} />
                                <span className="text-sm font-semibold">
                                    {property.approvalStatus === 'Approved'
                                        ? 'Verified & Approved Listing'
                                        : 'Listing Status: Pending Approval'}
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={() => document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth' })}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700"
                            >
                                <Phone size={18} />
                                Contact Owner
                            </button>

                            <button
                                onClick={() => navigate('/properties')}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 font-semibold text-ink-700 hover:bg-surface-50"
                            >
                                <Building2 size={18} />
                                Explore Properties
                            </button>
                        </div>

                        <p className="mt-5 text-center text-xs text-ink-400">
                            EstateIQ – Find Your Perfect Property
                        </p>
                    </div>

                </div>

            </section>
        </main>
    );
}