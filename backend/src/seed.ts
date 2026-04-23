import 'dotenv/config';
import { connectDB } from './db';
import Product from './models/Product';

const seed = [
  { name: 'Wireless Keyboard', sku: 'ELKB-001', category: 'Electronics', price: 79.99, stock: 34 },
  { name: 'USB-C Hub 7-port',  sku: 'ELUB-002', category: 'Electronics', price: 49.99, stock: 7  },
  { name: 'Noise-Cancel Headphones', sku: 'ELNC-003', category: 'Electronics', price: 199.99, stock: 0 },
  { name: 'Merino Wool Tee',   sku: 'CLMT-004', category: 'Clothing',     price: 44.00,  stock: 52 },
  { name: 'Running Shorts',    sku: 'CLRS-005', category: 'Clothing',     price: 28.00,  stock: 3  },
  { name: 'Organic Coffee 500g', sku: 'FDOC-006', category: 'Food',       price: 16.50,  stock: 120},
  { name: 'Cordless Drill',    sku: 'TLCD-007', category: 'Tools',        price: 129.00, stock: 8  },
  { name: 'Measuring Tape 5m', sku: 'TLMT-008', category: 'Tools',        price: 12.99,  stock: 0  },
];

async function main() {
  await connectDB();
  await Product.deleteMany({});
  const inserted = await Product.insertMany(seed);
  console.log(`Seeded ${inserted.length} products.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
