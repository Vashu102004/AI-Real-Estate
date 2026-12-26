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
    <main className="min-h-screen bg-lightbg">
      {/* Bright Luxury Header Banner */}
      <section className="border-b border-surface-200 bg-white/80 py-9 backdrop-blur-md">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
                EstateIQ Administration
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950">
                Admin Control Center
              </h1>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Approve properties, manage users &amp; owners, monitor enquiries, and review platform analytics.
              </p>
            </div>

            <button
              type="button"
              onClick={loadAdminData}
              disabled={loading}
              className="eiq-btn-gold"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>
      </section>

      <div className="container py-8">
        {/* KPI Cards */}
        <div className="row g-3">
          {[
            { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, accent: 'text-navy-950 bg-navy-50' },
            { label: 'Total Owners', value: stats?.totalOwners ?? 0, icon: KeyRound, accent: 'text-amberwarm-700 bg-gold-50' },
            { label: 'Total Properties', value: stats?.totalProperties ?? 0, icon: Building2, accent: 'text-blue-600 bg-blue-50' },
            { label: 'Pending Approval', value: stats?.pendingProperties ?? 0, icon: Clock, accent: 'text-amberwarm-700 bg-gold-50' },
            { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: Inbox, accent: 'text-emerald-600 bg-emerald-50' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="col-12 col-sm-6 col-md-4 col-lg">
                <div className="eiq-glass h-full p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      {item.label}
                    </span>
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mb-0 mt-3 font-display text-3xl font-extrabold text-ink-900">
                    {loading ? '...' : item.value}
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
                Admin Console
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {[
                  { id: 'pending', label: `Pending (${pendingProperties.length})` },
                  { id: 'properties', label: `Properties (${allProperties.length})` },
                  { id: 'users', label: `Users (${users.length})` },
                  { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
                  { id: 'analytics', label: 'Reports & Analytics' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                      activeTab === tab.id
                        ? 'bg-navy-950 text-white shadow-sm'
                        : 'text-ink-600 hover:bg-surface-100 hover:text-navy-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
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

            {/* Search bar for Properties / Users / Enquiries */}
            {['properties', 'users', 'enquiries'].includes(activeTab) && (
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search..."
                    className="eiq-input bg-white pl-10"
                  />
                </div>

                {activeTab === 'properties' && (
                  <select
                    value={propertyFilter}
                    onChange={(e) => setPropertyFilter(e.target.value)}
                    className="rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-800 outline-none"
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
              <div className="space-y-4">
            {pendingProperties.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">All caught up!</h2>
                <p className="mt-1 text-sm text-ink-500">No pending properties waiting for review.</p>
              </div>
            ) : (
              pendingProperties.map((prop) => (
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
                      <span className="rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-bold text-amberwarm-700">
                        Pending Review • {prop.listingType} • {prop.propertyType}
                      </span>
                      <h3 className="mb-0 mt-2 text-lg font-bold text-ink-900">{prop.title}</h3>
                      <p className="mb-0 mt-1 flex items-center gap-1 text-xs text-ink-500">
                        <MapPin className="h-3.5 w-3.5 text-gold-600" />
                        {prop.location}, {prop.city || 'Indore'} • Owner: {prop.owner?.name || 'Owner'} ({prop.owner?.email || ''})
                      </p>
                      <p className="mb-0 mt-1.5 text-sm font-extrabold text-navy-950">
                        {formatINR(prop.price, prop.listingType)} • {prop.area} sq. ft.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'approve')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'reject')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gold-50 px-4 py-2 text-xs font-bold text-amberwarm-700 hover:bg-gold-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handleDeleteProperty(prop._id, prop.title)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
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
                className="eiq-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        prop.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : prop.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-gold-50 text-amberwarm-700'
                      }`}
                    >
                      {prop.status}
                    </span>
                    <span className="text-xs font-semibold text-ink-500">
                      {prop.listingType} • {prop.propertyType} • {prop.availabilityStatus || 'Available'}
                    </span>
                  </div>
                  <h3 className="mb-0 mt-1.5 text-base font-bold text-ink-900">{prop.title}</h3>
                  <p className="mb-0 mt-0.5 text-xs text-ink-500">
                    {prop.location}, {prop.city || 'Indore'} • {formatINR(prop.price, prop.listingType)} • Owner: {prop.owner?.name || 'N/A'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {prop.status !== 'Approved' && (
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'approve')}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                  )}
                  {prop.status !== 'Rejected' && (
                    <button
                      type="button"
                      disabled={busyId === prop._id}
                      onClick={() => handlePropertyDecision(prop._id, 'reject')}
                      className="rounded-xl bg-gold-50 px-3 py-1.5 text-xs font-bold text-amberwarm-700 hover:bg-gold-100"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === prop._id}
                    onClick={() => handleDeleteProperty(prop._id, prop.title)}
                    className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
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
          <>
            {/* Mobile User Cards */}
            <div className="d-md-none space-y-3">
              {filteredUsers.map((u) => (
                <div key={u._id} className="eiq-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="mb-0 truncate font-bold text-ink-900">{u.name}</p>
                      <p className="mb-0 truncate text-xs text-ink-500">{u.email}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === u._id}
                      onClick={() => handleUpdateUser(u._id, { isActive: u.isActive === false })}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                        u.isActive === false
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {u.isActive === false ? 'Blocked' : 'Active'}
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-surface-100 pt-3">
                    <select
                      value={u.role}
                      disabled={busyId === u._id}
                      onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                      className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1.5 text-xs font-bold capitalize"
                    >
                      <option value="user">user</option>
                      <option value="owner">owner</option>
                      <option value="admin">admin</option>
                    </select>
                    <button
                      type="button"
                      disabled={busyId === u._id}
                      onClick={() => handleDeleteUser(u._id, u.name)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet/Desktop Table */}
            <div className="eiq-card d-none d-md-block overflow-x-auto">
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
                    <tr key={u._id} className="hover:bg-surface-50/70">
                      <td className="px-5 py-4">
                        <p className="mb-0 font-bold text-ink-900">{u.name}</p>
                        <p className="mb-0 text-xs text-ink-500">{u.email}</p>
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
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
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
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* TAB 4: Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="mt-6 space-y-4">
            {filteredEnquiries.length === 0 ? (
              <div className="eiq-card p-12 text-center text-sm text-ink-500">
                No matching enquiries found.
              </div>
            ) : (
              filteredEnquiries.map((enquiry) => (
                <div key={enquiry._id} className="eiq-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="mb-0 text-xs font-bold uppercase tracking-wider text-amberwarm-700">
                        {enquiry.propertyTitle}
                      </p>
                      <h3 className="mb-0 mt-1 text-base font-bold text-ink-900">{enquiry.name}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-gold-600" /> {enquiry.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-gold-600" /> {enquiry.phone}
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
                        className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mb-0 mt-3 rounded-xl bg-surface-50 p-3 text-sm text-ink-700">
                    {enquiry.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: Reports & Analytics */}
        {activeTab === 'analytics' && stats && (
          <div className="row g-4 mt-2">
            <div className="col-12 col-lg-6">
              <div className="eiq-card h-full p-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-gold-600" />
                  <h2 className="mb-0 text-lg font-bold text-ink-900">Properties by Category</h2>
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
                            className="h-full rounded-full bg-gradient-to-r from-navy-950 to-gold-500"
                            style={{ width: `${Math.round((row.count / maxTypeCount) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="eiq-card h-full p-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-gold-600" />
                  <h2 className="mb-0 text-lg font-bold text-ink-900">Moderation &amp; Enquiry Funnel</h2>
                </div>
                <div className="row g-3 mt-2 text-sm">
                  <div className="col-6">
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/90 p-4 backdrop-blur-sm">
                      <p className="mb-0 text-xs font-semibold text-emerald-700">Approved Listings</p>
                      <p className="mb-0 mt-1 font-display text-2xl font-extrabold text-emerald-800">
                        {stats.approvedProperties}
                      </p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="rounded-xl border border-gold-200/80 bg-gold-50/90 p-4 backdrop-blur-sm">
                      <p className="mb-0 text-xs font-semibold text-amberwarm-700">Pending Listings</p>
                      <p className="mb-0 mt-1 font-display text-2xl font-extrabold text-navy-950">
                        {stats.pendingProperties}
                      </p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="rounded-xl border border-navy-100 bg-navy-50/90 p-4 backdrop-blur-sm">
                      <p className="mb-0 text-xs font-semibold text-navy-900">Contacted Enquiries</p>
                      <p className="mb-0 mt-1 font-display text-2xl font-extrabold text-navy-950">
                        {stats.contactedEnquiries}
                      </p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="rounded-xl border border-surface-200 bg-surface-50 p-4">
                      <p className="mb-0 text-xs font-semibold text-ink-600">Closed Enquiries</p>
                      <p className="mb-0 mt-1 font-display text-2xl font-extrabold text-ink-900">
                        {stats.closedEnquiries}
                      </p>
                    </div>
                  </div>
                </div>

                {(stats.topCities || []).length > 0 && (
                  <div className="mt-6">
                    <p className="mb-0 text-xs font-bold uppercase tracking-wider text-ink-500">
                      Top Cities
                    </p>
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
          </div>
        )}
          </div>
        </div>
      </div>
    </main>
  );
}
