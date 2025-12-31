import express from 'express';
import * as ProductController from '../controllers/products.js';

const router = express.Router();

// POST /api/products - Create a new product
router.post('/', ProductController.createProduct);

// GET /api/products - Get all products (optional filtering by category)
router.get('/', ProductController.getProducts);

// GET /api/products/:id - Get a specific product by ID
router.get('/:id', ProductController.getProduct);

// PUT /api/products/:id - Update an existing product
router.put('/:id', ProductController.updateProduct);

// DELETE /api/products/:id - Delete a product
router.delete('/:id', ProductController.deleteProduct);

export default router;

