import { Platform } from 'react-native';
import type { Listing } from '../../vellure-backend/local-pilot/models';
import { customerPilot, pilotPhoto } from './marketplacePilot';

export function localVendorCatalogueEnabled(): boolean {
  return __DEV__ && Platform.OS === 'web' && typeof window !== 'undefined' &&
    window.location.protocol === 'http:' && window.location.port === '8081' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
}

export function vendorServiceKey(listing: Listing): string {
  if (listing.serviceType === 'mehndi') return 'mehendi';
  if (listing.serviceType === 'music') return 'live_music';
  if (listing.serviceType) return listing.serviceType;
  return /^(havan|ramayan-path)$/.test(listing.categoryId) ? 'ceremony' : 'other';
}

export async function readApprovedVendorServices() {
  const all = await customerPilot.listings();
  return all.filter((listing) => listing.status === 'approved');
}

export function toVendorCard(listing: Listing) {
  return {
    id: listing.id,
    businessName: listing.title,
    vendorName: listing.vendorName,
    category: vendorServiceKey(listing),
    eventCategoryId: listing.categoryId,
    eventFunctionIds: listing.functionIds,
    city: listing.city,
    description: listing.description,
    basePrice: listing.pricePaise / 100,
    priceType: 'FIXED',
    portfolio: listing.photos.map((photo) => pilotPhoto(photo)).filter(Boolean).map((imageUrl) => ({ imageUrl })),
    catalogueSource: 'local' as const,
  };
}

export async function loadLocalVendorCatalogue() {
  const listings = await readApprovedVendorServices();
  const data: Record<string, ReturnType<typeof toVendorCard>[]> = {};
  for (const listing of listings) {
    const card = toVendorCard(listing);
    (data[card.category] ??= []).push(card);
  }
  return { data, cities: [...new Set(listings.map((listing) => listing.city))] };
}


