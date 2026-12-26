import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import Logo from '../components/common/Logo';
import AuthSplitLayout from '../components/common/AuthSplitLayout';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      setError('Invalid or missing reset link. Please request a new link.');
      return;
    }

    if (formData.newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (new TextEncoder().encode(formData.newPassword).length > 72) {
      setError('Password must not exceed 72 UTF-8 bytes.');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          newPassword: formData.newPassword,
        }),
      });

      setSuccess(response.message);
      setFormData({
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      maxWidth="max-w-md"
      image="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85"
      headline="Protected Access to Your Luxury Real Estate Portfolio."
      subtext="Set a strong new password to safeguard your saved residences, owner listings, and enquiries."
    >
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="focus:outline-none lg:hidden">
          <Logo size="sm" />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-bold text-amberwarm-700">
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Security Update
        </span>
      </div>

      <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-gold-400">
        <ShieldCheck className="h-6 w-6" />
      </div>

      <h1 className="mt-4 text-2xl font-bold text-ink-900 sm:text-3xl">
        Reset Password
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
        Create a new secure password for your EstateIQ account.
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

      {!token && (
        <div className="mt-5 rounded-xl border border-gold-200 bg-gold-50 p-3.5 text-sm font-medium text-amberwarm-700">
          Reset token is missing. Please request a new password reset link.
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
              New Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    newPassword: e.target.value,
                  })
                }
                placeholder="Enter new password"
                autoComplete="new-password"
                minLength={8}
                required
                className="eiq-input py-3 pl-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:text-navy-950"
                aria-label="Toggle new password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mb-0 mt-1.5 text-xs text-ink-400">Minimum 8 characters.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    confirmPassword: e.target.value,
                  })
                }
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
                className="eiq-input py-3 pl-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:text-navy-950"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="eiq-btn-primary mt-2 w-full py-3"
          >
            {loading ? 'Resetting Password...' : 'Reset Password'}
            {!loading && <ArrowRight className="h-4 w-4 text-gold-400" />}
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-surface-100 pt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-bold text-navy-950 hover:text-gold-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
