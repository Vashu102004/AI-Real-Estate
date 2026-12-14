import React, { useState } from 'react';
import { Ruler, Calculator, ArrowRightLeft } from 'lucide-react';
import Badge from '../common/Badge';

export default function PlotCalculator() {
  const [length, setLength] = useState(50);
  const [width, setWidth] = useState(30);
  const [unit, setUnit] = useState('ft');

  const numericLength = Math.max(0, Number(length) || 0);
  const numericWidth = Math.max(0, Number(width) || 0);

  // Convert input dimensions to sq. ft. first deterministically
  const areaSqFt =
    unit === 'ft'
      ? numericLength * numericWidth
      : unit === 'yd'
        ? numericLength * numericWidth * 9
        : numericLength * numericWidth * 10.7639104;

  const areaSqYd = areaSqFt / 9;
  const areaSqM = areaSqFt / 10.7639104;
  const areaAcres = areaSqFt / 43560;

  return (
    <section id="plot-calculator" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-surface-200 bg-white shadow-soft">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left explanation + inputs */}
          <div className="p-6 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">
                <Calculator className="h-3.5 w-3.5" />
                Deterministic Tool
              </Badge>
              <Badge variant="neutral">Exact Unit Math</Badge>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Plot Size &amp; Unit Converter
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Enter your plot length and width to calculate exact area across sq. ft., sq. yd. (Gaj), sq. m., and acres.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Length
                </label>
                <div className="mt-1.5 relative">
                  <input
                    type="number"
                    min="0"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm font-bold text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Width
                </label>
                <div className="mt-1.5 relative">
                  <input
                    type="number"
                    min="0"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm font-bold text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Input Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm font-bold text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="ft">Feet (ft)</option>
                  <option value="yd">Yards (yd)</option>
                  <option value="m">Meters (m)</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { label: '30 × 50 ft (1,500 sq ft)', l: 50, w: 30, u: 'ft' },
                { label: '20 × 50 ft (1,000 sq ft)', l: 50, w: 20, u: 'ft' },
                { label: '40 × 60 ft (2,400 sq ft)', l: 60, w: 40, u: 'ft' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setLength(preset.l);
                    setWidth(preset.w);
                    setUnit(preset.u);
                  }}
                  className="rounded-lg border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right live results */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-ink-900 via-ink-900 to-brand-900 p-6 text-white sm:p-10 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-teal-300">
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="h-4 w-4" />
                  Calculated Plot Area
                </span>
                <ArrowRightLeft className="h-4 w-4 opacity-70" />
              </div>

              <div className="mt-4">
                <div className="text-4xl font-extrabold tracking-tight">
                  {areaSqFt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  <span className="ml-2 text-lg font-semibold text-teal-300">sq. ft.</span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Dimensions: {numericLength} × {numericWidth} {unit}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-400">Sq. Yards / Gaj</p>
                <p className="mt-1 text-base font-bold text-white">
                  {areaSqYd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-400">Sq. Meters</p>
                <p className="mt-1 text-base font-bold text-white">
                  {areaSqM.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-400">Acres</p>
                <p className="mt-1 text-base font-bold text-white">
                  {areaAcres.toFixed(4)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
