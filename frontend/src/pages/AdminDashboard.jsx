import React, { useEffect, useState } from 'react';
import {
    Users,
    Mail,
    Phone,
    Building2,
    MessageSquare,
    CalendarDays,
    RefreshCw,
    Inbox,
    Search,
    Trash2,
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/enquiries';

export default function AdminDashboard() {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Fetch Enquiries
    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Failed to fetch enquiries.');

            const result = await response.json();
            if (!result.success) throw new Error('Unable to load enquiries.');

            setEnquiries(result.data);
        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);

    // Update Enquiry Status
    const handleStatusChange = async (id, status) => {
        try {
            setUpdatingId(id);

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Status update failed.');
            }

            setEnquiries(prev =>
                prev.map(item =>
                    item._id === id
                        ? { ...item, status: result.data.status }
                        : item
                )
            );
        } catch (err) {
            alert(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    // Delete Enquiry
    const handleDelete = async (id, name) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${name}'s enquiry?`
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(id);

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Delete failed.');
            }

            setEnquiries(prev =>
                prev.filter(item => item._id !== id)
            );

            alert('Enquiry deleted successfully!');
        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    // Search Enquiries
    const filteredEnquiries = enquiries.filter(enquiry => {
        const search = searchTerm.toLowerCase().trim();

        return (
            (enquiry.name || '').toLowerCase().includes(search) ||
            (enquiry.email || '').toLowerCase().includes(search) ||
            (enquiry.phone || '').toLowerCase().includes(search)
        );
    });

    // Format Date
    const formatDate = date => {
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Status Colors
    const getStatusColor = status => {
        switch (status) {
            case 'Contacted':
                return 'bg-blue-50 text-blue-700';
            case 'Closed':
                return 'bg-slate-100 text-slate-700';
            default:
                return 'bg-green-50 text-green-700';
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
                            EstateIQ Administration
                        </p>
                        <h1 className="text-3xl font-bold text-slate-900">
                            Enquiry Dashboard
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Manage and monitor customer property enquiries.
                        </p>
                    </div>

                    <button
                        onClick={fetchEnquiries}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* Dashboard Stats */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="rounded-2xl border bg-white p-6 shadow-sm">
                        <p className="text-sm text-slate-500">Total Enquiries</p>
                        <h2 className="mt-3 text-4xl font-bold text-slate-900">
                            {loading ? '...' : enquiries.length}
                        </h2>
                        <Users className="mt-3 text-blue-600" size={28} />
                    </div>

                    <div className="rounded-2xl border bg-white p-6 shadow-sm">
                        <p className="text-sm text-slate-500">New Enquiries</p>
                        <h2 className="mt-3 text-4xl font-bold text-green-600">
                            {loading ? '...' : enquiries.filter(e => !e.status || e.status === 'New').length}
                        </h2>
                    </div>

                    <div className="rounded-2xl border bg-white p-6 shadow-sm">
                        <p className="text-sm text-slate-500">Closed Enquiries</p>
                        <h2 className="mt-3 text-4xl font-bold text-slate-700">
                            {loading ? '...' : enquiries.filter(e => e.status === 'Closed').length}
                        </h2>
                    </div>
                </div>

                {/* Customer Enquiries */}
                <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

                    <div className="border-b p-6">
                        <h2 className="text-xl font-bold text-slate-900">
                            Customer Enquiries
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Search customers and manage enquiry status.
                        </p>

                        {/* Search */}
                        <div className="relative mt-5 max-w-lg">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Search by name, email or phone..."
                                className="w-full rounded-xl border py-3 pl-12 pr-4 outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="p-6">
                        {loading ? (
                            <div className="py-16 text-center text-slate-500">
                                <RefreshCw className="mx-auto mb-3 animate-spin" size={30} />
                                Loading enquiries...
                            </div>
                        ) : error ? (
                            <div className="rounded-xl bg-red-50 p-6 text-center text-red-600">
                                {error}
                                <button onClick={fetchEnquiries} className="ml-2 underline">
                                    Try Again
                                </button>
                            </div>
                        ) : filteredEnquiries.length === 0 ? (
                            <div className="py-16 text-center">
                                <Inbox size={45} className="mx-auto mb-4 text-slate-300" />
                                <h3 className="text-lg font-semibold text-slate-700">
                                    {searchTerm ? 'No Matching Enquiries' : 'No Enquiries Yet'}
                                </h3>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {filteredEnquiries.map(enquiry => {
                                    const currentStatus = enquiry.status || 'New';

                                    return (
                                        <div
                                            key={enquiry._id}
                                            className="rounded-xl border border-slate-200 p-5 hover:shadow-sm"
                                        >
                                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <h3 className="text-lg font-bold text-slate-900">
                                                        {enquiry.name}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Enquiry ID: {enquiry._id}
                                                    </p>
                                                </div>

                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(currentStatus)}`}>
                                                    {currentStatus}
                                                </span>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                                <div className="flex items-center gap-3">
                                                    <Mail className="text-blue-500" size={19} />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Email</p>
                                                        <p className="break-all text-sm font-medium">
                                                            {enquiry.email}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <Phone className="text-blue-500" size={19} />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Phone</p>
                                                        <p className="text-sm font-medium">
                                                            {enquiry.phone}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <Building2 className="text-blue-500" size={19} />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Property</p>
                                                        <p className="text-sm font-medium">
                                                            {enquiry.propertyTitle}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Customer Message */}
                                            <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                                <div className="mb-2 flex items-center gap-2 text-slate-500">
                                                    <MessageSquare size={17} />
                                                    <span className="text-sm font-semibold">
                                                        Customer Message
                                                    </span>
                                                </div>
                                                <p className="text-sm leading-relaxed text-slate-700">
                                                    {enquiry.message}
                                                </p>
                                            </div>

                                            {/* Status and Delete */}
                                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                                    <CalendarDays size={15} />
                                                    {formatDate(enquiry.createdAt)}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-3">
                                                    <label className="text-sm font-semibold text-slate-600">
                                                        Status:
                                                    </label>

                                                    <select
                                                        value={currentStatus}
                                                        disabled={updatingId === enquiry._id}
                                                        onChange={e => handleStatusChange(enquiry._id, e.target.value)}
                                                        className="rounded-lg border px-3 py-2 text-sm outline-none disabled:opacity-50"
                                                    >
                                                        <option value="New">New</option>
                                                        <option value="Contacted">Contacted</option>
                                                        <option value="Closed">Closed</option>
                                                    </select>

                                                    {updatingId === enquiry._id && (
                                                        <RefreshCw size={16} className="animate-spin text-blue-600" />
                                                    )}

                                                    {/* Delete Button */}
                                                    <button
                                                        onClick={() => handleDelete(enquiry._id, enquiry.name)}
                                                        disabled={deletingId === enquiry._id}
                                                        className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={17} />
                                                        {deletingId === enquiry._id ? 'Deleting...' : 'Delete'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}