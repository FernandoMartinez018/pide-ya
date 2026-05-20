import { pgTable, text, timestamp, integer, boolean, uuid, bigint, pgEnum } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Enums for Status Management
export const orderStatusEnum = pgEnum('order_status', ['PENDING', 'PAID', 'PREPARING', 'DELIVERING', 'DELIVERED', 'CANCELLED']);
export const roleEnum = pgEnum('user_role', ['USER', 'ADMIN', 'DELIVERER', 'OPERATOR']);

// --- CORE REGIONAL TABLES ---

export const countries = pgTable('countries', {
  id: text('id').primaryKey(), // 'COL', 'POR', 'USA', 'CHN', 'RUS'
  name: text('name').notNull(),
  mainCurrency: text('main_currency').notNull(), // 'COP', 'EUR', 'USD'...
  locale: text('locale').notNull(), // 'es-CO', 'zh-CN'
  taxRate: integer('tax_rate').notNull(), // stored as basis points (1900 = 19%)
  isActive: boolean('is_active').default(true),
});

export const exchangeRates = pgTable('exchange_rates', {
  id: uuid('id').primaryKey().defaultRandom(),
  fromCurrency: text('from_currency').notNull(),
  toCurrency: text('to_currency').notNull(),
  rate: bigint('rate', { mode: 'bigint' }).notNull(), // rate * 10^8 for precision
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// --- IDENTITY & USERS ---

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  name: text('name').notNull(),
  countryId: text('country_id').references(() => countries.id),
  role: roleEnum('role').default('USER'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export const userAddresses = pgTable('user_addresses', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  name: text('name').notNull(), // 'Home', 'Work'
  address: text('address').notNull(),
  latitude: text('latitude'),
  longitude: text('longitude'),
  isDefault: boolean('is_default').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// --- COMMERCE & INVENTORY ---

export const merchants = pgTable('merchants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  countryId: text('country_id').references(() => countries.id),
  category: text('category').notNull(),
  address: text('address'),
  isOpen: boolean('is_open').default(true),
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').references(() => merchants.id),
  name: text('name').notNull(),
  description: text('description'),
  basePrice: bigint('base_price', { mode: 'bigint' }).notNull(), // cents
  regionId: text('region_id').references(() => countries.id),
  imageUrl: text('image_url'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').references(() => products.id),
  merchantId: uuid('merchant_id').references(() => merchants.id),
  stock: integer('stock').notNull().default(0),
  lowStockThreshold: integer('low_stock_threshold').default(5),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// --- TRANSACTIONS ---

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  amount: bigint('amount', { mode: 'bigint' }).notNull(),
  currency: text('currency').notNull(),
  method: text('method').notNull(), // 'card', 'cash', 'crypto'
  status: text('status').notNull(), // 'pending', 'completed', 'failed'
  transactionId: text('transaction_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  merchantId: uuid('merchant_id').references(() => merchants.id),
  regionId: text('region_id').references(() => countries.id),
  deliveryAddress: text('delivery_address'),
  status: orderStatusEnum('status').default('PENDING'),
  subtotal: bigint('subtotal', { mode: 'bigint' }).notNull(),
  taxTotal: bigint('tax_total', { mode: 'bigint' }).notNull(),
  deliveryFee: bigint('delivery_fee', { mode: 'bigint' }).notNull(),
  totalAmount: bigint('total_amount', { mode: 'bigint' }).notNull(),
  currency: text('currency').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  productId: uuid('product_id').references(() => products.id),
  quantity: integer('quantity').notNull(),
  priceAtTime: bigint('price_at_time', { mode: 'bigint' }).notNull(),
});

// --- LOGISTICS & TRACKING ---

export const courierProfiles = pgTable('courier_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  vehicleType: text('vehicle_type'), // 'bike', 'motorcycle', 'car'
  isAvailable: boolean('is_available').default(true),
  rating: integer('rating'),
  currentLatitude: text('current_latitude'),
  currentLongitude: text('current_longitude'),
});

export const deliveries = pgTable('deliveries', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  courierId: uuid('courier_id').references(() => courierProfiles.id),
  status: text('status').notNull(), // 'assigned', 'picked_up', 'delivered'
  estimatedDeliveryAt: timestamp('estimated_delivery_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const trackingLogs = pgTable('tracking_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  latitude: text('latitude').notNull(),
  longitude: text('longitude').notNull(),
  statusDetails: text('status_details'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  merchantId: uuid('merchant_id').references(() => merchants.id),
  productId: uuid('product_id').references(() => products.id),
  orderId: uuid('order_id').references(() => orders.id),
  rating: integer('rating').notNull(),
  comment: text('comment'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
