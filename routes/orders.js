import express from 'express';
import {
  createOrder,
  getOrders,
  getOrder,
  updateOrder,
  deleteOrder
} from '../controllers/orders.js';

const router = express.Router();

router.route('/')
  .post(createOrder) // Create a new order
  .get(getOrders);   // Get all orders (optional filtering by productId)

router.route('/:id')
  .get(getOrder)       // Get a specific order by ID
  .put(updateOrder)    // Update an existing order
  .delete(deleteOrder); // Delete an order

export default router;

