import React from 'react';
import {
  X,
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  Sparkles,
  Navigation,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import Badge from '../common/Badge';

export default function PropertyPreviewModal({ property, onClose }) {
  if (!property) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-surface-200 bg-white shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-ink-900">
          <img
            src={property.image}
            alt={property.title}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-900 shadow hover:bg-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            <Badge variant={property.purpose === 'Buy' ? 'dark' : 'brand'}>
              {property.purpose}
            </Badge>
            <Badge variant="glass">{property.subType}</Badge>
            {property.isDemo && <Badge variant="amber">Sample/Demo Listing</Badge>}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h3 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                {property.title}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink-500">
                <MapPin className="h-4 w-4 text-brand-600" />
                {property.locality}, {property.city}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-2xl font-extrabold text-brand-700">{property.priceFormatted}</p>
              <p className="text-xs font-medium text-ink-400">Listing Status: {property.approvalStatus}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
              <p className="text-[11px] font-medium text-ink-500">Area</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink-900">
                <Maximize2 className="h-3.5 w-3.5 text-brand-600" />
                {property.area.toLocaleString()} {property.areaUnit}
              </p>
            </div>
            {property.bedrooms && (
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
                <p className="text-[11px] font-medium text-ink-500">Bedrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink-900">
                  <BedDouble className="h-3.5 w-3.5 text-brand-600" />
                  {property.bedrooms} BHK
                </p>
              </div>
            )}
            {property.bathrooms && (
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
                <p className="text-[11px] font-medium text-ink-500">Bathrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink-900">
                  <Bath className="h-3.5 w-3.5 text-brand-600" />
                  {property.bathrooms}
                </p>
              </div>
            )}
            {property.plotLength && property.plotWidth && (
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
                <p className="text-[11px] font-medium text-ink-500">Plot Dimensions</p>
                <p className="mt-1 text-sm font-bold text-ink-900">
                  {property.plotLength} × {property.plotWidth} ft
                </p>
              </div>
            )}
            {property.furnishing && (
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
                <p className="text-[11px] font-medium text-ink-500">Furnishing</p>
                <p className="mt-1 text-sm font-bold text-ink-900">{property.furnishing}</p>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-800">
                <Sparkles className="h-4 w-4 text-brand-600" />
                AI Match Insight (Day 1 UI Preview)
              </div>
              <p className="mt-1.5 text-sm text-ink-800">{property.aiMatchReason}</p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-xs font-medium text-ink-700">
              <Navigation className="h-4 w-4 text-brand-600" />
              <span>{property.nearbyHighlight}</span>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500">Amenities</h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {property.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1.5 rounded-full border border-surface-200 bg-white px-3 py-1 text-xs font-semibold text-ink-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-amberwarm-50 p-3.5 text-xs text-amberwarm-700">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Day 1 UI Preview:</strong> Full property page, live Google Maps pin, nearby Places routes, and owner enquiry forms will be added in Days 2–8.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
