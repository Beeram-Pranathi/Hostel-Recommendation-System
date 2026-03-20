-- 🔥 Delete existing database and recreate
DROP DATABASE IF EXISTS hostel_recommendation;
CREATE DATABASE hostel_recommendation;
USE hostel_recommendation;

-- 👤 Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,  -- storing plain password here
    role ENUM('admin', 'student') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 🏠 Hostels table
CREATE TABLE hostels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    location VARCHAR(200) NOT NULL,
    price_per_month DECIMAL(10,2) NOT NULL,
    available_rooms INT DEFAULT 0,
    facilities JSON,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    contact_phone VARCHAR(20),
    contact_email VARCHAR(100),
    image_url VARCHAR(500),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 👨‍💼 Users (PLAIN PASSWORDS)
INSERT INTO users (name, email, password_hash, role) VALUES 
('Admin User', 'admin@hostel.com', 'admin123', 'admin'),
('John Student', 'student@hostel.com', 'student123', 'student');
-- 🏢 Sample Hostels
INSERT INTO hostels (name, location, price_per_month, available_rooms, facilities, rating, total_reviews, contact_phone, description) VALUES
('PG Sunshine Hostel', 'Koramangala, Bangalore', 8000.00, 5,'["WiFi", "Food", "AC", "Laundry"]', 4.5, 25, '9876543210', 'Premium PG with all modern facilities'),

('Student Haven PG', 'Indiranagar, Bangalore', 6500.00, 3, '["WiFi", "Food"]', 4.2, 18, '9876543211', 'Affordable PG near colleges'),

('Elite Hostel', 'Whitefield, Bangalore', 12000.00, 8, '["WiFi", "Food", "AC", "Laundry", "Gym"]', 4.8, 42, '9876543212', 'Luxury hostel with gym');
