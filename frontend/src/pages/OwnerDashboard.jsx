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
        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
        </span>
      );
    }
    if (status === 'Rejected') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
          <XCircle className="h-3.5 w-3.5" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
        <Clock className="h-3.5 w-3.5" /> Pending Approval
      </span>
    );
  };

  return (
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Owner Studio
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-ink-900">
              Welcome, {user?.name || 'Owner'}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Manage your listings, track admin approval status, and respond to customer enquiries.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/owner/properties/new"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <PlusCircle className="h-4 w-4" />
              Add Property
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: 'Total Properties', value: stats?.totalProperties ?? properties.length, icon: Building2, color: 'text-ink-900' },
            { label: 'Approved', value: stats?.approvedProperties ?? 0, icon: CheckCircle2, color: 'text-green-600' },
            { label: 'Pending Review', value: stats?.pendingProperties ?? 0, icon: Clock, color: 'text-amber-600' },
            { label: 'Sold / Rented', value: stats?.soldOrRentedProperties ?? 0, icon: Tag, color: 'text-brand-700' },
            { label: 'New Enquiries', value: stats?.newEnquiries ?? 0, icon: MessageSquare, color: 'text-blue-600' },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink-500">{card.label}</p>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
                <p className={`mt-3 text-3xl font-extrabold ${card.color}`}>
                  {loading ? '...' : card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 border-b border-surface-200">
          <button
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`border-b-2 px-4 py-3 text-sm font-bold transition ${
              activeTab === 'properties'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            My Properties ({properties.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`border-b-2 px-4 py-3 text-sm font-bold transition ${
              activeTab === 'enquiries'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            Enquiries Received ({enquiries.length})
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <div className="mt-6">
            {loading ? (
              <div className="rounded-2xl bg-white p-12 text-center text-sm text-ink-500 shadow-soft">
                Loading your properties...
              </div>
            ) : properties.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <Building2 className="mx-auto h-10 w-10 text-ink-300" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">No properties listed yet</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Add your first property with photos and AI-generated description.
                </p>
                <Link
                  to="/owner/properties/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                >
                  <PlusCircle className="h-4 w-4" /> Add New Property
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {properties.map((prop) => (
                  <div
                    key={prop._id}
                    className="flex flex-col justify-between gap-5 rounded-2xl border border-surface-200 bg-white p-5 shadow-soft lg:flex-row lg:items-center"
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
                        <h3 className="mt-2 text-lg font-bold text-ink-900">{prop.title}</h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
                          <MapPin className="h-3.5 w-3.5 text-brand-600" />
                          {prop.location}, {prop.city || 'Indore'}
                        </p>
                        <p className="mt-1.5 text-sm font-extrabold text-brand-700">
                          {formatINR(prop.price, prop.listingType)} • {prop.area} sq. ft.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={prop.availabilityStatus || 'Available'}
                        disabled={busyId === prop._id}
                        onChange={(e) => handleAvailabilityChange(prop._id, e.target.value)}
                        aria-label="Availability status"
                        className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-bold text-ink-800 outline-none focus:border-brand-500"
                      >
                        <option value="Available">Available</option>
                        <option value="Sold">Sold</option>
                        <option value="Rented">Rented</option>
                      </select>

                      {prop.status === 'Approved' && (
                        <Link
                          to={`/properties/${prop._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-100"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                      )}

                      <Link
                        to={`/owner/properties/${prop._id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Link>

                      <button
                        type="button"
                        disabled={busyId === prop._id}
                        onClick={() => handleDeleteProperty(prop._id, prop.title)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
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
                  <div
                    key={enq._id}
                    className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                          {enq.propertyTitle}
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-ink-900">{enq.name}</h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-600">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-brand-600" /> {enq.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-brand-600" /> {enq.phone}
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
                          className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          title="Delete enquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-4 rounded-xl bg-surface-50 p-3.5 text-sm text-ink-700">
                      {enq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
