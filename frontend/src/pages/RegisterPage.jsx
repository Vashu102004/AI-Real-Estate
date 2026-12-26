import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  UserCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/common/Logo';
import AuthSplitLayout from '../components/common/AuthSplitLayout';

export default function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'user';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });

      setSuccess('Account created! Signing you in...');
      const loggedInUser = await login(formData.email.trim(), formData.password);

      if (loggedInUser?.role === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      maxWidth="max-w-lg"
      image="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85"
      headline="Join India’s Intelligent Luxury Property Network."
      subtext="Register as a Buyer or Property Owner to save favourites, compare listings, and manage enquiries."
    >
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="focus:outline-none lg:hidden">
          <Logo size="sm" />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-bold text-amberwarm-700">
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Create Account
        </span>
      </div>

      <h1 className="mt-5 text-2xl font-bold text-ink-900 sm:text-3xl">
        Create your EstateIQ account
      </h1>
        <p className="mt-1.5 text-sm text-ink-500">
          Choose your role to browse properties or list your own real estate.
        </p>

        {/* Role Selector */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              id: 'user',
              label: 'Buyer / Tenant',
              sub: 'Browse, save & enquire',
              icon: UserCheck,
            },
            {
              id: 'owner',
              label: 'Property Owner',
              sub: 'List & manage properties',
              icon: KeyRound,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = formData.role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFormData({ ...formData, role: item.id })}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-navy-950 bg-gold-50/70 ring-2 ring-gold-500/30'
                    : 'border-surface-200 bg-surface-50 hover:border-gold-400'
                }`}
              >
                <div
                  className={`mt-0.5 rounded-xl p-2 ${
                    active ? 'bg-navy-950 text-gold-400' : 'bg-white text-ink-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="mb-0 text-sm font-bold text-ink-900">{item.label}</p>
                  <p className="mb-0 text-[11px] text-ink-500">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your full name"
                required
                className="eiq-input py-3 pl-10 pr-4"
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
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                required
                className="eiq-input py-3 pl-10 pr-4"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 6 chars"
                  required
                  className="eiq-input py-3 pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-navy-950"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  required
                  className="eiq-input py-3 pl-10 pr-4"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="eiq-btn-primary mt-2 w-full py-3"
          >
            {loading
              ? 'Creating account...'
              : `Register as ${formData.role === 'owner' ? 'Property Owner' : 'Buyer / Tenant'}`}
            {!loading && <ArrowRight className="h-4 w-4 text-gold-400" />}
          </button>
        </form>

      <p className="mb-0 mt-6 border-t border-surface-100 pt-5 text-center text-sm text-ink-500">
        Already registered?{' '}
        <Link to="/login" className="font-bold text-navy-950 hover:text-gold-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
