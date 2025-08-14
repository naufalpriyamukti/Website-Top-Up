
const Product = require('../models/productModel');
const Transaction = require('../models/transactionModel');
const midtransClient = require('midtrans-client');

class ProductController {
  static async showDetail(req, res) {
    try {
      const productId = req.params.id;
      const product = await Product.findById(productId);
      
      if (!product) {
        return res.status(404).send('Product not found');
      }

      res.render('product/detail', { 
        product, 
        user: req.session.user,
        title: product.product_name 
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async processPurchase(req, res) {
    try {
      if (!req.session.user) {
        return res.redirect('/login');
      }

      const { product_id, package_selected, user_game_id } = req.body;
      const product = await Product.findById(product_id);
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const selectedPackage = product.packages.find(pkg => pkg.name === package_selected);
      if (!selectedPackage) {
        return res.status(400).json({ error: 'Invalid package selected' });
      }

      const orderId = `ORDER-${Date.now()}-${req.session.user.id}`;

      // Create Midtrans snap
      const snap = new midtransClient.Snap({
        isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
        serverKey: process.env.MIDTRANS_SERVER_KEY
      });

      const parameter = {
        transaction_details: {
          order_id: orderId,
          gross_amount: selectedPackage.price
        },
        credit_card: {
          secure: true
        },
        customer_details: {
          first_name: req.session.user.username,
          email: req.session.user.email
        }
      };

      const transaction = await snap.createTransaction(parameter);

      // Save transaction to database
      await Transaction.create({
        user_id: req.session.user.id,
        product_id: product_id,
        package_selected: package_selected,
        user_game_id: user_game_id,
        amount: selectedPackage.price,
        status: 'pending',
        midtrans_order_id: orderId
      });

      res.json({
        token: transaction.token,
        redirect_url: transaction.redirect_url
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server Error' });
    }
  }
}

module.exports = ProductController;
