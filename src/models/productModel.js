
const db = require('../config/database');

class Product {
  static async create(productData) {
    const query = 'INSERT INTO products (game_name, product_name, description, price, image_url, packages) VALUES (?, ?, ?, ?, ?, ?)';
    return new Promise((resolve, reject) => {
      db.query(query, [
        productData.game_name,
        productData.product_name,
        productData.description,
        productData.price,
        productData.image_url,
        JSON.stringify(productData.packages)
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async findAll() {
    const query = 'SELECT * FROM products ORDER BY created_at DESC';
    return new Promise((resolve, reject) => {
      db.query(query, (err, result) => {
        if (err) reject(err);
        else {
          const products = result.map(product => ({
            ...product,
            packages: JSON.parse(product.packages || '[]')
          }));
          resolve(products);
        }
      });
    });
  }

  static async findById(id) {
    const query = 'SELECT * FROM products WHERE id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [id], (err, result) => {
        if (err) reject(err);
        else {
          const product = result[0];
          if (product) {
            product.packages = JSON.parse(product.packages || '[]');
          }
          resolve(product);
        }
      });
    });
  }

  static async update(id, productData) {
    const query = 'UPDATE products SET game_name = ?, product_name = ?, description = ?, price = ?, image_url = ?, packages = ? WHERE id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [
        productData.game_name,
        productData.product_name,
        productData.description,
        productData.price,
        productData.image_url,
        JSON.stringify(productData.packages),
        id
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async delete(id) {
    const query = 'DELETE FROM products WHERE id = ?';
    return new Promise((resolve, reject) => {
      db.query(query, [id], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }
}

module.exports = Product;
