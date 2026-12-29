/**
 * Centralized EstateIQ Brand, Social Media & Contact Configuration.
 *
 * Update the empty strings below once official accounts and email inboxes are created.
 * Components automatically switch from "Coming soon / Not configured" states to active
 * external links (`target="_blank"`) and `mailto:` links as soon as values are provided.
 */

export const BRAND_SOCIAL = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@estateiq.official',
    url: '', // e.g. 'https://www.instagram.com/estateiq.official'
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: '',
    url: '', // e.g. 'https://www.linkedin.com/company/estateiq'
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: '',
    url: '', // e.g. 'https://www.facebook.com/estateiq'
  },
];

export const BRAND_EMAILS = [
  {
    id: 'general',
    label: 'General Enquiries',
    address: '', // e.g. 'hello@yourdomain.com'
  },
  {
    id: 'support',
    label: 'Customer Support',
    address: '', // e.g. 'support@yourdomain.com'
  },
  {
    id: 'partnerships',
    label: 'Business Partnerships',
    address: '', // e.g. 'partners@yourdomain.com'
  },
];

export function buildMailtoHref(address, subject = 'EstateIQ Enquiry') {
  if (!address) return null;
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}
