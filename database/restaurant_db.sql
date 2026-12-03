CREATE DATABASE restaurant;

USE restaurant;

CREATE TABLE `email_otps` (
  `otp_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `purpose` enum('signup', 'password_reset', 'reservation') NOT NULL,
  `otp_hash` varchar(255) NOT NULL,
  `sent_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`otp_id`),
  UNIQUE KEY `uq_email_otps_email_purpose` (`email`, `purpose`),
  KEY `idx_email_otps_sent_at` (`sent_at`)
);

CREATE TABLE `menu_types` (
  `menu_type_id` int AUTO_INCREMENT,
  `menu_type_name` varchar(255) NOT NULL,
  `description` varchar(255),
  PRIMARY KEY (`menu_type_id`),
  CONSTRAINT uc_menu_type_name UNIQUE (menu_type_name)
);

CREATE TABLE `menu_items` (
  `menu_item_id` int AUTO_INCREMENT,
  `menu_type_id` int NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `item_image` varchar(255) DEFAULT NULL,
  `est_prep_in_min` INT NOT NULL CHECK (est_prep_in_min > 0),
  `description` varchar(255),
  `price` DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  `is_available` BOOLEAN NOT NULL DEFAULT TRUE,
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (`menu_item_id`),
  FOREIGN KEY (`menu_type_id`)
      REFERENCES `menu_types`(`menu_type_id`)
      ON DELETE CASCADE,
  CONSTRAINT uc_item_name UNIQUE (menu_type_id, item_name)
);

CREATE TABLE `customers` (
  `cust_id` int AUTO_INCREMENT,
  `surname` varchar(255) NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `middlename` varchar(255),
  `email` varchar(255) NOT NULL,
  `phone_num` varchar(11) NOT NULL,
  PRIMARY KEY (`cust_id`)
);

CREATE TABLE `table_types` (
  `table_type_id` int AUTO_INCREMENT,
  `table_type_name` varchar(255) NOT NULL,
  `max_capacity` int NOT NULL CHECK (max_capacity > 0),
  `reservation_fee` DECIMAL(10,2) NOT NULL CHECK (reservation_fee >= 0),
  `description` varchar(255),
  PRIMARY KEY (`table_type_id`)
);

CREATE TABLE `tables` (
  `table_id` int AUTO_INCREMENT,
  `table_code` varchar(255) NOT NULL,
  `table_type_id` int NOT NULL,
  `status` ENUM('available', 'reserved', 'occupied', 'clean-up') NOT NULL DEFAULT 'available',
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (`table_id`),
  FOREIGN KEY (`table_type_id`)
      REFERENCES `table_types`(`table_type_id`)
      ON DELETE CASCADE,
  CONSTRAINT uc_table_code UNIQUE (table_code)
);

