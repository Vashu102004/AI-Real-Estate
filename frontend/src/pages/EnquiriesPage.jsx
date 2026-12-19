import React, { useEffect, useState } from 'react';
import { MessageSquare, ArrowRight } from 'lucide-react';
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
    <main className="min-h-screen bg-surface-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Enquiry Tracker
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-ink-900">My Enquiries</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Browse Properties <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="mt-8 rounded-2xl bg-white p-12 text-center text-sm text-ink-500">
            Loading enquiries...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl bg-red-50 p-6 text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-ink-300" />
            <h2 className="mt-3 text-lg font-bold text-ink-900">No enquiries sent yet</h2>
            <p className="mt-1 text-sm text-ink-500">
              Visit any property page and submit the enquiry form to contact the owner.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {enquiries.map((enq) => (
              <div key={enq._id} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-ink-900">{enq.propertyTitle}</h2>
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                    {enq.status || 'New'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-600">{enq.message}</p>
                <p className="mt-2 text-xs text-ink-400">
                  Submitted on {new Date(enq.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
