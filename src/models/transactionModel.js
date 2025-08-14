
const db = require('../config/database');

class Transaction {
  static async create(transactionData) {
    const query = `INSERT INTO transactions 
      (user_id, product_id, package_selected, user_game_id, amount, midtrans_order_id, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    return new Promise((resolve, reject) => {
      db.query(query, [
        transactionData.user_id,
        transactionData.product_id,
        transactionData.package_selected,
        transactionData.user_game_id,
        transactionData.amount,
        transactionData.midtrans_order_id,
        transactionData.status || 'pending'
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findByUserId(userId) {
    const query = `SELECT t.*, p.game_name, p.product_name, p.image_url 
                   FROM transactions t 
                   JOIN products p ON t.product_id = p.id 
                   WHERE t.user_id = ? 
                   ORDER BY t.created_at DESC`;
    
    return new Promise((resolve, reject) => {
      db.query(query, [userId], (err, result) => {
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

  static async updateStatus(orderId, status) {
    const query = 'UPDATE transactions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE midtrans_order_id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [status, orderId], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findAll() {
    const query = `SELECT t.*, p.game_name, p.product_name, p.image_url, u.username, u.email 
                   FROM transactions t 
                   JOIN products p ON t.product_id = p.id 
                   JOIN users u ON t.user_id = u.id 
                   ORDER BY t.created_at DESC`;
    
    return new Promise((resolve, reject) => {
      db.query(query, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async getStatistics() {
    const queries = {
      total_revenue: 'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE status = "success"',
      total_transactions: 'SELECT COUNT(*) as total FROM transactions',
      pending_transactions: 'SELECT COUNT(*) as total FROM transactions WHERE status = "pending"',
      success_transactions: 'SELECT COUNT(*) as total FROM transactions WHERE status = "success"'
    };

    const results = {};
    
    return new Promise((resolve, reject) => {
      const executeQuery = (key, query) => {
        return new Promise((res, rej) => {
          db.query(query, (err, result) => {
            if (err) rej(err);
            else {
              results[key] = result[0].total;
              res();
            }
          });
        });
      };

      Promise.all([
        executeQuery('total_revenue', queries.total_revenue),
        executeQuery('total_transactions', queries.total_transactions),
        executeQuery('pending_transactions', queries.pending_transactions),
        executeQuery('success_transactions', queries.success_transactions)
      ]).then(() => resolve(results))
        .catch(reject);
    });
  }
}

module.exports = Transaction;
