import express from 'express';
import {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct
} from '../controllers/products.js';

const router = express.Router();

router.route('/')
  .post(createProduct) // Create a new product
  .get(getProducts);   // Get all products (optional filtering by category)

router.route('/:id')
  .get(getProduct)       // Get a specific product by ID
  .put(updateProduct)    // Update an existing product
  .delete(deleteProduct); // Delete a product

export default router;

