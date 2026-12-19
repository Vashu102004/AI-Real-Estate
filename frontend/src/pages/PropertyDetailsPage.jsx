import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Heart,
  ExternalLink,
} from 'lucide-react';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import EnquiryForm from '../components/property/EnquiryForm';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { normalizeProperty } from '../utils/propertyMapper';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { favourites, toggleFavourite } = useAuth();

  const [property, setProperty] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const isMongoId = /^[a-f\d]{24}$/i.test(String(id));

    (async () => {
      try {
        setLoading(true);
        if (isMongoId) {
          const res = await apiRequest(`/properties/${id}`);
          if (mounted) setProperty(normalizeProperty(res.property));
        } else {
          const demo = DEMO_PROPERTIES.find((item) => item.id === id);
          if (mounted) setProperty(normalizeProperty(demo));
        }
      } catch {
        const demo = DEMO_PROPERTIES.find((item) => item.id === id);
        if (mounted) setProperty(normalizeProperty(demo));
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-ink-500">
        Loading property details...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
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

  const isFav = favourites.includes(property.id);
  const mapQuery =
    property.coordinates?.lat && property.coordinates?.lng
      ? `${property.coordinates.lat},${property.coordinates.lng}`
      : `${property.locality}, ${property.city}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <main className="min-h-screen bg-surface-50">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 font-semibold text-ink-700 hover:text-brand-600"
          >
            <ArrowLeft size={18} />
            Back to Properties
          </button>

          <button
            type="button"
            onClick={() => toggleFavourite(property.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${
              isFav
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-surface-200 bg-white text-ink-700 hover:border-rose-200 hover:text-rose-600'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
            {isFav ? 'Saved' : 'Save Property'}
          </button>
        </div>

        {/* Property Image Gallery */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
          <div className="relative">
            <img
              src={property.images[activeImageIdx] || property.image}
              alt={property.title}
              className="h-[300px] w-full object-cover sm:h-[480px]"
            />

            <span className="absolute left-5 top-5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white">
              For {property.purpose}
            </span>

            {property.availabilityStatus && property.availabilityStatus !== 'Available' && (
              <span className="absolute right-5 top-5 rounded-lg bg-ink-900 px-4 py-2 text-sm font-bold text-white">
                {property.availabilityStatus}
              </span>
            )}
          </div>

          {property.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto border-b border-surface-100 p-4">
              {property.images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    activeImageIdx === idx ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} className="h-16 w-24 object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="p-6 sm:p-8">
            <p className="text-3xl font-extrabold text-brand-700">{property.priceFormatted}</p>

            <h1 className="mt-3 text-2xl font-bold text-ink-900 sm:text-3xl">{property.title}</h1>

            <p className="mt-3 flex items-center gap-2 text-ink-500">
              <MapPin size={19} className="text-brand-600" />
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
          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-ink-900">About This Property</h2>
            <p className="mt-4 leading-7 text-ink-600">{property.description}</p>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6">
            <h2 className="font-bold text-brand-800">AI Match Insight</h2>
            <p className="mt-3 text-sm leading-6 text-brand-700">{property.aiMatchReason}</p>
          </div>

          {property.amenities?.length > 0 && (
            <div className="rounded-2xl bg-white p-6 shadow-soft">
              <h2 className="text-xl font-bold text-ink-900">Amenities &amp; Facilities</h2>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {property.amenities.map((amenity, index) => (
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
          )}

          {/* Google Maps Location */}
          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-ink-900">Location &amp; Google Maps</h2>
                <p className="mt-1 text-sm text-ink-500">
                  {property.locality}, {property.city}
                </p>
              </div>
              <a
                href={mapOpenUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-surface-200">
              <iframe
                title={`Map of ${property.title}`}
                src={mapEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <EnquiryForm property={property} />

          {/* Owner Information */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-brand-100 p-4">
                <User size={30} className="text-brand-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-ink-900">Owner Information</h2>
                <p className="mt-1 text-sm text-ink-500">Property Listed By</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-surface-50 p-5">
              <h3 className="text-lg font-bold text-ink-900">{property.ownerName}</h3>
              <p className="mt-1 text-sm text-ink-500">Property Owner</p>

              <div className="mt-5 flex items-center gap-2 text-green-700">
                <ShieldCheck size={21} />
                <span className="text-sm font-semibold">
                  {property.approvalStatus === 'Approved'
                    ? 'Verified & Approved Listing'
                    : `Listing Status: ${property.approvalStatus}`}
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
          </div>
        </div>
      </section>
    </main>
  );
}
