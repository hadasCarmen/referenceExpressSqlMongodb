import { ObjectId } from 'mongodb';

// Helper to validate ObjectId string
const isValidObjectId = (id) => ObjectId.isValid(id);

export const createOrder = async (mysqlConn, mongoDb, orderData) => {
  const { productId, quantity, customerName } = orderData;
  
  if (!isValidObjectId(productId)) {
    throw new Error('Invalid product ID');
  }

  // 1. Check if product exists in MongoDB to ensure valid product reference
  const product = await mongoDb.collection('products').findOne({ _id: new ObjectId(productId) });
  if (!product) {
    throw new Error('Product not found');
  }

  // 2. Calculate total price based on product price and quantity
  const totalPrice = (product.price * quantity).toFixed(2);

  // 3. Insert order into MySQL database
  // Note: productId is stored as a string reference to MongoDB _id
  const [result] = await mysqlConn.execute(
    'INSERT INTO orders (productId, quantity, customerName, totalPrice) VALUES (?, ?, ?, ?)',
    [productId, quantity, customerName, totalPrice]
  );

  const orderId = result.insertId;

  // 4. Update product statistics in MongoDB
  // Increment totalOrdersCount to track popularity
  await mongoDb.collection('products').updateOne(
    { _id: new ObjectId(productId) },
    { $inc: { totalOrdersCount: 1 } }
  );

  return {
    id: orderId,
    productId,
    quantity,
    customerName,
    totalPrice,
    orderDate: new Date() // Approximate, as DB has exact time
  };
};

export const getAllOrders = async (mysqlConn, productId) => {
  let query = 'SELECT * FROM orders';
  let params = [];

  if (productId) {
    query += ' WHERE productId = ?';
    params.push(productId);
  }

  const [rows] = await mysqlConn.execute(query, params);
  return rows;
};

export const getOrderById = async (mysqlConn, id) => {
  const [rows] = await mysqlConn.execute('SELECT * FROM orders WHERE id = ?', [id]);
  
  if (rows.length === 0) {
    throw new Error('Order not found');
  }
  
  return rows[0];
};

export const updateOrder = async (mysqlConn, mongoDb, id, updates) => {
  // Get existing order first to know old productId/quantity
  const oldOrder = await getOrderById(mysqlConn, id);
  
  // Updates
  let { quantity, customerName, productId } = updates;
  let totalPrice = oldOrder.totalPrice;
  let newProductId = productId || oldOrder.productId;
  let newQuantity = quantity !== undefined ? quantity : oldOrder.quantity;

  // If quantity or product changed, recalculate price
  if (quantity !== undefined || productId) {
    const product = await mongoDb.collection('products').findOne({ _id: new ObjectId(newProductId) });
    
    if (!product) {
       throw new Error('Product not found for update');
    }
    
    totalPrice = (product.price * newQuantity).toFixed(2);
  }

  // Update MySQL
  await mysqlConn.execute(
    'UPDATE orders SET quantity = ?, customerName = ?, totalPrice = ?, productId = ? WHERE id = ?',
    [newQuantity, customerName || oldOrder.customerName, totalPrice, newProductId, id]
  );

  // Handle Product ID change counter updates (Bonus)
  if (productId && productId !== oldOrder.productId) {
     // Decrement old
     await mongoDb.collection('products').updateOne(
       { _id: new ObjectId(oldOrder.productId) },
       { $inc: { totalOrdersCount: -1 } }
     );
     // Increment new
     await mongoDb.collection('products').updateOne(
        { _id: new ObjectId(newProductId) },
        { $inc: { totalOrdersCount: 1 } }
     );
  }

  return await getOrderById(mysqlConn, id);
};

export const deleteOrder = async (mysqlConn, mongoDb, id) => {
  const order = await getOrderById(mysqlConn, id); // Will throw if not found
  
  await mysqlConn.execute('DELETE FROM orders WHERE id = ?', [id]);
  
  // Decrement counter
  await mongoDb.collection('products').updateOne(
    { _id: new ObjectId(order.productId) },
    { $inc: { totalOrdersCount: -1 } }
  );
  
  return true;
};

