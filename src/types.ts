/**
 * Shared types for the GlobalDrop Engine (Modular Monolith)
 */

export type CountryCode = 'COL' | 'POR' | 'USA' | 'CHN' | 'RUS';

export interface RegionalConfig {
  country: CountryCode;
  currency: string;
  symbol: string;
  locale: string;
  timezone: string;
  taxRate: number; // e.g., 0.19 for 19%
  name: string;
  center: { lat: number; lng: number };
  zoom: number;
}

export const REGIONS: Record<CountryCode, RegionalConfig> = {
  COL: {
    country: 'COL',
    currency: 'COP',
    symbol: '$',
    locale: 'es-CO',
    timezone: 'America/Bogota',
    taxRate: 0.19,
    name: 'Colombia',
    center: { lat: 4.5709, lng: -74.2973 },
    zoom: 6,
  },
  POR: {
    country: 'POR',
    currency: 'EUR',
    symbol: '€',
    locale: 'pt-PT',
    timezone: 'Europe/Lisbon',
    taxRate: 0.23,
    name: 'Portugal',
    center: { lat: 39.3999, lng: -8.2245 },
    zoom: 7,
  },
  USA: {
    country: 'USA',
    currency: 'USD',
    symbol: '$',
    locale: 'en-US',
    timezone: 'America/New_York',
    taxRate: 0.07,
    name: 'United States',
    center: { lat: 37.0902, lng: -95.7129 },
    zoom: 4,
  },
  CHN: {
    country: 'CHN',
    currency: 'CNY',
    symbol: '¥',
    locale: 'zh-CN',
    timezone: 'Asia/Shanghai',
    taxRate: 0.13,
    name: 'China',
    center: { lat: 35.8617, lng: 104.1954 },
    zoom: 4,
  },
  RUS: {
    country: 'RUS',
    currency: 'RUB',
    symbol: '₽',
    locale: 'ru-RU',
    timezone: 'Europe/Moscow',
    taxRate: 0.20,
    name: 'Russia',
    center: { lat: 61.5240, lng: 105.3188 },
    zoom: 3,
  },
};

export interface User {
  id: string;
  email: string;
  name: string;
  country: CountryCode;
  role: 'user' | 'admin' | 'deliverer';
}

export interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number; // In cents, usually converted to local
  category: string;
  regionId: CountryCode;
  merchantId: string;
  image?: string;
}

export interface Merchant {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  rating: number;
  deliveryTime: string;
  regionId: CountryCode;
  location: { lat: number; lng: number };
}

export interface Order {
  id: string;
  userId: string;
  regionId: CountryCode;
  status: 'PENDING' | 'PAID' | 'PREPARING' | 'DELIVERING' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  currency: string;
  createdAt: Date;
}

export interface CartItem {
  productId: string;
  quantity: number;
  name: string;
  price: number;
}
