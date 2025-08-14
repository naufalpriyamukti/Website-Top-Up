
const express = require('express');
const router = express.Router();
const TransactionController = require('../controllers/transactionController');

router.get('/history', TransactionController.showHistory);
router.post('/notification', TransactionController.handleNotification);
router.get('/status/:order_id', TransactionController.checkStatus);

module.exports = router;
