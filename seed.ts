import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import {
  countries,
  merchants,
  products,
  inventory,
} from './src/db/schema'; // ajusta la ruta si cambia

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

async function seed() {
  console.log('🌱 Seeding database...');

  // COUNTRIES
  await db.insert(countries).values([
    {
      id: 'COL',
      name: 'Colombia',
      mainCurrency: 'COP',
      locale: 'es-CO',
      taxRate: 1900,
    },
    {
      id: 'USA',
      name: 'United States',
      mainCurrency: 'USD',
      locale: 'en-US',
      taxRate: 700,
    },
    {
      id: 'POR',
      name: 'Portugal',
      mainCurrency: 'EUR',
      locale: 'pt-PT',
      taxRate: 2300,
    },
    {
      id: 'CHN',
      name: 'China',
      mainCurrency: 'CNY',
      locale: 'zh-CN',
      taxRate: 1300,
    },
    {
      id: 'RUS',
      name: 'Russia',
      mainCurrency: 'RUB',
      locale: 'ru-RU',
      taxRate: 2000,
    },
  ]).onConflictDoNothing();

  console.log('✅ Countries inserted');

  // MERCHANTS
  const merchantsInserted = await db
    .insert(merchants)
    .values([
      {
        name: 'Burger Capital',
        countryId: 'COL',
        category: 'Fast Food',
        address: 'Bogotá',
      },
      {
        name: 'Pizza World',
        countryId: 'USA',
        category: 'Pizza',
        address: 'New York',
      },
      {
        name: 'Lisbon Coffee',
        countryId: 'POR',
        category: 'Coffee',
        address: 'Lisbon',
      },
    ])
    .returning();

  console.log('✅ Merchants inserted');

  if (merchantsInserted.length > 0) {
    const burgerShop = merchantsInserted[0];
    const pizzaShop = merchantsInserted[1];

    const productsInserted = await db
      .insert(products)
      .values([
        {
          merchantId: burgerShop.id,
          name: 'Hamburguesa Doble',
          description: 'Hamburguesa con doble carne',
          basePrice: BigInt(25000),
          regionId: 'COL',
          imageUrl:
            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
        },
        {
          merchantId: burgerShop.id,
          name: 'Papas Grandes',
          description: 'Papas francesas grandes',
          basePrice: BigInt(12000),
          regionId: 'COL',
          imageUrl:
            'https://images.unsplash.com/photo-1576107232684-1279f390859f',
        },
        {
          merchantId: pizzaShop.id,
          name: 'Pepperoni Pizza',
          description: 'Classic pepperoni pizza',
          basePrice: BigInt(40000),
          regionId: 'USA',
          imageUrl:
            'https://images.unsplash.com/photo-1513104890138-7c749659a591',
        },
      ])
      .returning();

    console.log('✅ Products inserted');

    await db.insert(inventory).values(
      productsInserted.map((product) => ({
        productId: product.id,
        merchantId: product.merchantId!,
        stock: 100,
        lowStockThreshold: 10,
      }))
    );

    console.log('✅ Inventory inserted');
  }

  console.log('🎉 Seed completed');

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});