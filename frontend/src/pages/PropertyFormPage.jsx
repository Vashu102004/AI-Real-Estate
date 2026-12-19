import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Upload,
  X,
  Plus,
  MapPin,
  Save,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { apiRequest } from '../services/api';

const QUICK_AMENITIES = [
  'Lift',
  '24x7 Security',
  'Power Backup',
  'Parking',
  'Gym',
  'Swimming Pool',
  'Garden',
  'Clubhouse',
  'Wi-Fi',
  'CCTV',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  propertyType: 'Flat',
  listingType: 'Buy',
  price: '',
  city: 'Indore',
  location: '',
  area: '',
  bedrooms: '2',
  bathrooms: '2',
  furnishing: 'Semi-Furnished',
  parking: '',
  nearbyHighlight: '',
  lat: '',
  lng: '',
  amenities: [],
  images: [],
};

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export default function PropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [customAmenity, setCustomAmenity] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await apiRequest(`/properties/my/${id}`);
        const p = res.property;
        if (!mounted || !p) return;
        setFormData({
          title: p.title || '',
          description: p.description || '',
          propertyType: p.propertyType || 'Flat',
          listingType: p.listingType || 'Buy',
          price: p.price ?? '',
          city: p.city || 'Indore',
          location: p.location || '',
          area: p.area ?? '',
          bedrooms: p.bedrooms ?? 0,
          bathrooms: p.bathrooms ?? 0,
          furnishing: p.furnishing || 'Semi-Furnished',
          parking: p.parking || '',
          nearbyHighlight: p.nearbyHighlight || '',
          lat: p.coordinates?.lat ?? '',
          lng: p.coordinates?.lng ?? '',
          amenities: Array.isArray(p.amenities) ? p.amenities : [],
          images: Array.isArray(p.images) ? p.images : [],
        });
      } catch (err) {
        if (mounted) setError(err.message || 'Could not load property for editing.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id, isEdit]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (files.length + formData.images.length > 6) {
      setError('You can attach up to 6 images per property.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      const payloadImages = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          dataUrl: await readFileAsDataUrl(file),
        }))
      );

      const res = await apiRequest('/upload/images', {
        method: 'POST',
        body: JSON.stringify({ images: payloadImages }),
      });

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...(res.urls || [])],
      }));
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !url.startsWith('/uploads/')) {
      setError('Please enter a valid http/https image URL.');
      return;
    }
    setFormData((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageUrlInput('');
    setError('');
  };

  const handleGenerateDescription = async () => {
    if (!formData.title.trim() && !formData.location.trim()) {
      setError('Enter at least a title and location first to generate an AI description.');
      return;
    }
    try {
      setGeneratingAI(true);
      setError('');
      const res = await apiRequest('/ai/generate-description', {
        method: 'POST',
        body: JSON.stringify({
          title: formData.title,
          propertyType: formData.propertyType,
          listingType: formData.listingType,
          price: Number(formData.price) || undefined,
          city: formData.city,
          location: formData.location,
          area: Number(formData.area) || undefined,
          bedrooms: Number(formData.bedrooms) || 0,
          bathrooms: Number(formData.bathrooms) || 0,
          furnishing: formData.furnishing,
          parking: formData.parking,
          nearbyHighlight: formData.nearbyHighlight,
          amenities: formData.amenities,
        }),
      });
      setFormData((prev) => ({ ...prev, description: res.description }));
    } catch (err) {
      setError(err.message || 'Could not generate AI description.');
    } finally {
      setGeneratingAI(false);
    }
  };

  const toggleAmenity = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleAddCustomAmenity = () => {
    const item = customAmenity.trim();
    if (!item || formData.amenities.includes(item)) return;
    setFormData((prev) => ({ ...prev, amenities: [...prev.amenities, item] }));
    setCustomAmenity('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim() || !formData.location.trim() || !formData.description.trim()) {
      setError('Title, location, and description are required.');
      return;
    }
    if (Number(formData.price) <= 0 || Number(formData.area) <= 0) {
      setError('Price and area must be positive numbers.');
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      propertyType: formData.propertyType,
      listingType: formData.listingType,
      price: Number(formData.price),
      city: formData.city.trim() || 'Indore',
      location: formData.location.trim(),
      area: Number(formData.area),
      bedrooms: Number(formData.bedrooms) || 0,
      bathrooms: Number(formData.bathrooms) || 0,
      furnishing: formData.furnishing,
      parking: formData.parking.trim(),
      nearbyHighlight: formData.nearbyHighlight.trim(),
      amenities: formData.amenities,
      images: formData.images,
      coordinates: {
        lat: formData.lat !== '' ? Number(formData.lat) : null,
        lng: formData.lng !== '' ? Number(formData.lng) : null,
      },
    };

    try {
      setSubmitting(true);
      if (isEdit) {
        await apiRequest(`/properties/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      navigate('/owner/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to save property.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-ink-500">
        Loading property details...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => navigate('/owner/dashboard')}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Owner Studio
        </button>

        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-soft sm:p-8">
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
            {isEdit ? 'Edit Property Listing' : 'Add New Property'}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {isEdit
              ? 'Updating a listing submits it for admin re-approval.'
              : 'Submitted properties go through Admin review before appearing publicly.'}
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-6">
            {/* Core details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Skyline Residency 3 BHK Modern Apartment"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Purpose *
                </label>
                <select
                  value={formData.listingType}
                  onChange={(e) => setFormData({ ...formData, listingType: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold outline-none focus:border-brand-500 focus:bg-white"
                >
                  <option value="Buy">Buy (For Sale)</option>
                  <option value="Rent">Rent / Lease</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Property Type *
                </label>
                <select
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold outline-none focus:border-brand-500 focus:bg-white"
                >
                  <option value="Flat">Flat / Apartment</option>
                  <option value="House">House / Villa</option>
                  <option value="Land">Land / Plot</option>
                  <option value="Commercial">Commercial</option>
                  <option value="PG">PG / Hostel</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Price (in INR) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder={formData.listingType === 'Rent' ? 'e.g., 24000' : 'e.g., 7200000'}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Area (sq. ft.) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="e.g., 1580"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g., Indore"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Locality / Address *
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Vijay Nagar, Scheme No. 54"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Furnishing
                </label>
                <select
                  value={formData.furnishing}
                  onChange={(e) => setFormData({ ...formData, furnishing: e.target.value })}
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold outline-none focus:border-brand-500 focus:bg-white"
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Fully Furnished">Fully Furnished</option>
                  <option value="Not Applicable">Not Applicable</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-600">
                  Parking &amp; Nearby Highlight
                </label>
                <input
                  type="text"
                  value={formData.nearbyHighlight}
                  onChange={(e) => setFormData({ ...formData, nearbyHighlight: e.target.value })}
                  placeholder="e.g., Hospital 6 min, Covered Parking"
                  className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Optional Map Coordinates */}
            <div className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-700">
                <MapPin className="h-4 w-4 text-brand-600" />
                Google Maps Coordinates (Optional — auto-searches locality if blank)
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                  placeholder="Latitude (e.g., 22.7533)"
                  className="w-full rounded-xl border border-surface-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
                <input
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                  placeholder="Longitude (e.g., 75.8937)"
                  className="w-full rounded-xl border border-surface-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {/* AI Description */}
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-600">
                  Property Description *
                </label>
                <button
                  type="button"
                  disabled={generatingAI}
                  onClick={handleGenerateDescription}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 transition hover:bg-brand-100 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                  {generatingAI ? 'Generating with AI...' : 'Generate with AI'}
                </button>
              </div>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe key rooms, ventilation, connectivity, and property highlights..."
                className="w-full rounded-xl border border-surface-200 bg-surface-50 p-4 text-sm font-medium outline-none focus:border-brand-500 focus:bg-white"
              />
            </div>

            {/* Amenities */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-600">
                Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_AMENITIES.map((item) => {
                  const selected = formData.amenities.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleAmenity(item)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? 'border-brand-600 bg-brand-600 text-white'
                          : 'border-surface-200 bg-surface-50 text-ink-700 hover:border-brand-300'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={customAmenity}
                  onChange={(e) => setCustomAmenity(e.target.value)}
                  placeholder="Add custom amenity (e.g., Solar Water)"
                  className="flex-1 rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2 text-sm outline-none focus:border-brand-500 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCustomAmenity}
                  className="inline-flex items-center gap-1 rounded-xl border border-surface-200 bg-white px-4 py-2 text-xs font-bold text-ink-800 hover:bg-surface-100"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>

            {/* Images Upload */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-600">
                Property Images (Upload Files or Paste URL)
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50/70 px-5 py-3 text-sm font-bold text-brand-800 hover:bg-brand-100">
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Images'}
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex flex-1 gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="flex-1 rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="rounded-xl bg-ink-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-ink-800"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {formData.images.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {formData.images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="group relative overflow-hidden rounded-xl border border-surface-200">
                      <img src={url} alt={`Property ${idx + 1}`} className="h-28 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute right-2 top-2 rounded-full bg-ink-950/75 p-1 text-white hover:bg-red-600"
                        aria-label="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 text-xs text-ink-400">
                  <ImageIcon className="h-4 w-4" />
                  No images attached yet (up to 6 JPG/PNG/WEBP files, max 5 MB each).
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-surface-200 pt-5">
              <button
                type="button"
                onClick={() => navigate('/owner/dashboard')}
                className="rounded-xl border border-surface-200 px-5 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {submitting ? 'Saving...' : isEdit ? 'Save & Submit for Review' : 'Publish Property'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
