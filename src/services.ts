/**
 * Integration Services Layer
 * Simulates real-world integrations with fallback policies.
 */

import Stripe from 'stripe';

// Local cache for simulations
const cache = new Map<string, any>();

export const getStripe = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.warn('[Stripe] API Key missing, falling back to simulated mode');
    return null;
  }
  return new Stripe(key);
};

export const geocodeAddress = async (address: string) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    // Simulation fallback
    return { lat: 4.6097, lng: -74.0817, status: 'MOCK_GEO' };
  }
  // Real implementation would go here...
  return { lat: 4.6097, lng: -74.0817, status: 'OK' };
};

export const uploadToCloudinary = async (imageUrl: string) => {
  const url = process.env.CLOUDINARY_URL;
  if (!url) {
    return { url: imageUrl, public_id: 'mock_id', status: 'MOCK_ASSET' };
  }
  // Real implementation...
  return { url: imageUrl, public_id: 'real_id' };
};

/**
 * Currency Conversion Service
 * Simulates high-precision FX rates with eventual consistency.
 */
export const getExchangeRate = async (from: string, to: string) => {
  const cacheKey = `fx_${from}_${to}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  // Mock rates relative to USD
  const rates: Record<string, number> = {
    USD: 1,
    COP: 3950,
    EUR: 0.92,
    CNY: 7.23,
    RUB: 91.50
  };

  const rate = rates[to] / rates[from];
  cache.set(cacheKey, rate);
  
  // Set TTL of 1 hour simulation
  setTimeout(() => cache.delete(cacheKey), 3600000);
  
  return rate;
};
