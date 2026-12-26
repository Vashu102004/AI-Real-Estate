import React, { useEffect, useState } from 'react';
import { Send, User, Mail, Phone, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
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
        success:
          'Demo preview enquiry recorded! Sign in and submit on an approved live listing to notify the property owner in MongoDB.',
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
    <div id="enquiry-form" className="eiq-card p-6">
      <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amberwarm-700">
        Direct Enquiry
      </div>
      <h2 className="mb-0 mt-3 text-xl font-bold text-ink-900">Send Property Enquiry</h2>
      <p className="mb-0 mt-1.5 text-sm text-ink-500">
        Interested in {property.title}? Contact the owner directly.
      </p>

      {status.success && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.success}</span>
        </div>
      )}

      {status.error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Full Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
              className="eiq-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="eiq-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Mobile Number
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              pattern="[0-9]{10}"
              maxLength={10}
              required
              className="eiq-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Your Message
          </label>
          <div className="relative">
            <MessageSquare className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-400" />
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="I am interested in this property..."
              rows={3}
              required
              className="eiq-input resize-none pl-10 pt-3"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="eiq-btn-primary w-full py-3"
        >
          <Send className="h-4 w-4 text-gold-400" />
          {loading ? 'Submitting...' : 'Submit Enquiry'}
        </button>
      </form>
    </div>
  );
}
