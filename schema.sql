-- =====================================================
-- EV03 - Base de datos NUEVA e independiente
-- No tiene relación con tu proyecto Mi Dinero+ real
-- =====================================================

CREATE DATABASE IF NOT EXISTS ev03_transacciones
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ev03_transacciones;

-- =====================================================
-- Tabla: users
-- =====================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- Tabla: transactions
-- =====================================================
CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  transaction_type ENUM('income', 'expense') NOT NULL,
  amount_cop DECIMAL(15, 2) NOT NULL,
  rate_usd DECIMAL(10, 4) NULL,
  rate_eur DECIMAL(10, 4) NULL,
  transaction_date DATE NOT NULL,
  description VARCHAR(255) NOT NULL,
  category_code VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_transactions_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_transactions_user (user_id),
  INDEX idx_transactions_user_deleted (user_id, deleted_at)
) ENGINE=InnoDB;

-- =====================================================
-- Tabla: financial_activities
-- (bitácora de eventos: creación, edición, borrado)
-- =====================================================
CREATE TABLE financial_activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category VARCHAR(50) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  event_date DATE NOT NULL,
  entity_type VARCHAR(50) NULL,
  entity_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activities_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_activities_user (user_id)
) ENGINE=InnoDB;
