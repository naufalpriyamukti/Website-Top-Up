
const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'topup_game_shop'
});

connection.connect((err) => {
  if (err) {
    console.error('Database connection failed: ' + err.stack);
    console.log('Please make sure MySQL is running and database is created');
    return;
  }
  console.log('Connected to MySQL database as id ' + connection.threadId);
});

module.exports = connection;
