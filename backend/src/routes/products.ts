import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  adjustStock,
  adjustPrice,
  deleteProduct,
} from '../controllers/product.controller';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.patch('/:id/stock', adjustStock);
router.patch('/:id/price', adjustPrice);
router.delete('/:id', deleteProduct);

export default router;
