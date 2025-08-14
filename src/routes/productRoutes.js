
const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');

router.get('/:id', ProductController.showDetail);
router.post('/purchase', ProductController.processPurchase);

module.exports = router;
