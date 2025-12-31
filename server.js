import express from 'express';
import dotenv from 'dotenv';
import { initSqlDb, getMysqlConnection } from './utils/mysql.js';
import { initMongoDb, getMongoDbConnection } from './utils/mongodb.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(express.json());

// Database Initialization
const startServer = async () => {
  await initSqlDb();
  await initMongoDb();

  // Middleware to attach database connections to the request object
  // This allows controllers to access db instances via req.mysqlConn and req.mongoDbConn
  app.use((req, res, next) => {
    req.mysqlConn = getMysqlConnection();
    req.mongoDbConn = getMongoDbConnection();
    next();
  });

  // Routes
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);

  // Global Error Handling
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
};

startServer();

