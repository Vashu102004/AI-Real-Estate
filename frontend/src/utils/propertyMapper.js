export function formatINR(price, listingType = 'Buy') {
  const num = Number(price) || 0;
  let formatted;
  if (num >= 10000000) {
    formatted = `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  } else if (num >= 100000) {
    formatted = `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lakh`;
  } else {
    formatted = `₹${num.toLocaleString('en-IN')}`;
  }
  return listingType === 'Rent' ? `${formatted} / mo` : formatted;
}

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';

export function normalizeProperty(raw) {
  if (!raw) return null;
  const id = raw._id || raw.id;
  const purpose = raw.listingType || raw.purpose || 'Buy';
  const propertyType = raw.propertyType || 'Flat';
  const subType = raw.subType || raw.propertyType || 'Flat';
  const locality = raw.location || raw.locality || 'Indore';
  const city = raw.city || 'Indore';
  const images = Array.isArray(raw.images) && raw.images.length > 0
    ? raw.images
    : raw.image
      ? [raw.image]
      : [DEFAULT_FALLBACK_IMAGE];

  const categoryMap = {
    Flat: 'residential',
    House: 'residential',
    Land: 'land',
    Commercial: 'commercial',
    PG: 'rental',
  };

  return {
    ...raw,
    id,
    _id: raw._id || id,
    purpose,
    listingType: purpose,
    subType,
    propertyType,
    category: raw.category || categoryMap[propertyType] || 'residential',
    locality,
    location: locality,
    city,
    price: Number(raw.price) || 0,
    priceFormatted: raw.priceFormatted || formatINR(raw.price, purpose),
    area: Number(raw.area) || 0,
    areaUnit: raw.areaUnit || 'sq. ft.',
    bedrooms: raw.bedrooms ?? 0,
    bathrooms: raw.bathrooms ?? 0,
    furnishing: raw.furnishing || 'Semi-Furnished',
    parking: raw.parking || '',
    nearbyHighlight: raw.nearbyHighlight || `${locality}, ${city}`,
    aiMatchReason:
      raw.aiMatchReason ||
      `${subType} available for ${purpose.toLowerCase()} in ${locality}, ${city}.`,
    amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
    images,
    image: images[0],
    ownerName: raw.owner?.name || raw.ownerName || 'Verified Owner',
    ownerEmail: raw.owner?.email || '',
    ownerPhone: raw.owner?.phone || '',
    approvalStatus: raw.approvalStatus || raw.status || 'Approved',
    availabilityStatus: raw.availabilityStatus || (raw.status === 'Sold' ? 'Sold' : 'Available'),
    isDemo: Boolean(raw.isDemo),
  };
}
