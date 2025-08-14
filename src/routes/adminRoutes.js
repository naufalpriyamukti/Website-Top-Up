
const express = require('express');
const router = express.Router();
const { 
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
} = require('../controllers/adminController');

// Middleware untuk semua route admin
router.use(requireAdmin);

// Dashboard
router.get('/', showDashboard);
router.get('/dashboard', showDashboard);

// Product management
router.get('/products', showProducts);
router.get('/products/add', showAddProduct);
router.post('/products/add', upload.single('image'), createProduct);
router.get('/products/edit/:id', showEditProduct);
router.post('/products/edit/:id', upload.single('image'), updateProduct);
router.delete('/products/:id', deleteProduct);

// Transaction management
router.get('/transactions', showTransactions);

module.exports = router;
