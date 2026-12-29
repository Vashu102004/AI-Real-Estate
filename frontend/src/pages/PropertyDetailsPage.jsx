import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  Home,
  ShieldCheck,
  Building2,
  Heart,
  ExternalLink,
  Sparkles,
  GitCompareArrows,
  Car,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import EnquiryForm from '../components/property/EnquiryForm';
import PropertyCard from '../components/property/PropertyCard';
import CompareModal from '../components/property/CompareModal';
import Badge from '../components/common/Badge';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { normalizeProperty } from '../utils/propertyMapper';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { favourites, toggleFavourite } = useAuth();

  const [property, setProperty] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [galleryImgError, setGalleryImgError] = useState(false);
  const [liveSimilar, setLiveSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const isMongoId = /^[a-f\d]{24}$/i.test(String(id));
    setActiveImageIdx(0);
    setGalleryImgError(false);

    (async () => {
      try {
        setLoading(true);
        if (isMongoId) {
          const res = await apiRequest(`/properties/${id}`);
          const normalized = normalizeProperty(res.property);
          if (mounted) setProperty(normalized);
          try {
            const simRes = await apiRequest(`/properties?listingType=${encodeURIComponent(normalized.purpose)}&limit=4`);
            const simList = (simRes.properties || [])
              .map(normalizeProperty)
              .filter((p) => p.id !== normalized.id)
              .slice(0, 3);
            if (mounted) setLiveSimilar(simList);
          } catch {
            if (mounted) setLiveSimilar([]);
          }
        } else {
          const demo = DEMO_PROPERTIES.find((item) => item.id === id);
          if (mounted) {
            setProperty(normalizeProperty(demo));
            setLiveSimilar([]);
          }
        }
      } catch {
        const demo = DEMO_PROPERTIES.find((item) => item.id === id);
        if (mounted) {
          setProperty(normalizeProperty(demo));
          setLiveSimilar([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  const similarProperties = useMemo(() => {
    if (!property) return [];
    if (liveSimilar.length > 0) return liveSimilar;
    return DEMO_PROPERTIES.map(normalizeProperty)
      .filter(
        (p) =>
          p.id !== property.id &&
          (p.category === property.category || p.purpose === property.purpose)
      )
      .slice(0, 3);
  }, [property, liveSimilar]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-surface-50">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-gold-500 border-t-navy-950" />
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
          Loading Property Details
        </p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-surface-50 px-4 text-center">
        <Building2 className="h-12 w-12 text-ink-300" />
        <h1 className="mt-4 text-2xl font-extrabold text-ink-900">Property Not Found</h1>
        <p className="mt-1 text-sm text-ink-500">
          The listing you are looking for may have been removed or is unavailable.
        </p>
        <button
          onClick={() => navigate('/properties')}
          className="eiq-btn-primary mt-5"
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
    <main className="min-h-screen bg-white py-8">
      <div className="container">
        {/* Top Action Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-surface-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 shadow-sm transition hover:border-navy-900/30 hover:text-navy-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex items-center gap-2.5">
            {similarProperties.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="eiq-btn-outline py-2 text-xs sm:text-sm"
              >
                <GitCompareArrows className="h-4 w-4 text-gold-600" />
                Compare Similar
              </button>
            )}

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
        </div>

        <div className="row g-4">
          {/* Left Main Column */}
          <div className="col-12 col-lg-8">
            {/* Gallery Card */}
            <div className="eiq-card overflow-hidden">
              <div className="relative bg-navy-950">
                {!galleryImgError && (property.images[activeImageIdx] || property.image) ? (
                  <img
                    src={property.images[activeImageIdx] || property.image}
                    alt={property.title}
                    onError={() => setGalleryImgError(true)}
                    className="h-[300px] w-full object-cover sm:h-[460px]"
                  />
                ) : (
                  <div className="flex h-[300px] w-full flex-col items-center justify-center bg-gradient-to-br from-navy-950 to-navy-900 p-6 text-center sm:h-[460px]">
                    <Building2 className="h-12 w-12 text-gold-400/80" />
                    <p className="mt-3 text-sm font-semibold text-white">Image Unavailable</p>
                    <p className="mt-1 text-xs text-slate-300">{property.subType} • {property.locality}</p>
                  </div>
                )}

                {property.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setGalleryImgError(false);
                        setActiveImageIdx((prev) => (prev - 1 + property.images.length) % property.images.length);
                      }}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-950 shadow-md backdrop-blur-sm transition hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGalleryImgError(false);
                        setActiveImageIdx((prev) => (prev + 1) % property.images.length);
                      }}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-950 shadow-md backdrop-blur-sm transition hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-lg bg-navy-950/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      {activeImageIdx + 1} / {property.images.length}
                    </span>
                  </>
                )}

                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <Badge variant={property.purpose === 'Buy' ? 'navy' : 'gold'}>
                    For {property.purpose}
                  </Badge>
                  <Badge variant="glass">{property.subType}</Badge>
                  {property.isDemo && <Badge variant="amber">Sample/Demo</Badge>}
                </div>

                {property.availabilityStatus && property.availabilityStatus !== 'Available' && (
                  <span className="eiq-glass-badge absolute right-4 top-4 rounded-xl px-3.5 py-1.5 text-xs font-bold text-navy-950">
                    {property.availabilityStatus}
                  </span>
                )}
              </div>

              {property.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto border-b border-surface-100 bg-white p-4">
                  {property.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => {
                        setGalleryImgError(false);
                        setActiveImageIdx(idx);
                      }}
                      className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        activeImageIdx === idx
                          ? 'border-gold-500 shadow-sm'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`View ${idx + 1}`} className="h-16 w-24 object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="mb-0 font-display text-3xl font-extrabold text-navy-950">
                    {property.priceFormatted}
                  </p>
                  {property.area > 0 && (
                    <span className="text-xs font-semibold text-ink-500">
                      ≈ ₹{Math.round(property.price / property.area).toLocaleString('en-IN')} / {property.areaUnit}
                    </span>
                  )}
                </div>

                <h1 className="mt-2.5 text-2xl font-extrabold text-ink-900 sm:text-3xl">
                  {property.title}
                </h1>

                <p className="mb-0 mt-2 flex items-center gap-2 text-sm font-medium text-ink-500">
                  <MapPin className="h-4 w-4 shrink-0 text-gold-600" />
                  {property.locality}, {property.city}
                </p>

                {/* Key Specifications */}
                <div className="row g-3 mt-4">
                  <div className="col-6 col-sm-3">
                    <div className="rounded-xl border border-surface-200 bg-surface-50 p-3.5">
                      <Maximize2 className="h-5 w-5 text-gold-600" />
                      <p className="mb-0 mt-2 text-sm font-bold text-ink-900">
                        {property.area.toLocaleString()} {property.areaUnit}
                      </p>
                      <p className="mb-0 text-xs text-ink-500">Total Area</p>
                    </div>
                  </div>

                  {property.bedrooms > 0 && (
                    <div className="col-6 col-sm-3">
                      <div className="rounded-xl border border-surface-200 bg-surface-50 p-3.5">
                        <BedDouble className="h-5 w-5 text-gold-600" />
                        <p className="mb-0 mt-2 text-sm font-bold text-ink-900">
                          {property.bedrooms} BHK
                        </p>
                        <p className="mb-0 text-xs text-ink-500">Bedrooms</p>
                      </div>
                    </div>
                  )}

                  {property.bathrooms > 0 && (
                    <div className="col-6 col-sm-3">
                      <div className="rounded-xl border border-surface-200 bg-surface-50 p-3.5">
                        <Bath className="h-5 w-5 text-gold-600" />
                        <p className="mb-0 mt-2 text-sm font-bold text-ink-900">
                          {property.bathrooms}
                        </p>
                        <p className="mb-0 text-xs text-ink-500">Bathrooms</p>
                      </div>
                    </div>
                  )}

                  <div className="col-6 col-sm-3">
                    <div className="rounded-xl border border-surface-200 bg-surface-50 p-3.5">
                      <Home className="h-5 w-5 text-gold-600" />
                      <p className="mb-0 mt-2 truncate text-sm font-bold text-ink-900">
                        {property.furnishing}
                      </p>
                      <p className="mb-0 text-xs text-ink-500">Furnishing</p>
                    </div>
                  </div>

                  {property.parking && (
                    <div className="col-6 col-sm-3">
                      <div className="rounded-xl border border-surface-200 bg-surface-50 p-3.5">
                        <Car className="h-5 w-5 text-gold-600" />
                        <p className="mb-0 mt-2 truncate text-sm font-bold text-ink-900">
                          {property.parking}
                        </p>
                        <p className="mb-0 text-xs text-ink-500">Parking</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description & AI Match */}
            <div className="eiq-card mt-4 p-6">
              <h2 className="text-xl font-bold text-ink-900">About This Property</h2>
              <p className="mb-0 mt-3 leading-relaxed text-ink-600">{property.description}</p>

              <div className="mt-5 rounded-2xl border border-gold-200 bg-gold-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-950">
                  <Sparkles className="h-4 w-4 text-gold-600" />
                  AI Match Insight
                </div>
                <p className="mb-0 mt-1.5 text-sm leading-relaxed text-ink-800">
                  {property.aiMatchReason}
                </p>
              </div>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="eiq-card mt-4 p-6">
                <h2 className="text-xl font-bold text-ink-900">Amenities &amp; Facilities</h2>
                <div className="row g-3 mt-2">
                  {property.amenities.map((amenity, index) => (
                    <div key={index} className="col-6 col-sm-4">
                      <div className="flex items-center gap-2 rounded-xl border border-surface-200 bg-surface-50 p-3 text-sm font-medium text-ink-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" />
                        <span className="truncate">{amenity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Google Maps */}
            <div className="eiq-card mt-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="mb-0 text-xl font-bold text-ink-900">Location &amp; Map</h2>
                  <p className="mb-0 mt-1 text-sm text-ink-500">
                    {property.locality}, {property.city}
                  </p>
                </div>
                <a
                  href={mapOpenUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="eiq-btn-outline py-2 text-xs"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5 text-gold-600" />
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
          </div>

          {/* Right Sidebar: Owner Info + Enquiry Form */}
          <div className="col-12 col-lg-4">
            <div className="sticky top-24 space-y-4">
              {/* Owner Glass Card */}
              <div className="eiq-glass p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-gold-400">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="mb-0 text-xs font-bold uppercase tracking-wider text-ink-500">
                      Listed By
                    </p>
                    <h2 className="mb-0 text-lg font-bold text-ink-900">{property.ownerName}</h2>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {property.approvalStatus === 'Approved'
                      ? 'Verified & Approved Listing'
                      : `Listing Status: ${property.approvalStatus}`}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="eiq-btn-primary flex-1 text-xs"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold-400" />
                    Contact Owner
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/properties')}
                    className="eiq-btn-outline text-xs"
                  >
                    Explore
                  </button>
                </div>
              </div>

              {/* Enquiry Form */}
              <EnquiryForm property={property} />
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-14 border-t border-surface-200 pt-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Badge variant="brand">Recommended Alternatives</Badge>
                <h2 className="mt-2 text-2xl font-extrabold text-ink-900">
                  Similar Properties
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/properties')}
                className="text-sm font-bold text-navy-950 hover:text-gold-600"
              >
                View All →
              </button>
            </div>

            <div className="row g-4 mt-3">
              {similarProperties.map((sim) => (
                <div key={sim.id} className="col-12 col-md-6 col-lg-4">
                  <PropertyCard
                    property={sim}
                    isFavourite={favourites.includes(sim.id)}
                    onToggleFavourite={toggleFavourite}
                    onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <CompareModal
        properties={[property, ...similarProperties.slice(0, 2)]}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
      />
    </main>
  );
}
