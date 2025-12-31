import * as ProductService from '../services/product.service.js';

export const createProduct = async (req, res) => {
  try {
    const product = await ProductService.createProduct(req.mongoDbConn, req.body);
    // Convert _id to string id for response consistency
    const response = { ...product, id: product._id.toString() }; 
    res.status(201).json(response);
  } catch (error) {
    // Check for specific error messages to return appropriate HTTP status codes
    if (error.message === 'Product with this name already exists') {
      return res.status(409).json({ error: error.message }); // 409 Conflict for duplicate names
    }
    res.status(500).json({ error: error.message });
  }
};

export const getProducts = async (req, res) => {
  try {
    const products = await ProductService.getAllProducts(req.mongoDbConn, req.query.category);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await ProductService.getProductById(req.mongoDbConn, req.params.id);
    res.json(product);
  } catch (error) {
    if (error.message === 'Invalid product ID format') {
      return res.status(400).json({ error: error.message });
    }
    if (error.message === 'Product not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await ProductService.updateProduct(req.mongoDbConn, req.params.id, req.body);
    res.json(product);
  } catch (error) {
    if (error.message === 'Invalid product ID format') {
      return res.status(400).json({ error: error.message }); // 400 Bad Request for invalid ID format
    }
    if (error.message === 'Product not found') {
      return res.status(404).json({ error: error.message }); // 404 Not Found if product doesn't exist
    }
    if (error.message === 'Product with this name already exists') {
      return res.status(409).json({ error: error.message }); // 409 Conflict for duplicate names
    }
    res.status(500).json({ error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await ProductService.deleteProduct(req.mongoDbConn, req.params.id);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    if (error.message === 'Invalid product ID format') {
      return res.status(400).json({ error: error.message });
    }
    if (error.message === 'Product not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

