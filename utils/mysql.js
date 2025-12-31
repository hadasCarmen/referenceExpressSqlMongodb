import mysql from 'mysql2/promise';

let connection;

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
};

export const initSqlDb = async () => {
  try {
    // First connect without specifying a database to check if it exists or create it
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 Checking MySQL database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ecommerce`);
    console.log('✅ MySQL database checked/created.');

    // Close the initial connection and reconnect with the 'ecommerce' database selected
    await connection.end();
    connection = await mysql.createConnection({
      ...dbConfig,
      database: 'ecommerce'
    });

    console.log('🔍 Checking MySQL tables...');
    // Create 'orders' table if it doesn't exist to ensure schema readiness
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        productId VARCHAR(24) NOT NULL,
        quantity INT NOT NULL,
        customerName VARCHAR(255) NOT NULL,
        totalPrice DECIMAL(10,2) NOT NULL,
        orderDate DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await connection.query(createTableQuery);
    console.log('✅ MySQL orders table ready.');
    
  } catch (error) {
    console.error('❌ MySQL Initialization Error:', error);
    process.exit(1);
  }
};

export const getMysqlConnection = () => {
  if (!connection) {
    throw new Error('MySQL connection not initialized. Call initSqlDb() first.');
  }
  return connection;
};

