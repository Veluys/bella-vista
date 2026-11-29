CREATE TABLE IF NOT EXISTS `customer_inquiries` (
  `inquiry_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cust_id` INT NOT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_email` VARCHAR(255) NOT NULL,
  `message` VARCHAR(2000) NOT NULL,
  `reply` TEXT NULL,
  `status` ENUM('New', 'Replied') NOT NULL DEFAULT 'New',
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` DATETIME NOT NULL,
  `replied_at` DATETIME NULL,
  `archived_datetime` DATETIME NULL,
  PRIMARY KEY (`inquiry_id`),
  KEY `idx_customer_inquiries_active` (`is_archived`, `created_at`),
  KEY `idx_customer_inquiries_customer` (`cust_id`),
  CONSTRAINT `fk_customer_inquiries_customer` FOREIGN KEY (`cust_id`)
    REFERENCES `customers` (`cust_id`) ON DELETE CASCADE
);
