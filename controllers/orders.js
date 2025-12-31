import * as OrderService from '../services/order.service.js';

export const createOrder = async (req, res) => {
  try {
    const { mysqlConn, mongoDbConn } = req;
    const order = await OrderService.createOrder(mysqlConn, mongoDbConn, req.body);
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
    const { mysqlConn } = req;
    const orders = await OrderService.getAllOrders(mysqlConn, req.query.productId);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const { mysqlConn } = req;
    const order = await OrderService.getOrderById(mysqlConn, req.params.id);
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
    const { mysqlConn, mongoDbConn } = req;
    const order = await OrderService.updateOrder(mysqlConn, mongoDbConn, req.params.id, req.body);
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
    const { mysqlConn, mongoDbConn } = req;
    await OrderService.deleteOrder(mysqlConn, mongoDbConn, req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    // Map 'Order not found' service error to 404 Not Found response
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

