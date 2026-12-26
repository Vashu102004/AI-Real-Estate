import React, { useEffect, useState } from 'react';
import { MessageSquare, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await apiRequest('/enquiries/my');
        if (mounted) setEnquiries(res.data || []);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-ivory">
      <section className="border-b border-surface-200 bg-white/80 py-9 backdrop-blur-md">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                Enquiry Tracker
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950">My Enquiries</h1>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Track all property enquiries you have submitted to owners.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="eiq-btn-gold"
            >
              Browse Properties <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="container py-8" style={{ maxWidth: '960px' }}>
        {loading ? (
          <div className="eiq-card p-12 text-center text-sm text-ink-500">
            Loading enquiries...
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-ink-300" />
            <h2 className="mt-3 text-lg font-bold text-ink-900">No enquiries sent yet</h2>
            <p className="mt-1 text-sm text-ink-500">
              Visit any property page and submit the enquiry form to contact the owner.
            </p>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="eiq-btn-primary mt-5 text-xs"
            >
              Explore Properties
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => {
              const statusClass =
                enq.status === 'Closed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : enq.status === 'Contacted'
                    ? 'border-navy-100 bg-navy-50 text-navy-950'
                    : 'border-gold-200 bg-gold-50 text-amberwarm-700';
              return (
                <div key={enq._id} className="eiq-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="mb-0 text-lg font-bold text-ink-900">{enq.propertyTitle}</h2>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass}`}>
                      {enq.status || 'New'}
                    </span>
                  </div>
                  <p className="mb-0 mt-2 text-sm leading-relaxed text-ink-600">{enq.message}</p>
                  <p className="mb-0 mt-2.5 text-xs text-ink-400">
                    Submitted on {new Date(enq.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
