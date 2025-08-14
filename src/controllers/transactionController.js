
const Transaction = require('../models/transactionModel');
const midtransClient = require('midtrans-client');

class TransactionController {
  static async showHistory(req, res) {
    if (!req.session.user) {
      return res.redirect('/login');
    }

    try {
      const transactions = await Transaction.findByUserId(req.session.user.id);
      res.render('transaction/history', { 
        transactions,
        user: req.session.user,
        title: 'Transaction History' 
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async handleNotification(req, res) {
    try {
      const notification = req.body;
      const orderId = notification.order_id;
      const transactionStatus = notification.transaction_status;
      const fraudStatus = notification.fraud_status;

      let status = 'pending';
      
      if (transactionStatus === 'capture') {
        if (fraudStatus === 'challenge') {
          status = 'challenge';
        } else if (fraudStatus === 'accept') {
          status = 'success';
        }
      } else if (transactionStatus === 'settlement') {
        status = 'success';
      } else if (transactionStatus === 'cancel' || 
                 transactionStatus === 'deny' || 
                 transactionStatus === 'expire') {
        status = 'failed';
      } else if (transactionStatus === 'pending') {
        status = 'pending';
      }

      await Transaction.updateStatus(orderId, status);
      res.status(200).json({ status: 'OK' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server Error' });
    }
  }

  static async checkStatus(req, res) {
    try {
      const { order_id } = req.params;
      const transaction = await Transaction.findByOrderId(order_id);
      
      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found' });
      }

      res.json({ status: transaction.status });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server Error' });
    }
  }
}

module.exports = TransactionController;
