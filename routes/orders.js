import express from 'express';
import * as OrderController from '../controllers/orders.js';

const router = express.Router();

// POST /api/orders - Create a new order
router.post('/', OrderController.createOrder);

// GET /api/orders - Get all orders (optional filtering by productId)
router.get('/', OrderController.getOrders);

// GET /api/orders/:id - Get a specific order by ID
router.get('/:id', OrderController.getOrder);

// PUT /api/orders/:id - Update an existing order
router.put('/:id', OrderController.updateOrder);

// DELETE /api/orders/:id - Delete an order
router.delete('/:id', OrderController.deleteOrder);

export default router;

