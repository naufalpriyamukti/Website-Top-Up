
const User = require('../models/userModel');
const Product = require('../models/productModel');
const bcrypt = require('bcryptjs');

const showHome = async (req, res) => {
  try {
    const products = await Product.findAll();
    const user = req.session.user || null;
    res.render('home', { 
      title: 'Home', 
      user: user, 
      products: products,
      error: null 
    });
  } catch (error) {
    console.error('Error loading home page:', error);
    res.render('home', { 
      title: 'Home', 
      user: req.session.user || null, 
      products: [],
      error: 'Gagal memuat produk' 
    });
  }
};

const showLogin = (req, res) => {
  res.render('auth/login', { 
    title: 'Login', 
    user: null, 
    error: null 
  });
};

const showRegister = (req, res) => {
  res.render('auth/register', { 
    title: 'Register', 
    user: null, 
    error: null 
  });
};

const register = async (req, res) => {
  try {
    const { username, email, password, confirmPassword, role } = req.body;

    // Validasi input
    if (!username || !email || !password || !confirmPassword || !role) {
      return res.render('auth/register', { 
        title: 'Register', 
        user: null, 
        error: 'Semua field harus diisi' 
      });
    }

    if (password !== confirmPassword) {
      return res.render('auth/register', { 
        title: 'Register', 
        user: null, 
        error: 'Password dan konfirmasi password tidak cocok' 
      });
    }

    if (password.length < 6) {
      return res.render('auth/register', { 
        title: 'Register', 
        user: null, 
        error: 'Password minimal 6 karakter' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.render('auth/register', { 
        title: 'Register', 
        user: null, 
        error: 'Email sudah terdaftar' 
      });
    }

    // Create new user
    await User.create({
      username,
      email,
      password,
      role
    });

    res.redirect('/login?message=Registrasi berhasil, silakan login');
  } catch (error) {
    console.error('Registration error:', error);
    res.render('auth/register', { 
      title: 'Register', 
      user: null, 
      error: 'Terjadi kesalahan sistem' 
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render('auth/login', { 
        title: 'Login', 
        user: null, 
        error: 'Email dan password harus diisi' 
      });
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return res.render('auth/login', { 
        title: 'Login', 
        user: null, 
        error: 'Email atau password salah' 
      });
    }

    const isValid = await User.verifyPassword(password, user.password);
    if (!isValid) {
      return res.render('auth/login', { 
        title: 'Login', 
        user: null, 
        error: 'Email atau password salah' 
      });
    }

    // Create session
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    // Redirect based on role
    if (user.role === 'admin') {
      res.redirect('/admin/dashboard');
    } else {
      res.redirect('/');
    }
  } catch (error) {
    console.error('Login error:', error);
    res.render('auth/login', { 
      title: 'Login', 
      user: null, 
      error: 'Terjadi kesalahan sistem' 
    });
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
};

const showProfile = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.redirect('/login');
    }

    const user = await User.findById(req.session.user.id);
    res.render('user/profile', { 
      title: 'Profile', 
      user: user,
      error: null,
      success: null 
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.render('user/profile', { 
      title: 'Profile', 
      user: req.session.user,
      error: 'Gagal memuat profil',
      success: null 
    });
  }
};

const searchProducts = async (req, res) => {
  try {
    const searchTerm = req.query.q || '';
    const products = searchTerm ? 
      await Product.searchByName(searchTerm) : 
      await Product.findAll();
    
    const user = req.session.user || null;
    res.render('home', { 
      title: 'Hasil Pencarian', 
      user: user, 
      products: products,
      searchTerm: searchTerm,
      error: null 
    });
  } catch (error) {
    console.error('Search error:', error);
    res.render('home', { 
      title: 'Hasil Pencarian', 
      user: req.session.user || null, 
      products: [],
      searchTerm: req.query.q || '',
      error: 'Gagal melakukan pencarian' 
    });
  }
};

module.exports = {
  showHome,
  showLogin,
  showRegister,
  register,
  login,
  logout,
  showProfile,
  searchProducts
};
