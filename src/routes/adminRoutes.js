
const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');

router.get('/', AdminController.showDashboard);
router.get('/add-product', AdminController.showAddProduct);
router.post('/add-product', AdminController.getUploadMiddleware(), AdminController.addProduct);
router.get('/edit-product/:id', AdminController.showEditProduct);
router.post('/edit-product/:id', AdminController.getUploadMiddleware(), AdminController.updateProduct);
router.post('/delete-product/:id', AdminController.deleteProduct);

module.exports = router;
