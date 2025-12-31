import { ObjectId } from 'mongodb';
import { getMongoDbConnection } from '../utils/mongodb.js';

export const createProduct = async (productData) => {
  const db = getMongoDbConnection();
  const product = {
    ...productData,
    stock: productData.stock || 0,
    totalOrdersCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  try {
    const result = await db.collection('products').insertOne(product);
    return { ...product, id: result.insertedId };
  } catch (error) {
    // Handle MongoDB duplicate key error (code 11000) for unique fields (e.g., name)
    if (error.code === 11000) {
      throw new Error('Product with this name already exists');
    }
    throw error;
  }
};

export const getAllProducts = async (category) => {
  const db = getMongoDbConnection();
  const query = category ? { category } : {};
  return await db.collection('products').find(query).toArray();
};

export const getProductById = async (id) => {
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid product ID format');
  }
  
  const db = getMongoDbConnection();
  const product = await db.collection('products').findOne({ _id: new ObjectId(id) });
  
  if (!product) {
    throw new Error('Product not found');
  }
  
  return product;
};

export const updateProduct = async (id, updates) => {
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid product ID format');
  }

  const db = getMongoDbConnection();
  const updateData = {
    ...updates,
    updatedAt: new Date()
  };

  try {
    const result = await db.collection('products').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) { 
       // If result is null, it means no document matched the ID to update
       throw new Error('Product not found');
    }
    return result;
  } catch (error) {
    // Handle duplicate key error during update
    if (error.code === 11000) {
      throw new Error('Product with this name already exists');
    }
    // If we manually threw 'Product not found', rethrow it
    throw error;
  }
};

export const deleteProduct = async (id) => {
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid product ID format');
  }

  const db = getMongoDbConnection();
  const result = await db.collection('products').deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) {
    throw new Error('Product not found');
  }
  
  return true;
};

