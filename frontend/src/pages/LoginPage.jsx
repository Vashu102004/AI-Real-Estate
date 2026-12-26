import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/common/Logo';
import AuthSplitLayout from '../components/common/AuthSplitLayout';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      const userData = await login(formData.email.trim(), formData.password);

      const redirectTarget = location.state?.from;
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else if (userData?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (userData?.role === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout maxWidth="max-w-md">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="focus:outline-none lg:hidden">
          <Logo size="sm" />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-bold text-amberwarm-700">
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Portal Access
        </span>
      </div>

      <h1 className="mt-5 text-2xl font-bold text-ink-900 sm:text-3xl">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        Sign in to access your Buyer, Owner, or Admin dashboard.
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com"
              required
              className="eiq-input py-3 pl-10 pr-4"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-600">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-bold text-amberwarm-700 hover:text-navy-950 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter your password"
              required
              className="eiq-input py-3 pl-10 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:text-navy-950"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="eiq-btn-primary mt-2 w-full py-3"
        >
          {loading ? 'Signing in...' : 'Sign In'}
          {!loading && <ArrowRight className="h-4 w-4 text-gold-400" />}
        </button>
      </form>

      <p className="mb-0 mt-6 border-t border-surface-100 pt-5 text-center text-sm text-ink-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-navy-950 hover:text-gold-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
