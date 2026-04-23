import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db';
import productRoutes from './routes/products';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/products', productRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Stockr API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err);
    process.exit(1);
  });
