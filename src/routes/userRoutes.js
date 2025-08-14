
const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');

router.get('/', UserController.showHome);
router.get('/login', UserController.showLogin);
router.get('/register', UserController.showRegister);
router.post('/login', UserController.login);
router.post('/register', UserController.register);
router.get('/logout', UserController.logout);
router.get('/profile', UserController.showProfile);

module.exports = router;
