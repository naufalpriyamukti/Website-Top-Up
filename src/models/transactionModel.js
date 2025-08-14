
const db = require('../config/database');

class Transaction {
  static async create(transactionData) {
    const query = `
      INSERT INTO transactions 
      (user_id, product_id, package_selected, user_game_id, amount, status, midtrans_order_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
      db.query(query, [
        transactionData.user_id,
        transactionData.product_id,
        transactionData.package_selected,
        transactionData.user_game_id,
        transactionData.amount,
        transactionData.status || 'pending',
        transactionData.midtrans_order_id
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findByUserId(userId) {
    const query = `
      SELECT t.*, p.game_name, p.product_name 
      FROM transactions t 
      JOIN products p ON t.product_id = p.id 
      WHERE t.user_id = ? 
      ORDER BY t.created_at DESC
    `;
    return new Promise((resolve, reject) => {
      db.query(query, [userId], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findAll() {
    const query = `
      SELECT t.*, p.game_name, p.product_name, u.username 
      FROM transactions t 
      JOIN products p ON t.product_id = p.id 
      JOIN users u ON t.user_id = u.id 
      ORDER BY t.created_at DESC
    `;
    return new Promise((resolve, reject) => {
      db.query(query, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async updateStatus(orderId, status) {
    const query = 'UPDATE transactions SET status = ? WHERE midtrans_order_id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [status, orderId], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findByOrderId(orderId) {
    const query = 'SELECT * FROM transactions WHERE midtrans_order_id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [orderId], (err, result) => {
        if (err) reject(err);
        else resolve(result[0]);
      });
    });
  }
}

module.exports = Transaction;
