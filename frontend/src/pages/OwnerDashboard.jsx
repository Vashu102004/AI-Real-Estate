import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  PlusCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  Eye,
  Tag,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/propertyMapper';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('properties');
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [statsRes, propsRes, enqRes] = await Promise.all([
        apiRequest('/properties/my/stats'),
        apiRequest('/properties/my'),
        apiRequest('/enquiries'),
      ]);
      setStats(statsRes.data);
      setProperties(propsRes.properties || []);
      setEnquiries(enqRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load owner dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAvailabilityChange = async (id, availabilityStatus) => {
    try {
      setBusyId(id);
      const res = await apiRequest(`/properties/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ availabilityStatus }),
      });
      setProperties((prev) =>
        prev.map((p) => (p._id === id ? { ...p, availabilityStatus: res.property.availabilityStatus } : p))
      );
      loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProperty = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This will also remove its enquiries.`)) return;
    try {
      setBusyId(id);
      await apiRequest(`/properties/${id}`, { method: 'DELETE' });
      setProperties((prev) => prev.filter((p) => p._id !== id));
      loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      setBusyId(id);
      await apiRequest(`/enquiries/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
      loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteEnquiry = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      setBusyId(id);
      await apiRequest(`/enquiries/${id}`, { method: 'DELETE' });
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const statusBadge = (status) => {
    if (status === 'Approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
        </span>
      );
    }
    if (status === 'Rejected') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
          <XCircle className="h-3.5 w-3.5" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-bold text-amberwarm-700">
        <Clock className="h-3.5 w-3.5" /> Pending Approval
      </span>
    );
  };

  return (
    <main className="min-h-screen bg-lightbg">
      {/* Bright Luxury Header Banner */}
      <section className="border-b border-surface-200 bg-white/80 py-9 backdrop-blur-md">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                Owner Studio
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950">
                Welcome, {user?.name || 'Owner'}
              </h1>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Manage your listings, track admin approval status, and respond to customer enquiries.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadDashboard}
                disabled={loading}
                className="eiq-btn-outline"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <Link to="/owner/properties/new" className="eiq-btn-gold">
                <PlusCircle className="h-4 w-4" />
                Add Property
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-8">
        {/* Statistics Cards */}
        <div className="row g-3">
          {[
            { label: 'Total Properties', value: stats?.totalProperties ?? properties.length, icon: Building2, accent: 'text-navy-950 bg-navy-50' },
            { label: 'Approved', value: stats?.approvedProperties ?? 0, icon: CheckCircle2, accent: 'text-emerald-600 bg-emerald-50' },
            { label: 'Pending Review', value: stats?.pendingProperties ?? 0, icon: Clock, accent: 'text-amberwarm-700 bg-gold-50' },
            { label: 'Sold / Rented', value: stats?.soldOrRentedProperties ?? 0, icon: Tag, accent: 'text-navy-900 bg-surface-100' },
            { label: 'New Enquiries', value: stats?.newEnquiries ?? 0, icon: MessageSquare, accent: 'text-blue-600 bg-blue-50' },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="col-12 col-sm-6 col-md-4 col-lg">
                <div className="eiq-glass h-full p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="mb-0 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {card.label}
                    </p>
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mb-0 mt-3 font-display text-3xl font-extrabold text-ink-900">
                    {loading ? '...' : card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="row g-4 mt-4">
          {/* Desktop Sidebar / Mobile Navigation */}
          <aside className="col-12 col-lg-3">
            <div className="eiq-card p-3 lg:sticky lg:top-24">
              <p className="mb-2 hidden px-3 text-[11px] font-bold uppercase tracking-wider text-ink-400 lg:block">
                Owner Studio
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('properties')}
                  className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                    activeTab === 'properties'
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'text-ink-600 hover:bg-surface-100 hover:text-navy-950'
                  }`}
                >
                  My Properties ({properties.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                    activeTab === 'enquiries'
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'text-ink-600 hover:bg-surface-100 hover:text-navy-950'
                  }`}
                >
                  Enquiries Received ({enquiries.length})
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="col-12 col-lg-9">
            {error && (
              <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* Properties Tab */}
            {activeTab === 'properties' && (
              <div>
            {loading ? (
              <div className="eiq-card p-12 text-center text-sm text-ink-500">
                Loading your properties...
              </div>
            ) : properties.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <Building2 className="mx-auto h-10 w-10 text-ink-300" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">No properties listed yet</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Add your first property with photos and AI-generated description.
                </p>
                <Link to="/owner/properties/new" className="eiq-btn-primary mt-5">
                  <PlusCircle className="h-4 w-4 text-gold-400" /> Add New Property
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {properties.map((prop) => (
                  <div
                    key={prop._id}
                    className="eiq-card flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <img
                        src={
                          prop.images?.[0] ||
                          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=70'
                        }
                        alt={prop.title}
                        className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-36"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {statusBadge(prop.status)}
                          <span className="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs font-semibold text-ink-700">
                            {prop.listingType} • {prop.propertyType}
                          </span>
                        </div>
                        <h3 className="mb-0 mt-2 text-lg font-bold text-ink-900">{prop.title}</h3>
                        <p className="mb-0 mt-1 flex items-center gap-1 text-xs text-ink-500">
                          <MapPin className="h-3.5 w-3.5 text-gold-600" />
                          {prop.location}, {prop.city || 'Indore'}
                        </p>
                        <p className="mb-0 mt-1.5 text-sm font-extrabold text-navy-950">
                          {formatINR(prop.price, prop.listingType)} • {prop.area} sq. ft.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={prop.availabilityStatus || 'Available'}
                        disabled={busyId === prop._id}
                        onChange={(e) => handleAvailabilityChange(prop._id, e.target.value)}
                        aria-label="Availability status"
                        className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-bold text-ink-800 outline-none focus:border-navy-900"
                      >
                        <option value="Available">Available</option>
                        <option value="Sold">Sold</option>
                        <option value="Rented">Rented</option>
                      </select>

                      {prop.status === 'Approved' && (
                        <Link
                          to={`/properties/${prop._id}`}
                          className="eiq-btn-outline py-2 px-3 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                      )}

                      <Link
                        to={`/owner/properties/${prop._id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gold-200 bg-gold-50 px-3 py-2 text-xs font-bold text-navy-950 hover:bg-gold-100"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-gold-600" /> Edit
                      </Link>

                      <button
                        type="button"
                        disabled={busyId === prop._id}
                        onClick={() => handleDeleteProperty(prop._id, prop.title)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Enquiries Tab */}
        {activeTab === 'enquiries' && (
          <div className="mt-6">
            {enquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <MessageSquare className="mx-auto h-10 w-10 text-ink-300" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">No enquiries received yet</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Once your properties are approved, buyer enquiries will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((enq) => (
                  <div key={enq._id} className="eiq-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="mb-0 text-xs font-bold uppercase tracking-wider text-amberwarm-700">
                          {enq.propertyTitle}
                        </p>
                        <h3 className="mb-0 mt-1 text-lg font-bold text-ink-900">{enq.name}</h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-600">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-gold-600" /> {enq.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-gold-600" /> {enq.phone}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={enq.status || 'New'}
                          disabled={busyId === enq._id}
                          onChange={(e) => handleEnquiryStatus(enq._id, e.target.value)}
                          className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-bold text-ink-800"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          disabled={busyId === enq._id}
                          onClick={() => handleDeleteEnquiry(enq._id)}
                          className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                          title="Delete enquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mb-0 mt-4 rounded-xl bg-surface-50 p-3.5 text-sm text-ink-700">
                      {enq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
          </div>
        </div>
      </div>
    </main>
  );
}
