import { Request, Response } from 'express';
import Product from '../models/Product';

// Generates a SKU like "ELEC-A3F2" based on category prefix + random alphanumeric
function generateSKU(category: string): string {
  const prefix = category.slice(0, 4).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${random}`;
}

async function uniqueSKU(category: string): Promise<string> {
  let sku: string;
  let attempts = 0;
  do {
    sku = generateSKU(category);
    const existing = await Product.findOne({ sku });
    if (!existing) return sku;
    attempts++;
  } while (attempts < 10);
  return `${category.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
}

// GET /api/products
export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category, status, search, page = '1', limit = '20' } = req.query;
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    let products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .exec();

    if (status) products = products.filter((p) => p.status === status);

    const total = await Product.countDocuments(filter);
    res.json({ data: products, meta: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// GET /api/products/:id
export const getProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// POST /api/products  — SKU is auto-generated server-side
export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, category, price, stock } = req.body;
    const nameExists = await Product.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } });
    if (nameExists) {
      return res.status(409).json({ error: 'A product with this name already exists' });
    }
    const sku = await uniqueSKU(category);
    const product = await Product.create({ name: name.trim(), category, price, stock, sku });
    res.status(201).json(product);
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'SKU collision — please try again' });
    }
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/products/:id
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PATCH /api/products/:id/stock
export const adjustStock = async (req: Request, res: Response) => {
  try {
    const { delta } = req.body as { delta: number };
    if (typeof delta !== 'number') {
      return res.status(400).json({ error: '`delta` must be a number' });
    }
    const current = await Product.findById(req.params.id);
    if (!current) return res.status(404).json({ error: 'Product not found' });

    const newStock = current.stock + delta;
    if (newStock < 0) {
      return res.status(400).json({ error: `Cannot remove ${Math.abs(delta)} — only ${current.stock} in stock` });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { stock: newStock } },
      { new: true, runValidators: true }
    );
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PATCH /api/products/:id/price  — discount by flat amount or percentage
export const adjustPrice = async (req: Request, res: Response) => {
  try {
    const { type, value } = req.body as { type: 'flat' | 'percent'; value: number };
    if (!['flat', 'percent'].includes(type)) {
      return res.status(400).json({ error: '`type` must be "flat" or "percent"' });
    }
    if (typeof value !== 'number' || value <= 0) {
      return res.status(400).json({ error: '`value` must be a positive number' });
    }
    const current = await Product.findById(req.params.id);
    if (!current) return res.status(404).json({ error: 'Product not found' });

    let newPrice = type === 'flat'
      ? current.price - value
      : current.price * (1 - value / 100);

    if (newPrice < 0) {
      return res.status(400).json({ error: 'Discount would result in a negative price' });
    }
    newPrice = Math.round(newPrice * 100) / 100;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { price: newPrice } },
      { new: true, runValidators: true }
    );
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
};
