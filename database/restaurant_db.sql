CREATE DATABASE restaurant;

USE restaurant;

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
  `est_prep_in_min` INT NOT NULL,
  `description` varchar(255),
  `price` DECIMAL(10,2) NOT NULL,
  `is_available` BOOLEAN NOT NULL DEFAULT TRUE,
  `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (`menu_item_id`),
  FOREIGN KEY (`menu_type_id`)
      REFERENCES `menu_types`(`menu_type_id`)
      ON DELETE CASCADE,
  CONSTRAINT chk_prep_time CHECK (est_prep_in_min > 0),
  CONSTRAINT chk_price CHECK (price >= 0),
  CONSTRAINT uc_item_name UNIQUE (menu_type_id, item_name)
);

CREATE TABLE `customers` (
  `cust_id` int AUTO_INCREMENT,
  `fullname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone_num` varchar(11) NOT NULL,
  PRIMARY KEY (`cust_id`)
);

CREATE TABLE `table_types` (
  `table_type_id` int AUTO_INCREMENT,
  `table_type_name` varchar(255) NOT NULL,
  `max_capacity` int NOT NULL,
  `reservation_fee` DECIMAL(10,2) NOT NULL,
  `description` varchar(255),
  PRIMARY KEY (`table_type_id`),
  CONSTRAINT chk_capacity CHECK (max_capacity > 0),
  CONSTRAINT chk_reservation_fee CHECK (reservation_fee >= 0)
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
  `end_time` time NOT NULL,
  `notes` TEXT NULL DEFAULT NULL,
  `set_guests_num` int NOT NULL,
  `act_guests_num` int,
  `status` ENUM('confirmed', 'completed', 'cancelled', 'no-show') NOT NULL,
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
      ON DELETE CASCADE,
  CONSTRAINT chk_set_guests_num CHECK (set_guests_num > 0),
  CONSTRAINT chk_act_guests_num CHECK (act_guests_num IS NULL OR act_guests_num >= 0),
  CONSTRAINT chk_time CHECK (end_time > start_time)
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
  `quantity` int NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  FOREIGN KEY (`menu_item_id`)
      REFERENCES `menu_items`(`menu_item_id`)
      ON DELETE CASCADE,
  FOREIGN KEY (`order_id`)
      REFERENCES `orders`(`order_id`)
      ON DELETE CASCADE,
  CONSTRAINT chk_quantity CHECK (quantity > 0),
  CONSTRAINT chk_price CHECK (price > 0)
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
  `reservation_id` int,
  `charged_fee` DECIMAL(10,2) NOT NULL,
  `paid_amount` DECIMAL(10,2) NOT NULL,
  `pay_method` ENUM('cash', 'cashless') NOT NULL,
  `pay_datetime` DATETIME NOT NULL,
  PRIMARY KEY (`reservation_id`),
  FOREIGN KEY (`reservation_id`)
      REFERENCES `reservations`(`reservation_id`)
      ON DELETE CASCADE,
  CONSTRAINT chk_charged_fee CHECK (charged_fee >= 0),
  CONSTRAINT chk_paid_amount CHECK (paid_amount >= 0)
);

CREATE TABLE `reservations_refund` (
  `refund_id` int AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `refund_datetime` DATETIME NOT NULL,
  `refund_amount` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`refund_id`),
  FOREIGN KEY (`reservation_id`)
      REFERENCES `reservations`(`reservation_id`)
      ON DELETE CASCADE,
  CONSTRAINT chk_refund_amount CHECK (refund_amount >= 0)
);

CREATE TABLE `order_payment` (
  `order_id` int,
  `total_amount` DECIMAL(10,2) NOT NULL,
  `paid_amount` DECIMAL(10,2) NOT NULL,
  `pay_method` ENUM('cash', 'cashless') NOT NULL,
  `pay_datetime` DATETIME NOT NULL,
  PRIMARY KEY (`order_id`),
  FOREIGN KEY (`order_id`)
      REFERENCES `orders`(`order_id`)
      ON DELETE CASCADE,
  CONSTRAINT chk_total_amount CHECK (total_amount >= 0),
  CONSTRAINT chk_paid_amount CHECK (paid_amount >= 0)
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
  `fullname` varchar(255) NOT NULL,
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
  CONSTRAINT uc_phone_num UNIQUE (phone_num),
);