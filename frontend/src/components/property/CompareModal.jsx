import React, { useEffect, useState } from 'react';
import { X, Sparkles, GitCompareArrows, Check } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function CompareModal({ properties = [], isOpen, onClose }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || properties.length < 2) return;
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const res = await apiRequest('/ai/compare', {
          method: 'POST',
          body: JSON.stringify({ properties }),
        });
        if (mounted) setResult(res);
      } catch (err) {
        if (mounted) setError(err.message || 'Comparison failed.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isOpen, properties]);

  if (!isOpen) return null;

  const rows = result?.comparison || properties;
  const highlights = result?.highlights || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-surface-200 bg-white p-6 shadow-elevated sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-ink-900">AI Property Comparison</h2>
              <p className="text-xs text-ink-500">
                Side-by-side comparison grounded in verified listing specs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-400 hover:bg-surface-100 hover:text-ink-900"
            aria-label="Close comparison"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* AI Summary */}
        <div className="mt-5 rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-800">
            <Sparkles className="h-4 w-4 text-brand-600" />
            AI Comparison Verdict
          </div>
          {loading ? (
            <p className="mt-2 text-sm text-brand-700">Analyzing specifications and price per sq. ft...</p>
          ) : error ? (
            <p className="mt-2 text-sm text-red-700">{error}</p>
          ) : (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-brand-900">
              {result?.summary}
            </p>
          )}
        </div>

        {/* Side-by-Side Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-surface-200">
                <th className="py-3 pr-4 text-xs font-bold uppercase text-ink-400">Metric</th>
                {rows.map((item) => (
                  <th key={item.id || item._id} className="px-4 py-3 font-bold text-ink-900">
                    <div className="line-clamp-2">{item.title}</div>
                    {highlights.lowestPriceId === (item.id || item._id) && (
                      <span className="mt-1 inline-block rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">
                        Best Budget
                      </span>
                    )}
                    {highlights.largestAreaId === (item.id || item._id) && (
                      <span className="ml-1 mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        Largest Area
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Price</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 font-extrabold text-brand-700">
                    {item.priceFormatted}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Price / Sq. Ft.</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 font-semibold text-ink-800">
                    {item.pricePerSqFt
                      ? `₹${item.pricePerSqFt.toLocaleString('en-IN')}`
                      : item.area
                        ? `₹${Math.round(item.price / item.area).toLocaleString('en-IN')}`
                        : 'N/A'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Area</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 text-ink-800">
                    {Number(item.area || 0).toLocaleString('en-IN')} sq. ft.
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Type &amp; Purpose</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 text-ink-800">
                    {item.propertyType || item.subType} • {item.listingType || item.purpose}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Location</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 text-ink-800">
                    {item.location || item.locality}, {item.city || 'Indore'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Bed / Bath</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 text-ink-800">
                    {item.bedrooms || 0} Beds • {item.bathrooms || 0} Baths
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Furnishing</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3 text-ink-800">
                    {item.furnishing || 'Not specified'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink-500">Amenities</td>
                {rows.map((item) => (
                  <td key={item.id || item._id} className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(item.amenities || []).slice(0, 5).map((am) => (
                        <span
                          key={am}
                          className="inline-flex items-center gap-1 rounded-md bg-surface-100 px-2 py-0.5 text-xs text-ink-700"
                        >
                          <Check className="h-3 w-3 text-brand-600" />
                          {am}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
