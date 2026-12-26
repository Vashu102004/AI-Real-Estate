import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/api';
import Logo from '../components/common/Logo';
import AuthSplitLayout from '../components/common/AuthSplitLayout';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      setLoading(true);
      const response = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
        }),
      });
      setSuccess(response.message);
    } catch (err) {
      setError(err.message || 'Unable to process your request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      maxWidth="max-w-md"
      image="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85"
      headline="Secure Account Recovery for Your Portfolio."
      subtext="Reset your password safely and return to managing your saved residences and enquiries."
    >
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="focus:outline-none lg:hidden">
          <Logo size="sm" />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-bold text-amberwarm-700">
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Account Recovery
        </span>
      </div>

        <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-gold-400">
          <Mail className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink-900 sm:text-3xl">
          Forgot Password?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Enter your registered email address. We will send you a secure password reset link.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="eiq-input py-3 pl-10 pr-4"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="eiq-btn-primary w-full py-3"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            {!loading && <ArrowRight className="h-4 w-4 text-gold-400" />}
          </button>
        </form>

      <div className="mt-7 border-t border-surface-100 pt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-bold text-navy-950 hover:text-gold-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
