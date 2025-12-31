import * as OrderService from '../services/order.service.js';

export const createOrder = async (req, res) => {
  try {
    const order = await OrderService.createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    // Check for specific service errors to return the correct 404 HTTP status code
    if (error.message === 'Invalid product ID' || error.message === 'Product not found') {
      return res.status(404).json({ error: error.message }); // 404 per specs for invalid product
    }
    res.status(500).json({ error: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await OrderService.getAllOrders(req.query.productId);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await OrderService.getOrderById(req.params.id);
    res.json(order);
  } catch (error) {
    // Map 'Order not found' service error to 404 Not Found response
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const order = await OrderService.updateOrder(req.params.id, req.body);
    res.json(order);
  } catch (error) {
    // Handle both Order not found and Product not found errors with 404
    if (error.message === 'Order not found' || error.message.includes('Product not found')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    await OrderService.deleteOrder(req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    // Map 'Order not found' service error to 404 Not Found response
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

