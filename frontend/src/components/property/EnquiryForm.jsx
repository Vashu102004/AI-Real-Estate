import React, { useEffect, useState } from 'react';
import { Send, User, Mail, Phone, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';

export default function EnquiryForm({ property }) {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: '',
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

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

    const propertyId = property._id || property.id;
    const isMongoId = /^[a-f\d]{24}$/i.test(String(propertyId));

    if (!isMongoId) {
      setStatus({
        success: 'Demo preview enquiry recorded! Sign in and submit on an approved live listing to notify the property owner in MongoDB.',
        error: '',
      });
      setFormData((prev) => ({ ...prev, message: '' }));
      setLoading(false);
      return;
    }

    try {
      await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          propertyId,
          propertyTitle: property.title,
        }),
      });

      setStatus({
        success: 'Your enquiry has been submitted successfully!',
        error: '',
      });

      setFormData((prev) => ({
        ...prev,
        message: '',
      }));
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
    <div id="enquiry-form" className="rounded-2xl bg-white p-6 shadow-soft">
      <h2 className="text-xl font-bold text-ink-900">Send Property Enquiry</h2>

      <p className="mt-2 text-sm text-ink-500">
        Interested in {property.title}? Contact the owner directly.
      </p>

      {status.success && (
        <div
          role="status"
          className="mt-5 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700"
        >
          {status.success}
        </div>
      )}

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
          <label className="mb-2 block text-sm font-semibold">Full Name</label>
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
          <label className="mb-2 block text-sm font-semibold">Email Address</label>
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
          <label className="mb-2 block text-sm font-semibold">Mobile Number</label>
          <div className="flex items-center rounded-xl border px-3">
            <Phone size={18} className="text-gray-400" />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              pattern="[0-9]{10}"
              maxLength={10}
              required
              className="w-full p-3 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Your Message</label>
          <div className="flex items-start rounded-xl border px-3">
            <MessageSquare size={18} className="mt-4 text-gray-400" />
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
