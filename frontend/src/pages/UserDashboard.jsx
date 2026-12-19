import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Buyer &amp; Tenant Portal
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-ink-900">
              Hello, {user?.name || 'User'}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Track your saved properties, sent enquiries, AI recommendations, and profile settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Browse Properties
          </button>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-500">Saved Properties</span>
              <Heart className="h-4 w-4 text-rose-500" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-ink-900">{savedProperties.length}</p>
          </div>
          <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-500">My Enquiries</span>
              <MessageSquare className="h-4 w-4 text-brand-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-ink-900">{myEnquiries.length}</p>
          </div>
          <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-500">Preferred City</span>
              <MapPin className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-ink-900">{user?.city || 'Indore'}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-surface-200">
          {[
            { id: 'recommendations', label: 'AI Recommendations' },
            { id: 'saved', label: `Saved Properties (${savedProperties.length})` },
            { id: 'enquiries', label: `My Enquiries (${myEnquiries.length})` },
            { id: 'profile', label: 'Profile & Security' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3 text-sm font-bold transition ${
                activeTab === tab.id
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-ink-500 hover:text-ink-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: AI Recommendations */}
        {activeTab === 'recommendations' && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-brand-200 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <Sparkles className="h-4 w-4 text-brand-600" />
                Customize Your AI Preferences
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <select
                  value={prefs.listingType}
                  onChange={(e) => setPrefs({ ...prefs, listingType: e.target.value })}
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="Buy">Buy</option>
                  <option value="Rent">Rent</option>
                </select>
                <select
                  value={prefs.propertyType}
                  onChange={(e) => setPrefs({ ...prefs, propertyType: e.target.value })}
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="All">All Property Types</option>
                  <option value="Flat">Flat</option>
                  <option value="House">House / Villa</option>
                  <option value="Land">Land / Plot</option>
                  <option value="Commercial">Commercial</option>
                  <option value="PG">PG</option>
                </select>
                <input
                  type="text"
                  value={prefs.city}
                  onChange={(e) => setPrefs({ ...prefs, city: e.target.value })}
                  placeholder="City (e.g. Indore)"
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-sm"
                />
                <input
                  type="number"
                  value={prefs.maxBudget}
                  onChange={(e) => setPrefs({ ...prefs, maxBudget: e.target.value })}
                  placeholder="Max Budget (INR)"
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-sm"
                />
                <select
                  value={prefs.minBedrooms}
                  onChange={(e) => setPrefs({ ...prefs, minBedrooms: e.target.value })}
                  className="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="0">Any BHK</option>
                  <option value="1">1+ BHK</option>
                  <option value="2">2+ BHK</option>
                  <option value="3">3+ BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-white p-10 text-center text-sm text-ink-500">
                Finding best matches...
              </div>
            ) : recommendations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-surface-200 bg-white p-12 text-center text-sm text-ink-500">
                No approved database listings match yet. Explore sample &amp; live properties on the Explore page!
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendations.map((rec) => {
                  const prop = normalizeProperty({
                    ...rec.property,
                    aiMatchReason: `${rec.matchScore}% Match • ${rec.matchReason}`,
                  });
                  return (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      isFavourite={favourites.includes(prop.id)}
                      onToggleFavourite={toggleFavourite}
                      onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                    />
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
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {savedProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    isFavourite={favourites.includes(prop.id)}
                    onToggleFavourite={async (id) => {
                      await toggleFavourite(id);
                      loadUserData();
                    }}
                    onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
                  />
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
              myEnquiries.map((enq) => (
                <div key={enq._id} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-ink-900">{enq.propertyTitle}</h3>
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                      {enq.status || 'New'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-600">{enq.message}</p>
                  <p className="mt-2 text-xs text-ink-400">
                    Sent on {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Profile & Security */}
        {activeTab === 'profile' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleProfileSave}
              className="rounded-2xl border border-surface-200 bg-white p-6 shadow-soft space-y-4"
            >
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-brand-600" />
                <h2 className="text-lg font-bold text-ink-900">Profile Details</h2>
              </div>

              {statusMsg.ok && (
                <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-xs font-bold text-green-700">
                  <CheckCircle2 className="h-4 w-4" /> {statusMsg.ok}
                </div>
              )}
              {statusMsg.err && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">
                  <AlertCircle className="h-4 w-4" /> {statusMsg.err}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-ink-600">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-600">Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-600">City</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
              >
                <Save className="h-4 w-4" /> Save Profile
              </button>
            </form>

            <form
              onSubmit={handlePasswordSave}
              className="rounded-2xl border border-surface-200 bg-white p-6 shadow-soft space-y-4"
            >
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-brand-600" />
                <h2 className="text-lg font-bold text-ink-900">Change Password</h2>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-600">Current Password</label>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-600">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-ink-800"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
