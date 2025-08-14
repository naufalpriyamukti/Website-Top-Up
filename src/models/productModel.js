
const db = require('../config/database');

class Product {
  static async findAll() {
    const query = 'SELECT * FROM products ORDER BY created_at DESC';
    return new Promise((resolve, reject) => {
      db.query(query, (err, result) => {
        if (err) reject(err);
        else {
          // Parse JSON packages for each product
          const products = result.map(product => {
            try {
              product.packages = JSON.parse(product.packages);
            } catch (e) {
              product.packages = [];
            }
            return product;
          });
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
          if (result[0]) {
            try {
              result[0].packages = JSON.parse(result[0].packages);
            } catch (e) {
              result[0].packages = [];
            }
          }
          resolve(result[0]);
        }
      });
    });
  }

  static async create(productData) {
    const query = 'INSERT INTO products (game_name, product_name, description, price, image_url, packages) VALUES (?, ?, ?, ?, ?, ?)';
    const packages = JSON.stringify(productData.packages || []);
    return new Promise((resolve, reject) => {
      db.query(query, [
        productData.game_name,
        productData.product_name,
        productData.description,
        productData.price,
        productData.image_url,
        packages
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }

  static async update(id, productData) {
    const query = 'UPDATE products SET game_name = ?, product_name = ?, description = ?, price = ?, image_url = ?, packages = ? WHERE id = ?';
    const packages = JSON.stringify(productData.packages || []);
    return new Promise((resolve, reject) => {
      db.query(query, [
        productData.game_name,
        productData.product_name,
        productData.description,
        productData.price,
        productData.image_url,
        packages,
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

  static async searchByName(searchTerm) {
    const query = 'SELECT * FROM products WHERE game_name LIKE ? OR product_name LIKE ? ORDER BY created_at DESC';
    const searchPattern = `%${searchTerm}%`;
    return new Promise((resolve, reject) => {
      db.query(query, [searchPattern, searchPattern], (err, result) => {
        if (err) reject(err);
        else {
          const products = result.map(product => {
            try {
              product.packages = JSON.parse(product.packages);
            } catch (e) {
              product.packages = [];
            }
            return product;
          });
          resolve(products);
        }
      });
    });
  }
}

module.exports = Product;
