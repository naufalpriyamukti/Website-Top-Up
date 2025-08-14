
-- Create database
CREATE DATABASE IF NOT EXISTS topup_game_shop;
USE topup_game_shop;

-- Create users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create products table
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_name VARCHAR(100) NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(255),
  packages JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create transactions table
CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  package_selected VARCHAR(100) NOT NULL,
  user_game_id VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'success', 'failed', 'challenge') DEFAULT 'pending',
  midtrans_order_id VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert default admin user
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@example.com', '$2a$10$1jW0FgzQvE.OdZ7W0JqmKO2T1XvOFI7LHzI8oT5nrEr9E0hT8A8Wy', 'admin'),
('ProGamer', 'user@example.com', '$2a$10$1jW0FgzQvE.OdZ7W0JqmKO2T1XvOFI7LHzI8oT5nrEr9E0hT8A8Wy', 'user'),
('GameMaster', 'gamer@example.com', '$2a$10$1jW0FgzQvE.OdZ7W0JqmKO2T1XvOFI7LHzI8oT5nrEr9E0hT8A8Wy', 'user');
-- Password for all: admin123
-- user123 password: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

-- Insert sample products
INSERT INTO products (game_name, product_name, description, price, image_url, packages) VALUES 
('Mobile Legends', 'Mobile Legends Diamond', 'Top up diamond untuk Mobile Legends Bang Bang', 15000, '/images/ml-diamond.jpg', 
'[{"name": "86 Diamond", "price": 15000, "image": "/images/ml-86.jpg"}, {"name": "172 Diamond", "price": 30000, "image": "/images/ml-172.jpg"}, {"name": "257 Diamond", "price": 45000, "image": "/images/ml-257.jpg"}]'),

('Free Fire', 'Free Fire Diamond', 'Top up diamond untuk Free Fire', 12000, '/images/ff-diamond.jpg',
'[{"name": "70 Diamond", "price": 12000, "image": "/images/ff-70.jpg"}, {"name": "140 Diamond", "price": 24000, "image": "/images/ff-140.jpg"}, {"name": "355 Diamond", "price": 60000, "image": "/images/ff-355.jpg"}]'),

('PUBG Mobile', 'PUBG Mobile UC', 'Top up UC untuk PUBG Mobile', 16000, '/images/pubg-uc.jpg',
'[{"name": "60 UC", "price": 16000, "image": "/images/pubg-60.jpg"}, {"name": "325 UC", "price": 79000, "image": "/images/pubg-325.jpg"}, {"name": "660 UC", "price": 159000, "image": "/images/pubg-660.jpg"}]');
