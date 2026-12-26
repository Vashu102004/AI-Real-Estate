import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import { normalizeProperty } from '../utils/propertyMapper';
import PropertyCard from '../components/property/PropertyCard';

export default function FavouritesPage() {
  const { isAuthenticated, favourites, toggleFavourite } = useAuth();
  const navigate = useNavigate();
  const [dbFavourites, setDbFavourites] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setDbFavourites([]);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await apiRequest('/users/favourites');
        if (mounted) {
          setDbFavourites((res.properties || []).map(normalizeProperty));
        }
      } catch {
        // Ignore if unreachable
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, favourites]);

  const demoSaved = DEMO_PROPERTIES.filter((p) => favourites.includes(p.id)).map(normalizeProperty);
  const combined = [
    ...dbFavourites,
    ...demoSaved.filter((d) => !dbFavourites.some((db) => db.id === d.id)),
  ];

  return (
    <main className="min-h-screen bg-ivory">
      <section className="border-b border-surface-200 bg-white/80 py-9 backdrop-blur-md">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                Saved Collection
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950">
                Favourite Properties ({combined.length})
              </h1>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Your shortlisted properties for quick review and comparison.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="eiq-btn-gold"
            >
              Explore More
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="container py-8">
        {loading ? (
          <div className="eiq-card p-12 text-center text-sm text-ink-500">
            Loading saved properties...
          </div>
        ) : combined.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-14 text-center">
            <Heart className="mx-auto h-12 w-12 text-ink-300" />
            <h2 className="mt-4 text-lg font-bold text-ink-900">No saved properties yet</h2>
            <p className="mt-1 text-sm text-ink-500">
              Tap the heart icon on any listing to save and compare it later.
            </p>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="eiq-btn-primary mt-5 text-xs"
            >
              Browse Properties
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {combined.map((prop) => (
              <div key={prop.id} className="col-12 col-md-6 col-lg-4">
                <PropertyCard
                  property={prop}
                  isFavourite={favourites.includes(prop.id)}
                  onToggleFavourite={toggleFavourite}
                  onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
