import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  MessageSquare,
  User,
  Sparkles,
  Lock,
  Save,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/property/PropertyCard';
import { normalizeProperty } from '../utils/propertyMapper';

export default function UserDashboard() {
  const { user, favourites, toggleFavourite, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('recommendations');
  const [savedProperties, setSavedProperties] = useState([]);
  const [myEnquiries, setMyEnquiries] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [prefs, setPrefs] = useState({
    listingType: 'Buy',
    propertyType: 'All',
    city: user?.city || 'Indore',
    maxBudget: '10000000',
    minBedrooms: '2',
  });

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Indore',
  });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [statusMsg, setStatusMsg] = useState({ ok: '', err: '' });
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async () => {
    try {
      setLoading(true);
      const [favRes, enqRes, recRes] = await Promise.all([
        apiRequest('/users/favourites'),
        apiRequest('/enquiries/my'),
        apiRequest('/ai/recommendations', {
          method: 'POST',
          body: JSON.stringify({
            listingType: prefs.listingType,
            propertyType: prefs.propertyType,
            city: prefs.city,
            maxBudget: Number(prefs.maxBudget) || undefined,
            minBedrooms: Number(prefs.minBedrooms) || undefined,
          }),
        }),
      ]);

      setSavedProperties((favRes.properties || []).map(normalizeProperty));
      setMyEnquiries(enqRes.data || []);
      setRecommendations(recRes.recommendations || []);
    } catch {
      // Keep UI functional even if some lists are empty
    } finally {
      setLoading(false);
    }
  }, [prefs]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || 'Indore',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg({ ok: '', err: '' });
    try {
      await apiRequest('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm),
      });
      await refreshUser();
      setStatusMsg({ ok: 'Profile updated successfully.', err: '' });
    } catch (err) {
      setStatusMsg({ ok: '', err: err.message });
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setStatusMsg({ ok: '', err: '' });
    try {
      await apiRequest('/users/change-password', {
        method: 'PUT',
        body: JSON.stringify(pwdForm),
      });
      setPwdForm({ currentPassword: '', newPassword: '' });
      setStatusMsg({ ok: 'Password changed successfully.', err: '' });
    } catch (err) {
      setStatusMsg({ ok: '', err: err.message });
    }
  };

  return (
    <main className="min-h-screen bg-lightbg">
      {/* Bright Luxury Header Banner */}
      <section className="border-b border-surface-200 bg-white/80 py-9 backdrop-blur-md">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="eiq-glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-navy-950">
                Buyer &amp; Tenant Portal
              </span>
              <h1 className="mt-3 text-3xl font-bold text-navy-950">
                Welcome back, {user?.name || 'User'}
              </h1>
              <p className="mb-0 mt-1 text-sm text-ink-500">
                Track your saved properties, sent enquiries, AI recommendations, and profile settings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link to="/enquiries" className="eiq-btn-outline">
                <MessageSquare className="h-4 w-4 text-gold-600" />
                Enquiries
              </Link>
              <button
                type="button"
                onClick={() => navigate('/properties')}
                className="eiq-btn-gold"
              >
                Browse Properties
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-8">
        {/* Summary Stat Cards */}
        <div className="row g-3">
          <div className="col-12 col-sm-4">
            <div className="eiq-glass p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Saved Properties
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <Heart className="h-4 w-4" />
                </div>
              </div>
              <p className="mb-0 mt-3 font-display text-3xl font-extrabold text-ink-900">
                {savedProperties.length}
              </p>
            </div>
          </div>

          <div className="col-12 col-sm-4">
            <div className="eiq-glass p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  My Enquiries
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                  <MessageSquare className="h-4 w-4" />
                </div>
              </div>
              <p className="mb-0 mt-3 font-display text-3xl font-extrabold text-ink-900">
                {myEnquiries.length}
              </p>
            </div>
          </div>

          <div className="col-12 col-sm-4">
            <div className="eiq-glass p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Preferred City
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-950">
                  <MapPin className="h-4 w-4 text-gold-600" />
                </div>
              </div>
              <p className="mb-0 mt-3 font-display text-2xl font-extrabold text-ink-900">
                {user?.city || 'Indore'}
              </p>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-4">
          {/* Desktop Sidebar / Mobile Collapsible Navigation */}
          <aside className="col-12 col-lg-3">
            <div className="eiq-card p-3 lg:sticky lg:top-24">
              <p className="mb-2 hidden px-3 text-[11px] font-bold uppercase tracking-wider text-ink-400 lg:block">
                Portal Menu
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {[
                  { id: 'recommendations', label: 'AI Recommendations' },
                  { id: 'saved', label: `Saved (${savedProperties.length})` },
                  { id: 'enquiries', label: `My Enquiries (${myEnquiries.length})` },
                  { id: 'profile', label: 'Profile & Security' },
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
            {/* Tab 1: AI Recommendations */}
            {activeTab === 'recommendations' && (
              <div className="space-y-6">
            <div className="eiq-card p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <Sparkles className="h-4 w-4 text-gold-600" />
                Customize Your AI Preferences
              </div>
              <div className="row g-3 mt-2">
                <div className="col-6 col-md-4 col-lg-2">
                  <select
                    value={prefs.listingType}
                    onChange={(e) => setPrefs({ ...prefs, listingType: e.target.value })}
                    className="eiq-input font-semibold"
                  >
                    <option value="Buy">Buy</option>
                    <option value="Rent">Rent</option>
                  </select>
                </div>
                <div className="col-6 col-md-4 col-lg-3">
                  <select
                    value={prefs.propertyType}
                    onChange={(e) => setPrefs({ ...prefs, propertyType: e.target.value })}
                    className="eiq-input font-semibold"
                  >
                    <option value="All">All Property Types</option>
                    <option value="Flat">Flat</option>
                    <option value="House">House / Villa</option>
                    <option value="Land">Land / Plot</option>
                    <option value="Commercial">Commercial</option>
                    <option value="PG">PG</option>
                  </select>
                </div>
                <div className="col-12 col-md-4 col-lg-3">
                  <input
                    type="text"
                    value={prefs.city}
                    onChange={(e) => setPrefs({ ...prefs, city: e.target.value })}
                    placeholder="City (e.g. Indore)"
                    className="eiq-input"
                  />
                </div>
                <div className="col-6 col-md-6 col-lg-2">
                  <input
                    type="number"
                    value={prefs.maxBudget}
                    onChange={(e) => setPrefs({ ...prefs, maxBudget: e.target.value })}
                    placeholder="Max Budget (INR)"
                    className="eiq-input"
                  />
                </div>
                <div className="col-6 col-md-6 col-lg-2">
                  <select
                    value={prefs.minBedrooms}
                    onChange={(e) => setPrefs({ ...prefs, minBedrooms: e.target.value })}
                    className="eiq-input font-semibold"
                  >
                    <option value="0">Any BHK</option>
                    <option value="1">1+ BHK</option>
                    <option value="2">2+ BHK</option>
                    <option value="3">3+ BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="eiq-card p-10 text-center text-sm text-ink-500">
                Finding best matches...
              </div>
            ) : recommendations.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <Building2 className="mx-auto h-10 w-10 text-ink-300" />
                <p className="mt-3 text-sm font-semibold text-ink-700">
                  No approved database listings match yet. Explore sample &amp; live properties on the Explore page!
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/properties')}
                  className="eiq-btn-primary mt-4 text-xs"
                >
                  Explore Properties
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {recommendations.map((rec) => {
                  const prop = normalizeProperty({
                    ...rec.property,
                    aiMatchReason: `${rec.matchScore}% Match • ${rec.matchReason}`,
                  });
                  return (
                    <div key={prop.id} className="col-12 col-md-6 col-lg-4">
                      <PropertyCard
                        property={prop}
                        isFavourite={favourites.includes(prop.id)}
                        onToggleFavourite={toggleFavourite}
                        onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Properties */}
        {activeTab === 'saved' && (
          <div className="mt-6">
            {savedProperties.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <Heart className="mx-auto h-10 w-10 text-ink-300" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">No saved properties yet</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Click the Heart icon on any approved listing to save it here.
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {savedProperties.map((prop) => (
                  <div key={prop.id} className="col-12 col-md-6 col-lg-4">
                    <PropertyCard
                      property={prop}
                      isFavourite={favourites.includes(prop.id)}
                      onToggleFavourite={async (id) => {
                        await toggleFavourite(id);
                        loadUserData();
                      }}
                      onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="mt-6 space-y-4">
            {myEnquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-surface-200 bg-white p-12 text-center">
                <MessageSquare className="mx-auto h-10 w-10 text-ink-300" />
                <h2 className="mt-3 text-lg font-bold text-ink-900">No enquiries sent yet</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Send an enquiry from any property details page to track owner responses here.
                </p>
              </div>
            ) : (
              myEnquiries.map((enq) => {
                const statusClass =
                  enq.status === 'Closed'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : enq.status === 'Contacted'
                      ? 'border-navy-100 bg-navy-50 text-navy-950'
                      : 'border-gold-200 bg-gold-50 text-amberwarm-700';
                return (
                  <div key={enq._id} className="eiq-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="mb-0 text-base font-bold text-ink-900">{enq.propertyTitle}</h3>
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass}`}>
                        {enq.status || 'New'}
                      </span>
                    </div>
                    <p className="mb-0 mt-2 text-sm text-ink-600">{enq.message}</p>
                    <p className="mb-0 mt-2 text-xs text-ink-400">
                      Sent on {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 4: Profile & Security */}
        {activeTab === 'profile' && (
          <div className="row g-4 mt-2">
            <div className="col-12 col-lg-6">
              <form onSubmit={handleProfileSave} className="eiq-card space-y-4 p-6">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-gold-600" />
                  <h2 className="mb-0 text-lg font-bold text-ink-900">Profile Details</h2>
                </div>

                {statusMsg.ok && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> {statusMsg.ok}
                  </div>
                )}
                {statusMsg.err && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {statusMsg.err}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="eiq-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-600">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="eiq-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-600">
                    City
                  </label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="eiq-input"
                  />
                </div>
                <button type="submit" className="eiq-btn-primary">
                  <Save className="h-4 w-4 text-gold-400" /> Save Profile
                </button>
              </form>
            </div>

            <div className="col-12 col-lg-6">
              <form onSubmit={handlePasswordSave} className="eiq-card space-y-4 p-6">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-gold-600" />
                  <h2 className="mb-0 text-lg font-bold text-ink-900">Change Password</h2>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-600">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    className="eiq-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-600">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    className="eiq-input"
                  />
                </div>
                <button type="submit" className="eiq-btn-gold">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </main>
  );
}
