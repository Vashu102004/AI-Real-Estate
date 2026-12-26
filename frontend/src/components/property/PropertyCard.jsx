import React, { useState } from 'react';
import {
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  Heart,
  Sparkles,
  Navigation,
  ArrowUpRight,
  GitCompareArrows,
  Building2,
} from 'lucide-react';
import Badge from '../common/Badge';

export default function PropertyCard({
  property,
  isFavourite = false,
  isCompared = false,
  onToggleFavourite,
  onToggleCompare,
  onSelectProperty,
  viewMode = 'grid',
}) {
  const [imgError, setImgError] = useState(false);

  const isList = viewMode === 'list';

  return (
    <article
      className={`group flex overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400/70 hover:shadow-elevated ${
        isList ? 'flex-col md:flex-row' : 'h-full flex-col'
      }`}
    >
      {/* Media frame */}
      <div
        className={`relative overflow-hidden bg-navy-950 ${
          isList ? 'aspect-[16/10] w-full shrink-0 md:aspect-auto md:w-72 lg:w-80' : 'aspect-[16/10] w-full'
        }`}
      >
        {!imgError && property.image ? (
          <img
            src={property.image}
            alt={property.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-[180px] w-full flex-col items-center justify-center bg-gradient-to-br from-navy-950 to-navy-900 p-4 text-center">
            <Building2 className="h-8 w-8 text-gold-400/80" />
            <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-gold-300">
              {property.subType}
            </span>
            <span className="mt-0.5 text-sm font-medium text-white">{property.locality}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-navy-950/25" />

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={property.purpose === 'Buy' ? 'navy' : 'gold'}>
            {property.purpose}
          </Badge>
          {property.isDemo && <Badge variant="glass">Sample/Demo</Badge>}
        </div>

        {/* Top-right quick actions */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(property.id);
              }}
              title="Compare property"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
                isCompared
                  ? 'bg-gold-500 text-navy-950 shadow-sm'
                  : 'bg-white/95 text-navy-950 hover:bg-white hover:text-gold-600'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavourite?.(property.id);
            }}
            title={isFavourite ? 'Remove from saved' : 'Save property'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isFavourite
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-white/95 text-navy-950 hover:bg-white hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom-left price overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <p className="mb-0 font-display text-xl font-bold tracking-tight text-white drop-shadow">
            {property.priceFormatted}
          </p>
          <span className="rounded-lg border border-white/35 bg-navy-950/60 px-2.5 py-1 text-[11px] font-semibold text-gold-200 backdrop-blur-md">
            {property.subType}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="mb-0 line-clamp-1 font-display text-base font-bold text-ink-900 transition-colors group-hover:text-navy-900">
            {property.title}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-600" />
            <span className="truncate">
              {property.locality}, {property.city}
            </span>
          </div>

          {/* Specs bar */}
          <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl border border-surface-200/80 bg-surface-50 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-ink-800">
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-gold-600" />
              <span className="truncate">
                {property.area.toLocaleString()} {property.areaUnit}
              </span>
            </div>

            {property.bedrooms ? (
              <div className="flex items-center gap-1.5 font-semibold text-ink-800">
                <BedDouble className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                <span className="truncate">{property.bedrooms} Beds</span>
              </div>
            ) : property.plotLength && property.plotWidth ? (
              <div className="flex items-center gap-1 font-semibold text-ink-800">
                <span className="text-ink-400">Dim:</span>
                <span>
                  {property.plotLength}×{property.plotWidth} ft
                </span>
              </div>
            ) : (
              <div className="truncate font-medium text-ink-500">
                {property.furnishing || 'Verified'}
              </div>
            )}

            {property.bathrooms ? (
              <div className="flex items-center gap-1.5 font-semibold text-ink-800">
                <Bath className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                <span className="truncate">{property.bathrooms} Baths</span>
              </div>
            ) : (
              <div className="truncate text-right font-medium text-ink-500">
                {property.city}
              </div>
            )}
          </div>

          {/* AI Insight + Nearby */}
          <div className="mt-3.5 space-y-2">
            <div className="flex items-start gap-2 rounded-xl border border-gold-200/70 bg-gold-50/70 px-3 py-2 text-xs text-ink-800">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
              <p className="mb-0 line-clamp-2 leading-relaxed">{property.aiMatchReason}</p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-500">
              <Navigation className="h-3.5 w-3.5 shrink-0 text-gold-600" />
              <span className="truncate">{property.nearbyHighlight}</span>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-surface-100 pt-3.5">
          <div className="flex flex-wrap gap-1">
            {property.amenities.slice(0, 2).map((item) => (
              <span
                key={item}
                className="rounded-md bg-surface-100 px-2 py-0.5 text-[11px] font-medium text-ink-600"
              >
                {item}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onSelectProperty?.(property)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-navy-950 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-navy-900"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5 text-gold-400" />
          </button>
        </div>
      </div>
    </article>
  );
}
