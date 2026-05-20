import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { REGIONS, CountryCode } from './src/types.js';
import { getExchangeRate, getStripe } from './src/services.js';
import { db } from './src/db/index.js';
import { users } from './src/db/schema.js';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// --- LOGGING & OBSERVABILITY ---
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// --- REGIONAL CONTEXT MIDDLEWARE ---
app.use((req, res, next) => {
  const countryHeader = req.headers['x-country-code'] as CountryCode;
  const region = REGIONS[countryHeader] || REGIONS.COL;
  (req as any).regionalContext = region;
  next();
});

// --- API ROUTES ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'GlobalDrop-Node' });
});

// Config
app.get('/api/config', (req, res) => {
  res.json((req as any).regionalContext);
});

// --- AUTH ROUTES ---

// Register
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { email, password, name, countryId } = req.body;
    
    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const [newUser] = await db.insert(users).values({
      email,
      password, // In a real app, hash this!
      name,
      countryId: countryId || 'COL'
    }).returning();

    res.status(201).json({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    });
  } catch (e) {
    next(e);
  }
});

// Login
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      countryId: user.countryId
    });
  } catch (e) {
    next(e);
  }
});

// Catalog - Regionalized with FX Conversion simulation
app.get('/api/catalog', async (req, res, next) => {
  try {
    const region = (req as any).regionalContext;
    
    // Simulate catalog retrieval from a "Regional DB Node"
    const baseProducts = [
      { id: '1', name: 'Fresh Fruits', category: 'Grocery', usdPrice: 500, regionId: region.country },
      { id: '2', name: 'Premium Coffee', category: 'Cafe', usdPrice: 350, regionId: region.country },
      { id: '3', name: 'Bigger Burger', category: 'Food', usdPrice: 800, regionId: region.country },
      { id: '4', name: 'Local Delicacy', category: 'Food', usdPrice: 600, regionId: region.country },
    ];

    // Simulate FX conversion
    const rate = await getExchangeRate('USD', region.currency);
    const localizedProducts = baseProducts.map(p => ({
      ...p,
      basePrice: Math.round(p.usdPrice * rate)
    }));

    res.json(localizedProducts);
  } catch (e) {
    next(e);
  }
});

// Orders - Multi-step transactional flow
app.post('/api/orders', async (req, res, next) => {
  try {
    const region = (req as any).regionalContext;
    const { items, total } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    console.log(`[Orders] Transaction start: Region=${region.country}`);

    // Step 1: Inventory Lock (Simulated Strong Consistency)
    console.log('[Orders] [Step 1] Locking regional inventory...');

    // Step 2: Payment (Stripe Integration or Simulation)
    console.log('[Orders] [Step 2] Processing payment via Stripe/Simulation...');
    const stripe = getStripe();
    let paymentStatus = 'PAID_MOCK';
    
    if (stripe) {
      // paymentIntent code would go here
      paymentStatus = 'PAID_STRIPE';
    }

    // Step 3: Centralized Billing (Sync with Colombia simulation)
    console.log('[Orders] [Step 3] Syncing billing with Colombia HQ...');

    const orderId = `ORD-${Math.random().toString(36).substring(7).toUpperCase()}`;
    const tax = Math.round(total * region.taxRate);

    res.status(201).json({
      id: orderId,
      status: 'PAID',
      paymentToken: `tok_${Math.random().toString(36).substring(10)}`,
      total: total + tax,
      currency: region.currency,
      region: region.country,
      gateway: paymentStatus,
      createdAt: new Date()
    });
  } catch (e) {
    next(e);
  }
});

// Analytics (Aggregation Node)
app.get('/api/analytics', (req, res) => {
  const stats = Object.keys(REGIONS).map(code => ({
    region: code,
    sales: Math.floor(Math.random() * 500000) + 100000,
    currency: REGIONS[code as CountryCode].currency
  }));
  res.json(stats);
});

// Merchants API
app.get('/api/merchants', (req, res) => {
  const region = (req as any).regionalContext;
  
  const merchants = [
    {
      id: 'm1',
      name: 'Burger Galaxy',
      description: 'The best burgers in the universe',
      category: 'Restaurante',
      image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80',
      rating: 4.8,
      deliveryTime: '20-30 min',
      regionId: region.country,
      location: { lat: region.center.lat + 0.002, lng: region.center.lng + 0.002 }
    },
    {
      id: 'm2',
      name: 'Pizza Planet',
      description: 'Authentic stonebaked pizza',
      category: 'Pizzería',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
      rating: 4.5,
      deliveryTime: '25-40 min',
      regionId: region.country,
      location: { lat: region.center.lat - 0.002, lng: region.center.lng - 0.002 }
    },
    {
      id: 'm3',
      name: 'Sushi Station',
      description: 'Fresh rolls and sashimi',
      category: 'Sushi',
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80',
      rating: 4.7,
      deliveryTime: '30-45 min',
      regionId: region.country,
      location: { lat: region.center.lat + 0.001, lng: region.center.lng - 0.003 }
    }
  ];

  res.json(merchants);
});

app.get('/api/merchants/:id/products', async (req, res) => {
  const { id } = req.params;
  const region = (req as any).regionalContext;
  const rate = await getExchangeRate('USD', region.currency);

  const mockProducts: Record<string, any[]> = {
    'm1': [
      { id: 'p1', name: 'Super Nova Burger', description: 'Double beef, cheddar, bacon', usdPrice: 1200, category: 'Burgers' },
      { id: 'p2', name: 'Nebula Fries', description: 'Crispy fries with parmesan', usdPrice: 400, category: 'Sides' }
    ],
    'm2': [
      { id: 'p3', name: 'Margherita Masterpiece', description: 'Tomato, mozzarella, basil', usdPrice: 1500, category: 'Pizza' },
      { id: 'p4', name: 'Pepperoni Pulsar', description: 'Spicy pepperoni feast', usdPrice: 1800, category: 'Pizza' }
    ],
    'm3': [
      { id: 'p5', name: 'Salmon Supernova', description: 'Fresh salmon nigiri (6pcs)', usdPrice: 1400, category: 'Sushi' },
      { id: 'p6', name: 'Dragon Roll', description: 'Tempura shrimp and avocado', usdPrice: 1600, category: 'Sushi' }
    ]
  };

  const products = (mockProducts[id] || []).map(p => ({
    ...p,
    merchantId: id,
    regionId: region.country,
    basePrice: Math.round(p.usdPrice * rate),
    image: `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80` // Generic food image
  }));

  res.json(products);
});

// --- ERROR HANDLING MIDDLEWARE ---
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Error Notification Node]', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      region: (req as any).regionalContext?.country || 'GLOBAL',
      timestamp: new Date().toISOString()
    }
  });
});

// --- VITE SETUP ---
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlobalDrop Registry Node running on port ${PORT}`);
  });
});
