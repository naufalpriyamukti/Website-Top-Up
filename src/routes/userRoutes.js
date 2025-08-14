
const express = require('express');
const router = express.Router();
const { 
  showHome, 
  showLogin, 
  showRegister, 
  register, 
  login, 
  logout, 
  showProfile,
  searchProducts
} = require('../controllers/userController');

// Public routes
router.get('/', showHome);
router.get('/login', showLogin);
router.get('/register', showRegister);
router.post('/register', register);
router.post('/login', login);
router.get('/search', searchProducts);

// Protected routes
router.get('/logout', logout);
router.get('/profile', showProfile);

module.exports = router;
