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
} from 'lucide-react';
import Badge from '../common/Badge';

export default function PropertyCard({
  property,
  isFavourite = false,
  isCompared = false,
  onToggleFavourite,
  onToggleCompare,
  onSelectProperty,
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-elevated">
      {/* Media frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-800 via-slate-900 to-teal-900">
        {!imgError ? (
          <img
            src={property.image}
            alt={property.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-slate-300">
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-300">
              {property.subType}
            </span>
            <span className="mt-1 text-sm font-medium text-white">{property.locality}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-ink-950/20" />

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={property.purpose === 'Buy' ? 'dark' : 'brand'}>
            {property.purpose}
          </Badge>
          {property.isDemo && (
            <Badge variant="glass">Sample/Demo</Badge>
          )}
        </div>

        {/* Top-right quick actions */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare?.(property.id)}
            title="Compare property"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isCompared
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white/90 text-ink-700 hover:bg-white hover:text-brand-700'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite?.(property.id)}
            title={isFavourite ? 'Remove from saved' : 'Save property'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isFavourite
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-white/90 text-ink-700 hover:bg-white hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom-left price overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="text-xl font-extrabold tracking-tight text-white drop-shadow">
              {property.priceFormatted}
            </p>
          </div>
          <span className="rounded-lg bg-ink-950/70 px-2.5 py-1 text-[11px] font-semibold text-slate-100 backdrop-blur-sm">
            {property.subType}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-base font-bold text-ink-900 group-hover:text-brand-700 transition-colors">
          {property.title}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" />
          <span className="truncate">
            {property.locality}, {property.city}
          </span>
        </div>

        {/* Specs bar */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-surface-200/80 bg-surface-50 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-ink-700 font-semibold">
            <Maximize2 className="h-3.5 w-3.5 text-ink-400" />
            <span>
              {property.area.toLocaleString()} {property.areaUnit}
            </span>
          </div>

          {property.bedrooms ? (
            <div className="flex items-center gap-1.5 text-ink-700 font-semibold">
              <BedDouble className="h-3.5 w-3.5 text-ink-400" />
              <span>{property.bedrooms} Beds</span>
            </div>
          ) : property.plotLength && property.plotWidth ? (
            <div className="flex items-center gap-1.5 text-ink-700 font-semibold">
              <span className="text-ink-400">Dim:</span>
              <span>
                {property.plotLength}×{property.plotWidth} ft
              </span>
            </div>
          ) : (
            <div className="text-ink-500 font-medium truncate">
              {property.furnishing || 'Verified Spec'}
            </div>
          )}

          {property.bathrooms ? (
            <div className="flex items-center gap-1.5 text-ink-700 font-semibold">
              <Bath className="h-3.5 w-3.5 text-ink-400" />
              <span>{property.bathrooms} Baths</span>
            </div>
          ) : (
            <div className="text-ink-500 font-medium truncate text-right">
              {property.city}
            </div>
          )}
        </div>

        {/* AI Insight + Nearby route */}
        <div className="mt-3.5 space-y-2">
          <div className="flex items-start gap-2 rounded-xl bg-brand-50/70 px-3 py-2 text-xs text-brand-900">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
            <p className="line-clamp-2 leading-relaxed">{property.aiMatchReason}</p>
          </div>

          <div className="flex items-center justify-between text-xs text-ink-500">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Navigation className="h-3.5 w-3.5 text-brand-600" />
              {property.nearbyHighlight}
            </span>
          </div>
        </div>

        {/* Action */}
        <div className="mt-4 pt-3 border-t border-surface-100 flex items-center justify-between gap-3">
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
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-ink-900 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-brand-700"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
