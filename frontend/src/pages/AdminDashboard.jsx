import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  Search,
  BarChart3,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  KeyRound,
  Inbox,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { formatINR } from '../utils/propertyMapper';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('pending');
  const [stats, setStats] = useState(null);
  const [pendingProperties, setPendingProperties] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [statsRes, pendingRes, allPropsRes, usersRes, enquiriesRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/properties/pending'),
        apiRequest('/admin/properties'),
        apiRequest('/admin/users'),
        apiRequest('/enquiries'),
      ]);
      setStats(statsRes.data);
      setPendingProperties(pendingRes.properties || []);
      setAllProperties(allPropsRes.properties || []);
      setUsers(usersRes.users || []);
      setEnquiries(enquiriesRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handlePropertyDecision = async (id, action) => {
    try {
      setBusyId(id);
      await apiRequest(`/admin/properties/${id}/${action}`, { method: 'PUT' });
      await loadAdminData();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProperty = async (id, title) => {
    if (!window.confirm(`Permanently delete "${title}"?`)) return;
    try {
      setBusyId(id);
      await apiRequest(`/admin/properties/${id}`, { method: 'DELETE' });
      await loadAdminData();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateUser = async (id, payload) => {
    try {
      setBusyId(id);
      await apiRequest(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await loadAdminData();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      setBusyId(id);
      await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
      await loadAdminData();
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
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const filteredProperties = allProperties.filter((p) => {
    const matchesStatus = propertyFilter === 'All' || p.status === propertyFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.location || '').toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.trim().toLowerCase();
    return !q || (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const filteredEnquiries = enquiries.filter((e) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      (e.name || '').toLowerCase().includes(q) ||
      (e.email || '').toLowerCase().includes(q) ||
      (e.propertyTitle || '').toLowerCase().includes(q)
    );
  });

  const maxTypeCount = Math.max(1, ...(stats?.propertiesByType || []).map((t) => t.count));

  return (
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              EstateIQ Administration
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-ink-900">
              Admin Control Center
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Approve properties, manage users &amp; owners, monitor enquiries, and review platform analytics.
            </p>
          </div>

          <button
            type="button"
            onClick={loadAdminData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-ink-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-ink-900' },
            { label: 'Total Owners', value: stats?.totalOwners ?? 0, icon: KeyRound, color: 'text-brand-700' },
            { label: 'Total Properties', value: stats?.totalProperties ?? 0, icon: Building2, color: 'text-blue-600' },
            { label: 'Pending Approval', value: stats?.pendingProperties ?? 0, icon: Clock, color: 'text-amber-600' },
            { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: Inbox, color: 'text-emerald-600' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-500">{item.label}</span>
                  <Icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <p className={`mt-3 text-3xl font-extrabold ${item.color}`}>
                  {loading ? '...' : item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-surface-200">
          {[
            { id: 'pending', label: `Pending Approvals (${pendingProperties.length})` },
            { id: 'properties', label: `All Properties (${allProperties.length})` },
            { id: 'users', label: `Manage Users (${users.length})` },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
            { id: 'analytics', label: 'Reports & Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3 text-sm font-bold transition ${
                activeTab === tab.id
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-ink-500 hover:text-ink-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Search bar for Properties / Users / Enquiries */}
        {['properties', 'users', 'enquiries'].includes(activeTab) && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
              />
            </div>

            {activeTab === 'properties' && (
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            )}
          </div>
        )}

        {/* TAB 1: Pending Approvals */}
        {activeTab === 'pending' && (
          <div className="mt-6 space-y-4">
            {pendingProperties.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-green-500" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">All caught up!</h2>
                <p className="mt-1 text-sm text-ink-500">No pending properties waiting for review.</p>
              </div>
            ) : (
              pendingProperties.map((prop) => (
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
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                        Pending Review • {prop.listingType} • {prop.propertyType}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-ink-900">{prop.title}</h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
                        <MapPin className="h-3.5 w-3.5 text-brand-600" />
                        {prop.location}, {prop.city || 'Indore'} • Owner: {prop.owner?.name || 'Owner'} ({prop.owner?.email || ''})
                      </p>
                      <p className="mt-1.5 text-sm font-extrabold text-brand-700">
                        {formatINR(prop.price, prop.listingType)} • {prop.area} sq. ft.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'approve')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'reject')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handleDeleteProperty(prop._id, prop.title)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: All Properties */}
        {activeTab === 'properties' && (
          <div className="mt-6 space-y-4">
            {filteredProperties.map((prop) => (
              <div
                key={prop._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-surface-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        prop.status === 'Approved'
                          ? 'bg-green-50 text-green-700'
                          : prop.status === 'Rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {prop.status}
                    </span>
                    <span className="text-xs font-semibold text-ink-500">
                      {prop.listingType} • {prop.propertyType} • {prop.availabilityStatus || 'Available'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-ink-900">{prop.title}</h3>
                  <p className="mt-0.5 text-xs text-ink-500">
                    {prop.location}, {prop.city || 'Indore'} • {formatINR(prop.price, prop.listingType)} • Owner: {prop.owner?.name || 'N/A'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {prop.status !== 'Approved' && (
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'approve')}
                      className="rounded-xl bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700"
                    >
                      Approve
                    </button>
                  )}
                  {prop.status !== 'Rejected' && (
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'reject')}
                      className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === prop._id}
                    onClick={() => handleDeleteProperty(prop._id, prop.title)}
                    className="rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Manage Users */}
        {activeTab === 'users' && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-surface-200 bg-white shadow-soft">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-surface-200 bg-surface-50 text-xs font-bold uppercase text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-50/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-ink-900">{u.name}</p>
                      <p className="text-xs text-ink-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        disabled={busyId === u._id}
                        onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                        className="rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs font-bold capitalize"
                      >
                        <option value="user">user</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleUpdateUser(u._id, { isActive: u.isActive === false })}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          u.isActive === false
                            ? 'bg-red-50 text-red-700'
                            : 'bg-green-50 text-green-700'
                        }`}
                      >
                        {u.isActive === false ? 'Blocked' : 'Active'}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleDeleteUser(u._id, u.name)}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="mt-6 space-y-4">
            {filteredEnquiries.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center text-sm text-ink-500 shadow-soft">
                No matching enquiries found.
              </div>
            ) : (
              filteredEnquiries.map((enquiry) => (
                <div key={enquiry._id} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                        {enquiry.propertyTitle}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-ink-900">{enquiry.name}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-brand-600" /> {enquiry.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-brand-600" /> {enquiry.phone}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={enquiry.status || 'New'}
                        disabled={busyId === enquiry._id}
                        onChange={(e) => handleEnquiryStatus(enquiry._id, e.target.value)}
                        className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-bold"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                      <button
                        type="button"
                        disabled={busyId === enquiry._id}
                        onClick={() => handleDeleteEnquiry(enquiry._id)}
                        className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 rounded-xl bg-surface-50 p-3 text-sm text-ink-700">
                    {enquiry.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: Reports & Analytics */}
        {activeTab === 'analytics' && stats && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-brand-600" />
                <h2 className="text-lg font-bold text-ink-900">Properties by Category</h2>
              </div>
              <div className="mt-5 space-y-4">
                {(stats.propertiesByType || []).length === 0 ? (
                  <p className="text-sm text-ink-500">No property records yet.</p>
                ) : (
                  stats.propertiesByType.map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs font-bold text-ink-700">
                        <span>{row.label}</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-100">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${Math.round((row.count / maxTypeCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-brand-600" />
                <h2 className="text-lg font-bold text-ink-900">Moderation &amp; Enquiry Funnel</h2>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-xs font-semibold text-green-700">Approved Listings</p>
                  <p className="mt-1 text-2xl font-extrabold text-green-800">{stats.approvedProperties}</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-700">Pending Listings</p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-800">{stats.pendingProperties}</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs font-semibold text-blue-700">Contacted Enquiries</p>
                  <p className="mt-1 text-2xl font-extrabold text-blue-800">{stats.contactedEnquiries}</p>
                </div>
                <div className="rounded-xl bg-surface-100 p-4">
                  <p className="text-xs font-semibold text-ink-600">Closed Enquiries</p>
                  <p className="mt-1 text-2xl font-extrabold text-ink-900">{stats.closedEnquiries}</p>
                </div>
              </div>

              {(stats.topCities || []).length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Top Cities</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {stats.topCities.map((c) => (
                      <span
                        key={c.city}
                        className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs font-semibold text-ink-700"
                      >
                        {c.city}: {c.count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
