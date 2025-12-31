import { MongoClient } from 'mongodb';

const mongoUrl = 'mongodb://admin:password123@localhost:27018/ecommerce?authSource=admin';
const dbName = 'ecommerce';

let client;
let db;

export const initMongoDb = async () => {
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    
    db = client.db(dbName);
    console.log('✅ Connected to MongoDB.');

    console.log('🔍 creating indexes...');
    const productsCollection = db.collection('products');
    // Create a unique index on the 'name' field to prevent duplicate product names in the database
    await productsCollection.createIndex({ name: 1 }, { unique: true });
    console.log('✅ MongoDB indexes ready.');

  } catch (error) {
    console.error('❌ MongoDB Initialization Error:', error);
    process.exit(1);
  }
};

export const getMongoDbConnection = () => {
  if (!db) {
    throw new Error('MongoDB not initialized. Call initMongoDb() first.');
  }
  return db;
};

