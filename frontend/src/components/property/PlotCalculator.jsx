import React, { useState } from 'react';
import { Ruler, Calculator, ArrowRightLeft } from 'lucide-react';
import Badge from '../common/Badge';

export default function PlotCalculator() {
  const [length, setLength] = useState(50);
  const [width, setWidth] = useState(30);
  const [unit, setUnit] = useState('ft');

  const numericLength = Math.max(0, Number(length) || 0);
  const numericWidth = Math.max(0, Number(width) || 0);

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
    <section id="plot-calculator" className="container pb-16">
      <div className="eiq-card overflow-hidden">
        <div className="row g-0">
          {/* Left explanation + inputs */}
          <div className="col-12 col-lg-7 p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">
                <Calculator className="h-3.5 w-3.5" />
                Deterministic Tool
              </Badge>
              <Badge variant="neutral">Exact Unit Math</Badge>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Plot Size &amp; Unit Converter
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Enter your plot length and width to calculate exact area across sq. ft., sq. yd. (Gaj), sq. m., and acres.
            </p>

            <div className="row g-3 mt-4">
              <div className="col-12 col-sm-4">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-500">
                  Length
                </label>
                <input
                  type="number"
                  min="0"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="eiq-input font-bold"
                />
              </div>

              <div className="col-12 col-sm-4">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-500">
                  Width
                </label>
                <input
                  type="number"
                  min="0"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  className="eiq-input font-bold"
                />
              </div>

              <div className="col-12 col-sm-4">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-500">
                  Input Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="eiq-input font-bold"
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
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-gold-400 hover:bg-gold-50 hover:text-navy-950"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right live results */}
          <div className="col-12 col-lg-5 flex flex-col justify-between bg-navy-950 p-6 text-white sm:p-10">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gold-300">
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="h-4 w-4 text-gold-400" />
                  Calculated Plot Area
                </span>
                <ArrowRightLeft className="h-4 w-4 opacity-70" />
              </div>

              <div className="mt-4">
                <div className="font-display text-4xl font-extrabold tracking-tight text-white">
                  {areaSqFt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  <span className="ml-2 text-lg font-semibold text-gold-400">sq. ft.</span>
                </div>
                <p className="mb-0 mt-1 text-xs text-slate-300">
                  Dimensions: {numericLength} × {numericWidth} {unit}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
                <p className="mb-0 text-[11px] font-medium text-gold-200/80">Sq. Yards / Gaj</p>
                <p className="mb-0 mt-1 text-base font-bold text-white">
                  {areaSqYd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
                <p className="mb-0 text-[11px] font-medium text-gold-200/80">Sq. Meters</p>
                <p className="mb-0 mt-1 text-base font-bold text-white">
                  {areaSqM.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
                <p className="mb-0 text-[11px] font-medium text-gold-200/80">Acres</p>
                <p className="mb-0 mt-1 text-base font-bold text-white">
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
