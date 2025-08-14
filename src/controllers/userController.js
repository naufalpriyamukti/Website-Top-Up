
const User = require('../models/userModel');
const Product = require('../models/productModel');

class UserController {
  static async showHome(req, res) {
    try {
      const products = await Product.findAll();
      res.render('home', { 
        products, 
        user: req.session.user,
        title: 'Game Top-Up Shop' 
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  }

  static async showLogin(req, res) {
    const success = req.query.success === '1';
    res.render('auth/login', { title: 'Login', error: null, success });
  }

  static async showRegister(req, res) {
    res.render('auth/register', { title: 'Register', error: null });
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const user = await User.findByEmail(email);

      if (!user) {
        return res.render('auth/login', { 
          title: 'Login', 
          error: 'Email atau password salah' 
        });
      }

      const isValid = await User.verifyPassword(password, user.password);
      if (!isValid) {
        return res.render('auth/login', { 
          title: 'Login', 
          error: 'Email atau password salah' 
        });
      }

      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      };

      if (user.role === 'admin') {
        res.redirect('/admin');
      } else {
        res.redirect('/');
      }
    } catch (error) {
      console.error(error);
      res.render('auth/login', { 
        title: 'Login', 
        error: 'Terjadi kesalahan server' 
      });
    }
  }

  static async register(req, res) {
    try {
      const { username, email, password, confirmPassword, role } = req.body;

      if (password !== confirmPassword) {
        return res.render('auth/register', { 
          title: 'Register', 
          error: 'Password tidak cocok' 
        });
      }

      if (!role || !['user', 'admin'].includes(role)) {
        return res.render('auth/register', { 
          title: 'Register', 
          error: 'Pilih role yang valid' 
        });
      }

      if (password.length < 6) {
        return res.render('auth/register', { 
          title: 'Register', 
          error: 'Password minimal 6 karakter' 
        });
      }

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.render('auth/register', { 
          title: 'Register', 
          error: 'Email sudah terdaftar' 
        });
      }

      await User.create({ username, email, password, role });
      res.redirect('/login?success=1');
    } catch (error) {
      console.error(error);
      res.render('auth/register', { 
        title: 'Register', 
        error: 'Terjadi kesalahan server' 
      });
    }
  }

  static logout(req, res) {
    req.session.destroy();
    res.redirect('/');
  }

  static async showProfile(req, res) {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    res.render('user/profile', { 
      user: req.session.user,
      title: 'Profile' 
    });
  }
}

module.exports = UserController;
