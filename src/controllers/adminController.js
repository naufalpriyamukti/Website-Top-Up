
const Product = require('../models/productModel');
const Transaction = require('../models/transactionModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Buat direktori upload jika belum ada
const uploadDir = 'src/public/images';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware to check admin access
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.redirect('/login');
  }
  next();
};

const showDashboard = async (req, res) => {
  try {
    const stats = await Transaction.getStatistics();
    const recentTransactions = await Transaction.findAll();
    const products = await Product.findAll();

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      user: req.session.user,
      stats: stats,
      recentTransactions: recentTransactions.slice(0, 10), // Show latest 10
      totalProducts: products.length,
      error: null
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      user: req.session.user,
      stats: { total_revenue: 0, total_transactions: 0, pending_transactions: 0, success_transactions: 0 },
      recentTransactions: [],
      totalProducts: 0,
      error: 'Gagal memuat dashboard'
    });
  }
};

const showAddProduct = (req, res) => {
  res.render('admin/add-product', {
    title: 'Tambah Produk',
    user: req.session.user,
    product: null,
    error: null,
    success: null
  });
};

const showEditProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.redirect('/admin/products?error=Produk tidak ditemukan');
    }

    res.render('admin/add-product', {
      title: 'Edit Produk',
      user: req.session.user,
      product: product,
      error: null,
      success: null
    });
  } catch (error) {
    console.error('Edit product error:', error);
    res.redirect('/admin/products?error=Gagal memuat produk');
  }
};

const createProduct = async (req, res) => {
  try {
    const { game_name, product_name, description, price, packages } = req.body;
    
    if (!game_name || !product_name || !description || !price) {
      return res.render('admin/add-product', {
        title: 'Tambah Produk',
        user: req.session.user,
        product: null,
        error: 'Semua field harus diisi',
        success: null
      });
    }

    let image_url = '/images/default-product.jpg';
    if (req.file) {
      image_url = '/images/' + req.file.filename;
    }

    // Parse packages JSON
    let parsedPackages = [];
    if (packages) {
      try {
        parsedPackages = JSON.parse(packages);
      } catch (e) {
        return res.render('admin/add-product', {
          title: 'Tambah Produk',
          user: req.session.user,
          product: null,
          error: 'Format packages tidak valid',
          success: null
        });
      }
    }

    await Product.create({
      game_name,
      product_name,
      description,
      price: parseFloat(price),
      image_url,
      packages: parsedPackages
    });

    res.render('admin/add-product', {
      title: 'Tambah Produk',
      user: req.session.user,
      product: null,
      error: null,
      success: 'Produk berhasil ditambahkan!'
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.render('admin/add-product', {
      title: 'Tambah Produk',
      user: req.session.user,
      product: null,
      error: 'Gagal menambahkan produk',
      success: null
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { game_name, product_name, description, price, packages } = req.body;
    const productId = req.params.id;

    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      return res.redirect('/admin/products?error=Produk tidak ditemukan');
    }

    let image_url = existingProduct.image_url;
    if (req.file) {
      image_url = '/images/' + req.file.filename;
      
      // Delete old image if it's not the default
      if (existingProduct.image_url !== '/images/default-product.jpg') {
        const oldImagePath = path.join(__dirname, '..', 'public', existingProduct.image_url);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }

    let parsedPackages = [];
    if (packages) {
      try {
        parsedPackages = JSON.parse(packages);
      } catch (e) {
        return res.render('admin/add-product', {
          title: 'Edit Produk',
          user: req.session.user,
          product: existingProduct,
          error: 'Format packages tidak valid',
          success: null
        });
      }
    }

    await Product.update(productId, {
      game_name,
      product_name,
      description,
      price: parseFloat(price),
      image_url,
      packages: parsedPackages
    });

    res.render('admin/add-product', {
      title: 'Edit Produk',
      user: req.session.user,
      product: await Product.findById(productId),
      error: null,
      success: 'Produk berhasil diupdate!'
    });
  } catch (error) {
    console.error('Update product error:', error);
    const product = await Product.findById(req.params.id);
    res.render('admin/add-product', {
      title: 'Edit Produk',
      user: req.session.user,
      product: product,
      error: 'Gagal mengupdate produk',
      success: null
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.json({ success: false, message: 'Produk tidak ditemukan' });
    }

    // Delete image file if it's not the default
    if (product.image_url !== '/images/default-product.jpg') {
      const imagePath = path.join(__dirname, '..', 'public', product.image_url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Product.delete(productId);
    res.json({ success: true, message: 'Produk berhasil dihapus' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.json({ success: false, message: 'Gagal menghapus produk' });
  }
};

const showProducts = async (req, res) => {
  try {
    const products = await Product.findAll();
    res.render('admin/products', {
      title: 'Kelola Produk',
      user: req.session.user,
      products: products,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    console.error('Show products error:', error);
    res.render('admin/products', {
      title: 'Kelola Produk',
      user: req.session.user,
      products: [],
      error: 'Gagal memuat produk',
      success: null
    });
  }
};

const showTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll();
    res.render('admin/transactions', {
      title: 'Kelola Transaksi',
      user: req.session.user,
      transactions: transactions,
      error: null
    });
  } catch (error) {
    console.error('Show transactions error:', error);
    res.render('admin/transactions', {
      title: 'Kelola Transaksi',
      user: req.session.user,
      transactions: [],
      error: 'Gagal memuat transaksi'
    });
  }
};

module.exports = {
  requireAdmin,
  upload,
  showDashboard,
  showAddProduct,
  showEditProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  showProducts,
  showTransactions
};