CREATE TABLE `reservations` (
  `reservation_id` int AUTO_INCREMENT,
  `cust_id` int NOT NULL,
  `table_id` int NOT NULL,
  `reservation_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL CHECK (end_time > start_time),
  `notes` TEXT NULL DEFAULT NULL,
  `guests_num` int NOT NULL CHECK (guests_num > 0),
  `status` ENUM('confirmed', 'ongoing', 'completed', 'cancelled', 'no-show') NOT NULL,
  `created_datetime` DATETIME NOT NULL,
  `updated_datetime` DATETIME,
  `cancelled_datetime` DATETIME,
  `edit_frequency` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`reservation_id`),
  FOREIGN KEY (`cust_id`)
      REFERENCES `customers`(`cust_id`)
      ON DELETE CASCADE,
  FOREIGN KEY (`table_id`)
      REFERENCES `tables`(`table_id`)
      ON DELETE CASCADE
);

CREATE TABLE `orders` (
  `order_id` int AUTO_INCREMENT,
  `reservation_id` int,
  `status` ENUM('pending', 'preparing', 'served', 'cancelled') NOT NULL DEFAULT 'pending',
  `order_datetime` DATETIME NOT NULL,
  `time_served` time,
  `is_preorder` BOOLEAN NOT NULL,
  PRIMARY KEY (`order_id`),
  FOREIGN KEY (`reservation_id`)
      REFERENCES `reservations`(`reservation_id`)
      ON DELETE CASCADE
);

CREATE TABLE `order_items` (
  `order_item_id` int AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `menu_item_id` int NOT NULL,
  `quantity` int NOT NULL CHECK (quantity > 0),
  `price` DECIMAL(10,2) NOT NULL CHECK (price > 0),
  PRIMARY KEY (`order_item_id`),
  FOREIGN KEY (`menu_item_id`)
      REFERENCES `menu_items`(`menu_item_id`)
      ON DELETE CASCADE,
  FOREIGN KEY (`order_id`)
      REFERENCES `orders`(`order_id`)
      ON DELETE CASCADE
);

CREATE TABLE `customer_accounts` (
  `acc_id` int  AUTO_INCREMENT,
  `cust_id` int NOT NULL,
  `username` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `creation_datetime` DATETIME NOT NULL,
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  `archived_datetime` DATETIME,
  PRIMARY KEY (`acc_id`),
  FOREIGN KEY (`cust_id`)
      REFERENCES `customers`(`cust_id`)
      ON DELETE CASCADE,
  CONSTRAINT uc_username UNIQUE (username),
  CONSTRAINT uc_cust_id UNIQUE (cust_id)
);

CREATE TABLE `reservations_payment` (
  `payment_id` int AUTO_INCREMENT,
  `reservation_id` int,
  `charged_fee` DECIMAL(10,2) NOT NULL CHECK (charged_fee >= 0),
  `paid_amount` DECIMAL(10,2) NOT NULL CHECK (paid_amount >= 0),
  `pay_method` ENUM('cash', 'cashless') NOT NULL,
  `pay_datetime` DATETIME NOT NULL,
  PRIMARY KEY (`payment_id`),
  INDEX `idx_reservations_payment_reservation` (`reservation_id`, `pay_datetime`),
  FOREIGN KEY (`reservation_id`)
      REFERENCES `reservations`(`reservation_id`)
      ON DELETE CASCADE
);

CREATE TABLE `reservations_refund` (
  `refund_id` int AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `refund_datetime` DATETIME NOT NULL,
  `refund_amount` DECIMAL(10,2) NOT NULL CHECK (refund_amount >= 0),
  PRIMARY KEY (`refund_id`),
  FOREIGN KEY (`reservation_id`)
      REFERENCES `reservations`(`reservation_id`)
      ON DELETE CASCADE
);

CREATE TABLE `order_payment` (
  `order_id` int,
  `total_amount` DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  `paid_amount` DECIMAL(10,2) NOT NULL CHECK (paid_amount >= 0),
  `pay_method` ENUM('cash', 'cashless') NOT NULL,
  `pay_datetime` DATETIME NOT NULL,
  PRIMARY KEY (`order_id`),
  FOREIGN KEY (`order_id`)
      REFERENCES `orders`(`order_id`)
      ON DELETE CASCADE
);

CREATE TABLE `internal_roles` (
  `role_id` int AUTO_INCREMENT,
  `role_name` varchar(255) NOT NULL,
  `description` varchar(255),
  PRIMARY KEY (`role_id`)
);

CREATE TABLE `internal_users` (
  `user_id` int AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `surname` varchar(255) NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `middlename` varchar(255),
  `is_present` BOOLEAN NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone_num` varchar(11) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `creation_datetime` DATETIME NOT NULL,
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  `archived_datetime` DATETIME,
  PRIMARY KEY (`user_id`),
  FOREIGN KEY (`role_id`)
      REFERENCES `internal_roles`(`role_id`)
      ON DELETE CASCADE,
  CONSTRAINT uc_email UNIQUE (email),
  CONSTRAINT uc_phone_num UNIQUE (phone_num)
);
