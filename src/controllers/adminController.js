
const Product = require('../models/productModel');
const Transaction = require('../models/transactionModel');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'src/public/images/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

class AdminController {
  static async showDashboard(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    try {
      const products = await Product.findAll();
      const transactions = await Transaction.findAll();
      
      res.render('admin/dashboard', { 
        products, 
        transactions,
        user: req.session.user,
        title: 'Admin Dashboard' 
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async showAddProduct(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    res.render('admin/add-product', { 
      user: req.session.user,
      title: 'Add Product',
      error: null 
    });
  }

  static async addProduct(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    try {
      const { game_name, product_name, description, packages } = req.body;
      const image_url = req.file ? `/images/${req.file.filename}` : null;

      let parsedPackages = [];
      if (packages) {
        parsedPackages = JSON.parse(packages);
      }

      await Product.create({
        game_name,
        product_name,
        description,
        price: parsedPackages[0]?.price || 0,
        image_url,
        packages: parsedPackages
      });

      res.redirect('/admin?success=1');
    } catch (error) {
      console.error(error);
      res.render('admin/add-product', { 
        user: req.session.user,
        title: 'Add Product',
        error: 'Terjadi kesalahan saat menambah produk' 
      });
    }
  }

  static async showEditProduct(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    try {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).send('Product not found');
      }

      res.render('admin/edit-product', { 
        product,
        user: req.session.user,
        title: 'Edit Product',
        error: null 
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async updateProduct(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    try {
      const { game_name, product_name, description, packages } = req.body;
      const productId = req.params.id;
      
      const existingProduct = await Product.findById(productId);
      const image_url = req.file ? `/images/${req.file.filename}` : existingProduct.image_url;

      let parsedPackages = [];
      if (packages) {
        parsedPackages = JSON.parse(packages);
      }

      await Product.update(productId, {
        game_name,
        product_name,
        description,
        price: parsedPackages[0]?.price || 0,
        image_url,
        packages: parsedPackages
      });

      res.redirect('/admin?success=2');
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async deleteProduct(req, res) {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/login');
    }

    try {
      await Product.delete(req.params.id);
      res.redirect('/admin?success=3');
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static getUploadMiddleware() {
    return upload.single('product_image');
  }
}

module.exports = AdminController;
