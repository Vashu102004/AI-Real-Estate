import React, { useState } from 'react';
import { Send, User, Mail, Phone, MessageSquare } from 'lucide-react';

export default function EnquiryForm({ property }) {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
    });

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({
        success: '',
        error: '',
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setStatus({ success: '', error: '' });

        try {
            const response = await fetch(
                'http://localhost:5000/api/enquiries',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...formData,
                        propertyId: property.id,
                        propertyTitle: property.title,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Something went wrong');
            }

            setStatus({
                success: 'Your enquiry has been submitted successfully!',
                error: '',
            });

            setFormData({
                name: '',
                email: '',
                phone: '',
                message: '',
            });

        } catch (error) {
            setStatus({
                success: '',
                error: error.message || 'Failed to submit enquiry.',
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            id="enquiry-form"
            className="rounded-2xl bg-white p-6 shadow-soft"
        >
            <h2 className="text-xl font-bold text-ink-900">
                Send Property Enquiry
            </h2>

            <p className="mt-2 text-sm text-ink-500">
                Interested in {property.title}? Contact the owner.
            </p>

            {/* Success Message */}
            {status.success && (
                <div
                    role="status"
                    className="mt-5 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700"
                >
                    {status.success}
                </div>
            )}

            {/* Error Message */}
            {status.error && (
                <div
                    role="alert"
                    className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700"
                >
                    {status.error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        Full Name
                    </label>

                    <div className="flex items-center rounded-xl border px-3">
                        <User size={18} className="text-gray-400" />

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                            className="w-full p-3 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        Email Address
                    </label>

                    <div className="flex items-center rounded-xl border px-3">
                        <Mail size={18} className="text-gray-400" />

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            className="w-full p-3 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        Mobile Number
                    </label>

                    <div className="flex items-center rounded-xl border px-3">
                        <Phone size={18} className="text-gray-400" />

                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Enter mobile number"
                            pattern="[0-9]{10}"
                            maxLength={10}
                            required
                            className="w-full p-3 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        Your Message
                    </label>

                    <div className="flex items-start rounded-xl border px-3">
                        <MessageSquare
                            size={18}
                            className="mt-4 text-gray-400"
                        />

                        <textarea
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="I am interested in this property..."
                            rows={4}
                            required
                            className="w-full resize-none p-3 outline-none"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Send size={18} />

                    {loading ? 'Submitting...' : 'Submit Enquiry'}
                </button>

            </form>
        </div>
    );
}