-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Dec 03, 2026 at 04:35 AM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `restaurant`
--

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `cust_id` int(11) NOT NULL,
  `surname` varchar(255) NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `middlename` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `phone_num` varchar(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`cust_id`, `surname`, `firstname`, `middlename`, `email`, `phone_num`) VALUES
(3, 'Ballon', 'Fabrizio', 'Gomez', 'Ballon@gmail.com', '09170000003'),
(4, 'Cirreda', 'Julyana Keziah', 'Santa Cruz', 'cirreda@gmail.com', '09170000004'),
(5, 'fsafas', 'John Michael', 'Rowe', 'Veluya@gmail.com', '09170000005'),
(6, 'Veluya', 'John Michael', 'Rowy', 'michael@gmail.com', '09150270434'),
(7, 'Random', 'Person', 'R', 'random@gmail.com', '09123456789'),
(8, 'Customer', 'Two', 'A', 'custtwo@gmail.com', '09090909093'),
(9, 'Customer', 'Three', 'Cust', 'custthree@gmail.com', '09145367234'),
(10, 'Customer', 'Four', 'Cus', 'custfour@gmail.com', '09724356713'),
(11, 'Customer', 'Five', 'Cust', 'custfive@gmail.com', '09000000005'),
(12, 'Customer', 'Six', 'Custom', 'custsix@gmail.com', '09000000006'),
(13, 'Customer', 'Seven', 'Cus', 'custseven@gmail.com', '09000000007'),
(14, 'Customer', 'Eight', 'Custo', 'custeight@gmail.com', '09000000000'),
(15, 'Customer', 'Nine', 'Custom', 'custnine@gmail.com', '09000000009'),
(16, 'Customer', 'Ten', 'Custom', 'cust10ten@gmail.com', '09000000010'),
(17, 'Customer', 'Twelve', 'Cus', 'customer12@gmail.com', '09120000000'),
(18, 'Customer', 'Thirteen', 'C', 'customer13@gmail.com', '09000000013');

-- --------------------------------------------------------

--
-- Table structure for table `customer_accounts`
--

CREATE TABLE `customer_accounts` (
  `acc_id` int(11) NOT NULL,
  `cust_id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `creation_datetime` datetime NOT NULL,
  `is_archived` tinyint(1) NOT NULL DEFAULT 0,
  `archived_datetime` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer_accounts`
--

INSERT INTO `customer_accounts` (`acc_id`, `cust_id`, `username`, `password_hash`, `creation_datetime`, `is_archived`, `archived_datetime`) VALUES
(1, 3, 'ballon', '260b7b75bc136487fdb61f7bf763e3fd605f4a2b8061e54b49a8c21e4e909647', '2026-11-01 09:00:00', 0, '2026-11-01 09:00:00'),
(2, 4, 'cirreda', 'efa1cdf27e715921fd6f6c1d1873778e73c826ae83221f344c5d307cba348220', '2026-11-01 09:00:00', 0, '2026-11-01 09:00:00'),
(3, 5, 'veluya', 'a42ba27a49e6a6b60e7a1b811fad4fae96ebf3803616c660f5aa0fc59423a671', '2026-11-01 09:00:00', 0, '2026-11-01 09:00:00'),
(4, 6, 'beru', '$2y$10$CnusP94wf.u1grrxgsQEdOh3BCKGY.2xGBN97vuyltNtbU450dDOG', '2026-11-29 16:10:53', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `email_otps`
--

CREATE TABLE `email_otps` (
  `otp_id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `purpose` enum('signup','password_reset','reservation') NOT NULL,
  `otp_hash` varchar(255) NOT NULL,
  `sent_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `internal_roles`
--

CREATE TABLE `internal_roles` (
  `role_id` int(11) NOT NULL,
  `role_name` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `internal_roles`
--

INSERT INTO `internal_roles` (`role_id`, `role_name`, `description`) VALUES
(1, 'Manager', 'Responsible for restaurant management and administration.'),
(2, 'Staff', 'Responsible for daily restaurant operations.');

-- --------------------------------------------------------

--
-- Table structure for table `internal_users`
--

CREATE TABLE `internal_users` (
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `surname` varchar(255) NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `middlename` varchar(255) DEFAULT NULL,
  `is_present` tinyint(1) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone_num` varchar(11) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `creation_datetime` datetime NOT NULL,
  `is_archived` tinyint(1) NOT NULL DEFAULT 0,
  `archived_datetime` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `internal_users`
--

INSERT INTO `internal_users` (`user_id`, `role_id`, `surname`, `firstname`, `middlename`, `is_present`, `email`, `phone_num`, `password_hash`, `creation_datetime`, `is_archived`, `archived_datetime`) VALUES
(1, 1, 'Carpio', 'Dhale Russel', 'Opulencia', 1, 'carpio@gmail.com', '09170000001', 'e88f69ebadcad5085ad7f9936c257351ffe6a1b602fc2d62fb663cef69fa932d', '2026-11-01 08:00:00', 0, '2026-11-01 08:00:00'),
(2, 2, 'Sanchez', 'Stephen Allen', 'Gomburza', 1, 'sanchez@gmail.com', '09170000002', '7b33c96600be99795297b8595f1bcad766e3f095c876dbf60c90152d93afda7b', '2026-11-01 08:00:00', 0, '2026-11-01 08:00:00'),
(3, 1, 'Veluya', 'John Michael', 'Rowy', 1, 'veluyajohnmichael@gmail.com', '09665531418', '$2y$10$UMJa8zv4STbu3ieYwjOEnOOvA4GoaUztFqyLBELRh9319MB9UHz8u', '2026-11-29 09:13:39', 0, NULL),
(7, 1, 'Manager', 'Ako', 'Forreal', 1, 'manager@gmail.com', '09123457362', '$2y$10$UMJa8zv4STbu3ieYwjOEnOOvA4GoaUztFqyLBELRh9319MB9UHz8u', '2026-12-03 04:28:21', 0, NULL),
(8, 2, 'Staff', 'Ako', 'Forreal', 1, 'staff@gmail.com', '', '$2y$10$UMJa8zv4STbu3ieYwjOEnOOvA4GoaUztFqyLBELRh9319MB9UHz8u', '2026-12-03 04:28:21', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

CREATE TABLE `menu_items` (
  `menu_item_id` int(11) NOT NULL,
  `menu_type_id` int(11) NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `item_image` varchar(255) NOT NULL,
  `est_prep_in_min` int(11) NOT NULL CHECK (`est_prep_in_min` > 0),
  `description` varchar(255) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL CHECK (`price` >= 0),
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  `is_archived` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_items`
--

INSERT INTO `menu_items` (`menu_item_id`, `menu_type_id`, `item_name`, `item_image`, `est_prep_in_min`, `description`, `price`, `is_available`, `is_archived`) VALUES
(1, 1, 'Crispy Pata', 'dish-1.png', 30, 'A whole deep-fried pig\'s leg or knuckle.', 280.00, 1, 0),
(2, 1, 'Beef Kare-Kare', 'dish-2.png', 30, 'A Traditional Filipino stew featuring tender beef chunks and tripe simmered in a rich, savory, and nutty peanut sauce.', 380.00, 1, 0),
(3, 1, 'Grilled Salmon', 'dish-3.png', 20, 'A popular, savory seafood dish made by cooking fresh salmon fillets or steaks over direct or indirect heat on a grill.', 320.00, 1, 0),
(4, 2, 'Caesar Salad', 'dish-4.png', 10, 'A green salad made with crisp romaine lettuce and garlic croutons, tossed in a rich, savory dressing.', 180.00, 1, 0),
(5, 2, 'Sinigang na Hipon', 'dish-5.png', 20, 'A classic Filipino sour and savory soup made with fresh shrimp and various vegetables cooked in a tangy broth.', 220.00, 1, 0),
(6, 2, 'Mushroom Soup', 'dish-6.png', 15, 'A savory, earthy dish made by simmering fresh mushrooms with butter, onions, garlic, and vegetable or chicken stock, then finishing it with cream, milk, or a roux-thickened base.', 250.00, 0, 0),
(7, 3, 'Halo-Halo Cheesecake', 'dish-7.png', 15, 'A fusion dessert combining cheesecake with traditional Filipino halo-halo flavors and toppings.', 120.00, 1, 0),
(8, 3, 'Fresh Fruit Shakes', 'dish-8.png', 10, 'A cold, blended beverage made by mixing real fruit with ice, a liquid base, and a sweetener.', 180.00, 1, 0),
(9, 3, 'Iced Teas', 'dish-9.png', 5, 'A chilled beverage made from brewed tea and served over ice.', 100.00, 0, 0),
(37, 1, 'Bulalo', 'dish-37.png', 30, 'Slow-simmered beef shank and bone marrow in a rich broth with corn, cabbage, and vegetables.', 450.00, 1, 0),
(38, 1, 'Caldereta', 'dish-38.png', 30, 'Tender beef simmered in a rich tomato-based sauce with potatoes, carrots, and bell peppers.', 380.00, 1, 0),
(39, 1, 'Bistek Tagalog', 'dish-39.png', 25, 'Tender beef slices marinated in soy sauce and calamansi, topped with caramelized onions.', 350.00, 1, 0),
(40, 1, 'Beef Salpicao', 'dish-40.png', 20, 'Sauteed beef cubes seasoned with garlic, butter, and savory spices.', 420.00, 1, 0),
(41, 1, 'Lechon Kawali', 'dish-41.png', 25, 'Crispy deep-fried pork belly served with a savory dipping sauce.', 320.00, 1, 0),
(42, 1, 'Lechon Paksiw', 'dish-42.png', 25, 'Roasted pork simmered in a sweet and tangy liver-based sauce.', 300.00, 1, 0),
(43, 1, 'Lumpiang Shanghai', 'dish-43.png', 20, 'Crispy Filipino spring rolls filled with seasoned ground pork and vegetables.', 220.00, 1, 0),
(44, 1, 'Pork Sinigang', 'dish-44.png', 30, 'Pork simmered in a comforting sour tamarind broth with fresh vegetables.', 350.00, 1, 0),
(45, 1, 'Sizzling Sisig', 'dish-45.png', 20, 'Chopped seasoned pork served on a sizzling plate with onions and calamansi.', 320.00, 1, 0),
(46, 1, 'Buttered Chicken', 'dish-46.png', 25, 'Tender chicken pieces cooked in a creamy buttery garlic sauce.', 340.00, 1, 0),
(47, 1, 'Sweet & Sour Chicken', 'dish-47.png', 25, 'Crispy chicken pieces coated in a tangy sweet and sour sauce with bell peppers.', 340.00, 1, 0),
(48, 1, 'Chicken Cordon Bleu', 'dish-48.png', 30, 'Breaded chicken breast stuffed with ham and cheese, fried until golden brown.', 380.00, 1, 0),
(49, 1, 'Ginataang Laing', 'dish-49.png', 20, 'Taro leaves slowly cooked in coconut milk with garlic, onion, and chili.', 220.00, 1, 0),
(50, 1, 'Pinakbet with Bagnet', 'dish-50.png', 20, 'Mixed Filipino vegetables cooked in savory shrimp paste and topped with crispy bagnet.', 280.00, 1, 0),
(51, 1, 'Chopsuey', 'dish-51.png', 15, 'A colorful mix of fresh vegetables stir-fried with a savory sauce.', 250.00, 1, 0),
(52, 1, 'Tortang Talong', 'dish-52.png', 20, 'Grilled eggplant dipped in seasoned egg and pan-fried until golden.', 180.00, 1, 0),
(53, 1, 'Sweet & Sour Fish', 'dish-53.png', 25, 'Crispy fish fillet topped with a tangy sweet and sour sauce.', 350.00, 1, 0),
(54, 1, 'Inihaw na Pusit', 'dish-54.png', 25, 'Fresh squid marinated in savory seasonings and grilled to perfection.', 420.00, 1, 0),
(55, 1, 'Inihaw na Tuna Belly', 'dish-55.png', 25, 'Grilled tuna belly marinated with garlic, calamansi, and special seasonings.', 450.00, 1, 0),
(56, 1, 'Ginataang Tilapia', 'dish-56.png', 25, 'Tilapia simmered in creamy coconut milk with ginger and leafy vegetables.', 280.00, 1, 0),
(57, 1, 'Shrimp Tempura', 'dish-57.png', 20, 'Lightly battered shrimp fried until golden and crispy, served with dipping sauce.', 380.00, 1, 0),
(58, 1, 'Fried Tilapia', 'dish-58.png', 20, 'Whole tilapia seasoned and fried until crispy, served with a dipping sauce.', 280.00, 1, 0),
(59, 1, 'Daing na Bangus', 'dish-59.png', 20, 'Marinated milkfish fried until golden and served with traditional Filipino condiments.', 300.00, 1, 0),
(60, 1, 'Salmon', 'dish-60.png', 20, 'Pan-seared salmon fillet seasoned with herbs, garlic, and butter.', 480.00, 1, 0),
(61, 1, 'Tanigue Steak', 'dish-61.png', 20, 'Pan-seared tanigue steak seasoned with garlic, butter, and lemon.', 450.00, 1, 0),
(62, 1, 'Sinigang na Lapu-Lapu', 'dish-62.png', 30, 'Fresh grouper simmered in a tangy tamarind broth with fresh vegetables.', 480.00, 1, 0),
(80, 2, 'Fried Embutido', 'dish-80.png', 20, 'Filipino-style meatloaf slices coated lightly and fried until golden brown.', 220.00, 1, 0),
(81, 2, 'Ham and Cheese Rolls', 'dish-81.png', 15, 'Crispy rolls filled with savory ham and melted cheese.', 180.00, 1, 0),
(82, 2, 'Calamares', 'dish-82.png', 15, 'Lightly battered squid rings deep-fried until golden and crispy, served with dipping sauce.', 250.00, 1, 0),
(83, 2, 'Cheese Sticks', 'dish-83.png', 10, 'Crispy spring roll wrappers filled with melted cheese.', 150.00, 1, 0),
(84, 2, 'Pork Siomai', 'dish-84.png', 15, 'Steamed pork dumplings seasoned with garlic and savory spices.', 160.00, 1, 0),
(85, 2, 'Beef Siomai', 'dish-85.png', 15, 'Steamed dumplings filled with seasoned ground beef.', 180.00, 1, 0),
(86, 2, 'Japanese Siomai', 'dish-86.png', 15, 'Japanese-style steamed dumplings filled with a savory meat mixture.', 200.00, 1, 0),
(87, 2, 'Baked Cheesy Tahong', 'dish-87.png', 20, 'Fresh mussels baked with garlic butter and melted cheese.', 280.00, 1, 0),
(88, 2, 'Baked Scallops', 'dish-88.png', 20, 'Fresh scallops baked with a rich garlic butter and cheese topping.', 320.00, 1, 0),
(89, 2, 'Chicken Lollipop', 'dish-89.png', 20, 'Frenched chicken wings marinated and fried until crispy, served with dipping sauce.', 250.00, 1, 0),
(90, 2, 'Chicharon Bulaklak', 'dish-90.png', 20, 'Deep-fried pork ruffle fat served crispy with a tangy dipping sauce.', 280.00, 1, 0),
(91, 2, 'Bacon-Wrapped Shrimp', 'dish-91.png', 20, 'Juicy shrimp wrapped in bacon and cooked until crisp and flavorful.', 350.00, 1, 0),
(92, 2, 'Dynamite Sticks', 'dish-92.png', 15, 'Green chili peppers stuffed with cheese, wrapped in spring roll pastry, and fried until crispy.', 180.00, 1, 0),
(93, 2, 'Crab and Corn Soup', 'dish-93.png', 15, 'Warm and creamy soup with sweet corn and delicate crab meat.', 180.00, 1, 0),
(94, 2, 'Batchoy', 'dish-94.png', 20, 'Filipino noodle soup with pork, liver, crushed chicharon, and a rich savory broth.', 220.00, 1, 0),
(95, 2, 'Arroz Caldo', 'dish-95.png', 20, 'Filipino rice porridge simmered with chicken, ginger, and garlic, topped with toasted garlic and spring onions.', 180.00, 1, 0),
(96, 3, 'Mango Graham Float', 'dish-96.png', 10, 'Layers of sweet ripe mangoes, cream, and crushed graham crackers served chilled.', 150.00, 1, 0),
(97, 3, 'Original Taho', 'dish-97.png', 5, 'Silken tofu served with sweet arnibal syrup and soft tapioca pearls.', 80.00, 1, 0),
(98, 3, 'Strawberry Taho', 'dish-98.png', 5, 'Silken tofu topped with strawberry syrup and tapioca pearls.', 100.00, 0, 0),
(99, 3, 'Halo-Halo Special', 'dish-99.png', 10, 'A refreshing Filipino dessert with shaved ice, milk, sweetened fruits, jellies, beans, and assorted toppings.', 180.00, 1, 0),
(100, 3, 'Mais con Yelo', 'dish-100.png', 10, 'Shaved ice mixed with sweet corn, milk, and sugar syrup.', 120.00, 1, 0),
(101, 3, 'Ube Ice Cream', 'dish-101.png', 5, 'Creamy purple yam-flavored ice cream with a rich and sweet taste.', 100.00, 1, 0),
(102, 3, 'Saging con Yelo', 'dish-102.png', 10, 'Chilled banana dessert served with shaved ice, milk, and sweet syrup.', 120.00, 1, 0),
(103, 3, 'Coffee Jelly', 'dish-103.png', 10, 'Chilled coffee-flavored jelly cubes served with sweet cream.', 120.00, 1, 0),
(104, 3, 'Ice Scramble', 'dish-104.png', 10, 'Sweet pink shaved ice dessert topped with powdered milk, chocolate syrup, and crunchy toppings.', 100.00, 1, 0),
(105, 3, 'Buko Pandan Salad', 'dish-105.png', 10, 'A chilled Filipino dessert made with young coconut, pandan-flavored jelly, cream, and sweet milk.', 150.00, 1, 0),
(106, 3, 'Sumang Magkayakap', 'dish-106.png', 10, 'Traditional Filipino sticky rice cakes wrapped and cooked together in banana leaves.', 100.00, 1, 0),
(107, 3, 'Leche Flan', 'dish-107.png', 10, 'Rich and creamy Filipino custard topped with golden caramel syrup.', 120.00, 1, 0),
(108, 3, 'Sapin-Sapin', 'dish-108.png', 10, 'Colorful layered Filipino sticky rice cake made with coconut milk and glutinous rice flour.', 100.00, 1, 0),
(109, 3, 'Pilipit', 'dish-109.png', 10, 'Traditional Filipino twisted dough pastry coated with sweet sugar glaze.', 80.00, 1, 0),
(110, 3, 'Coke Regular', 'dish-110.png', 5, 'Regular Coca-Cola soft drink.', 60.00, 1, 0),
(111, 3, 'Diet Coke', 'dish-111.png', 5, 'Diet Coca-Cola soft drink.', 60.00, 1, 0),
(112, 3, 'Coke Zero', 'dish-112.png', 5, 'Coca-Cola Zero Sugar soft drink.', 60.00, 1, 0),
(113, 3, 'Sprite', 'dish-113.png', 5, 'Refreshing lemon-lime soft drink.', 60.00, 1, 0),
(114, 3, 'Bottled Water', 'dish-114.png', 2, 'Purified bottled drinking water.', 40.00, 1, 0),
(115, 3, 'Mango Juice', 'dish-115.png', 5, 'Refreshing juice made from sweet ripe mangoes.', 100.00, 1, 0),
(116, 3, 'Orange Juice', 'dish-116.png', 5, 'Refreshing citrus juice with a naturally sweet and tangy flavor.', 100.00, 1, 0),
(117, 3, 'Pineapple Juice', 'dish-117.png', 5, 'Refreshing tropical juice made from sweet and tangy pineapples.', 100.00, 1, 0),
(118, 3, 'Matcha Latte', 'dish-118.png', 10, 'Creamy milk-based drink blended with finely ground Japanese green tea powder.', 160.00, 1, 0),
(122, 1, 'Sushi', 'dish-a0c49fe845d53b4e757b59a3.png', 30, 'A traditional Japanese dish centered on vinegared rice (shari), typically paired with raw or cooked seafood, vegetables, or meat', 200.00, 1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `menu_types`
--

CREATE TABLE `menu_types` (
  `menu_type_id` int(11) NOT NULL,
  `menu_type_name` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_types`
--

INSERT INTO `menu_types` (`menu_type_id`, `menu_type_name`, `description`) VALUES
(1, 'Main Courses/Specialties', 'Main dishes and restaurant specialties'),
(2, 'Appetizers & Soups', 'Appetizers, starters, and soups'),
(3, 'Desserts & Drinks', 'Desserts and refreshing beverages');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` int(11) NOT NULL,
  `reservation_id` int(11) DEFAULT NULL,
  `status` enum('pending','preparing','served','cancelled') NOT NULL DEFAULT 'pending',
  `order_datetime` datetime NOT NULL,
  `time_served` time DEFAULT NULL,
  `is_preorder` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `reservation_id`, `status`, `order_datetime`, `time_served`, `is_preorder`) VALUES
(1, 1, 'pending', '2026-11-03 10:30:00', '10:30:00', 0),
(2, 2, 'preparing', '2026-11-03 12:30:00', '12:30:00', 0),
(3, 3, 'served', '2026-11-04 14:30:00', '14:00:00', 0),
(4, 4, 'served', '2026-11-04 10:30:00', '10:30:00', 0),
(5, 5, 'cancelled', '2026-11-05 12:30:00', '12:30:00', 0),
(6, 6, 'pending', '2026-11-05 16:30:00', '16:30:00', 0),
(7, 7, 'preparing', '2026-11-06 10:30:00', '10:30:00', 0),
(8, 8, 'served', '2026-11-06 14:30:00', '14:30:00', 0),
(9, 9, 'served', '2026-11-07 18:30:00', '18:00:00', 0),
(10, 10, 'served', '2026-11-29 16:50:17', '12:30:15', 1),
(11, 11, 'served', '2026-11-29 17:31:09', '14:11:19', 1),
(12, 12, 'served', '2026-11-29 17:31:55', '18:41:15', 1),
(13, 13, 'served', '2026-11-29 21:01:37', '12:09:37', 1),
(14, 14, 'served', '2026-11-29 22:01:43', '16:08:43', 1),
(15, 15, 'served', '2026-11-29 22:03:08', '18:43:08', 1),
(16, 16, 'pending', '2026-12-01 18:05:03', NULL, 1),
(17, 17, 'pending', '2026-12-01 18:06:24', NULL, 1),
(18, 18, 'pending', '2026-12-01 18:08:09', NULL, 1),
(19, 19, 'pending', '2026-12-01 18:09:19', NULL, 1),
(20, 20, 'served', '2026-12-01 18:10:29', '12:00:00', 1),
(21, 21, 'served', '2026-12-01 18:12:24', '10:00:00', 1),
(22, 22, 'served', '2026-12-01 18:21:57', '10:00:00', 1),
(23, 3, 'served', '2026-12-01 20:05:50', '14:00:00', 0),
(24, 23, 'pending', '2026-12-01 20:17:35', NULL, 1),
(25, 20, 'served', '2026-12-02 18:37:52', '12:00:00', 0),
(26, 21, 'served', '2026-12-02 18:37:52', '10:00:00', 0),
(27, 22, 'served', '2026-12-02 18:37:52', '10:00:00', 0),
(28, 24, 'pending', '2026-12-02 22:00:26', NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `order_item_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `menu_item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL CHECK (`quantity` > 0),
  `price` decimal(10,2) NOT NULL CHECK (`price` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`order_item_id`, `order_id`, `menu_item_id`, `quantity`, `price`) VALUES
(1, 1, 1, 2, 280.00),
(2, 1, 4, 1, 180.00),
(3, 2, 2, 2, 380.00),
(4, 2, 5, 2, 220.00),
(5, 3, 1, 1, 280.00),
(6, 3, 7, 2, 120.00),
(7, 4, 2, 3, 380.00),
(8, 4, 8, 2, 180.00),
(9, 5, 4, 1, 180.00),
(10, 6, 3, 1, 320.00),
(11, 6, 6, 1, 250.00),
(12, 7, 2, 5, 380.00),
(13, 7, 8, 2, 180.00),
(14, 8, 5, 4, 220.00),
(15, 9, 1, 10, 280.00),
(16, 10, 1, 2, 280.00),
(17, 10, 4, 1, 180.00),
(18, 10, 7, 2, 120.00),
(25, 16, 1, 1, 280.00),
(26, 16, 38, 2, 380.00),
(27, 16, 43, 2, 220.00),
(28, 16, 4, 2, 180.00),
(29, 16, 7, 1, 120.00),
(30, 16, 8, 1, 180.00),
(31, 16, 96, 1, 150.00),
(32, 17, 40, 2, 420.00),
(33, 17, 51, 2, 250.00),
(34, 17, 54, 1, 420.00),
(35, 17, 88, 1, 320.00),
(36, 17, 101, 2, 100.00),
(37, 17, 105, 2, 150.00),
(38, 18, 3, 1, 320.00),
(39, 18, 1, 3, 280.00),
(40, 18, 4, 4, 180.00),
(41, 18, 7, 5, 120.00),
(42, 18, 99, 6, 180.00),
(43, 18, 39, 6, 350.00),
(44, 18, 81, 10, 180.00),
(45, 18, 89, 15, 250.00),
(46, 18, 8, 10, 180.00),
(47, 18, 103, 10, 120.00),
(48, 20, 3, 6, 320.00),
(49, 20, 5, 4, 220.00),
(50, 20, 8, 6, 180.00),
(51, 21, 3, 5, 320.00),
(52, 21, 41, 2, 320.00),
(53, 21, 4, 4, 180.00),
(54, 21, 90, 5, 280.00),
(55, 21, 96, 2, 150.00),
(56, 21, 99, 2, 180.00),
(57, 21, 104, 2, 100.00),
(58, 21, 107, 2, 120.00),
(59, 21, 111, 2, 60.00),
(60, 22, 1, 3, 280.00),
(61, 22, 86, 2, 200.00),
(62, 22, 7, 3, 120.00),
(63, 22, 102, 4, 120.00),
(64, 23, 111, 8, 60.00),
(65, 25, 9, 3, 100.00),
(66, 26, 122, 1, 200.00),
(67, 27, 42, 1, 300.00),
(76, 14, 1, 1, 280.00),
(77, 14, 4, 1, 180.00),
(78, 14, 8, 1, 180.00),
(82, 28, 1, 6, 280.00);

-- --------------------------------------------------------

--
-- Table structure for table `order_payment`
--

CREATE TABLE `order_payment` (
  `order_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL CHECK (`total_amount` >= 0),
  `paid_amount` decimal(10,2) NOT NULL CHECK (`paid_amount` >= 0),
  `pay_method` enum('cash','cashless') NOT NULL,
  `pay_datetime` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_payment`
--

INSERT INTO `order_payment` (`order_id`, `total_amount`, `paid_amount`, `pay_method`, `pay_datetime`) VALUES
(1, 850.00, 850.00, 'cashless', '2026-11-03 11:45:00'),
(2, 1200.00, 1200.00, 'cash', '2026-11-03 13:50:00'),
(3, 520.00, 520.00, 'cashless', '2026-12-01 20:05:50'),
(4, 1800.00, 1800.00, 'cashless', '2026-11-04 11:50:00'),
(5, 0.00, 0.00, 'cash', '2026-11-05 12:45:00'),
(6, 950.00, 0.00, 'cashless', '2026-11-05 16:30:00'),
(7, 4500.00, 4500.00, 'cashless', '2026-11-06 11:00:00'),
(8, 3200.00, 0.00, 'cashless', '2026-11-06 15:50:00'),
(9, 5200.00, 5200.00, 'cash', '2026-11-07 19:50:00'),
(10, 980.00, 0.00, 'cashless', '2026-11-29 16:50:17'),
(11, 0.00, 0.00, 'cashless', '2026-11-29 17:31:09'),
(12, 0.00, 0.00, 'cashless', '2026-11-29 17:31:55'),
(13, 0.00, 0.00, 'cashless', '2026-11-29 21:01:37'),
(14, 640.00, 0.00, 'cashless', '2026-11-29 22:01:43'),
(15, 0.00, 0.00, 'cashless', '2026-11-29 22:03:08'),
(16, 2290.00, 0.00, 'cashless', '2026-12-01 18:05:03'),
(17, 2580.00, 0.00, 'cashless', '2026-12-01 18:06:24'),
(18, 14210.00, 0.00, 'cashless', '2026-12-01 18:08:09'),
(19, 0.00, 0.00, 'cashless', '2026-12-01 18:09:19'),
(20, 3380.00, 3380.00, 'cashless', '2026-12-02 18:37:52'),
(21, 5080.00, 5080.00, 'cashless', '2026-12-02 18:37:52'),
(22, 2080.00, 2080.00, 'cashless', '2026-12-02 18:37:52'),
(23, 480.00, 480.00, 'cashless', '2026-12-01 20:05:50'),
(24, 0.00, 0.00, 'cashless', '2026-12-01 20:17:35'),
(25, 300.00, 300.00, 'cashless', '2026-12-02 18:37:52'),
(26, 200.00, 200.00, 'cashless', '2026-12-02 18:37:52'),
(27, 300.00, 300.00, 'cashless', '2026-12-02 18:37:52'),
(28, 1680.00, 0.00, 'cashless', '2026-12-02 22:00:26');

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `reservation_id` int(11) NOT NULL,
  `cust_id` int(11) NOT NULL,
  `table_id` int(11) NOT NULL,
  `reservation_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL CHECK (`end_time` > `start_time`),
  `notes` text DEFAULT NULL,
  `guests_num` int(11) NOT NULL,
  `status` enum('confirmed','ongoing','completed','cancelled','no-show') NOT NULL,
  `created_datetime` datetime NOT NULL,
  `updated_datetime` datetime DEFAULT NULL,
  `cancelled_datetime` datetime DEFAULT NULL,
  `edit_frequency` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reservations`
--

INSERT INTO `reservations` (`reservation_id`, `cust_id`, `table_id`, `reservation_date`, `start_time`, `end_time`, `notes`, `guests_num`, `status`, `created_datetime`, `updated_datetime`, `cancelled_datetime`, `edit_frequency`) VALUES
(1, 3, 4, '2026-11-03', '10:00:00', '12:00:00', NULL, 2, 'no-show', '2026-11-02 09:00:00', '2026-11-29 21:22:40', '2026-11-02 09:00:00', 0),
(2, 4, 5, '2026-11-03', '12:00:00', '14:00:00', NULL, 4, 'no-show', '2026-11-02 10:00:00', '2026-11-29 21:22:40', '2026-11-02 10:00:00', 0),
(3, 5, 6, '2026-11-04', '14:00:00', '16:00:00', NULL, 2, 'completed', '2026-11-03 09:00:00', '2026-11-03 09:00:00', '2026-11-03 09:00:00', 0),
(4, 3, 1, '2026-11-04', '10:00:00', '12:00:00', NULL, 6, 'no-show', '2026-11-03 10:00:00', '2026-11-29 21:22:40', '2026-11-03 10:00:00', 0),
(5, 4, 2, '2026-11-05', '12:00:00', '14:00:00', NULL, 8, 'cancelled', '2026-11-04 09:00:00', '2026-11-04 10:00:00', '2026-11-04 10:00:00', 1),
(6, 5, 3, '2026-11-05', '16:00:00', '18:00:00', NULL, 5, 'no-show', '2026-11-04 10:00:00', '2026-11-04 10:00:00', '2026-11-04 10:00:00', 0),
(7, 3, 8, '2026-11-06', '10:00:00', '12:00:00', NULL, 18, 'no-show', '2026-11-05 09:00:00', '2026-11-29 21:22:40', '2026-11-05 09:00:00', 0),
(8, 4, 9, '2026-11-06', '14:00:00', '16:00:00', NULL, 15, 'no-show', '2026-11-05 10:00:00', '2026-11-29 21:22:40', '2026-11-05 10:00:00', 0),
(9, 5, 8, '2026-11-07', '18:00:00', '20:00:00', NULL, 20, 'completed', '2026-11-06 09:00:00', '2026-11-06 09:00:00', '2026-11-06 09:00:00', 0),
(10, 7, 2, '2026-12-03', '12:00:00', '14:00:00', 'wala naman', 5, 'confirmed', '2026-11-29 16:50:17', NULL, NULL, 0),
(11, 8, 2, '2026-12-10', '14:00:00', '16:00:00', '', 5, 'confirmed', '2026-11-29 17:31:09', NULL, NULL, 0),
(12, 6, 9, '2026-12-11', '18:00:00', '20:00:00', '', 5, 'cancelled', '2026-11-29 17:31:55', '2026-11-29 21:34:52', '2026-11-29 21:34:52', 2),
(13, 9, 8, '2026-12-15', '12:00:00', '14:00:00', '', 5, 'confirmed', '2026-11-29 21:01:37', NULL, NULL, 0),
(14, 6, 1, '2026-12-16', '16:00:00', '18:00:00', 'non', 5, 'cancelled', '2026-11-29 22:01:43', '2026-12-03 10:31:46', '2026-12-03 10:31:46', 2),
(15, 10, 8, '2026-12-23', '18:00:00', '20:00:00', '', 18, 'confirmed', '2026-11-29 22:03:08', '2026-12-01 20:18:40', NULL, 1),
(16, 11, 8, '2026-12-03', '12:00:00', '14:00:00', '', 5, 'confirmed', '2026-12-01 18:05:03', NULL, NULL, 0),
(17, 12, 2, '2026-12-02', '18:00:00', '20:00:00', '', 5, 'cancelled', '2026-12-01 18:06:24', '2026-12-02 18:37:52', '2026-12-02 18:37:52', 0),
(18, 13, 8, '2026-12-04', '16:00:00', '18:00:00', '', 15, 'confirmed', '2026-12-01 18:08:09', NULL, NULL, 0),
(19, 14, 1, '2026-12-04', '10:00:00', '12:00:00', '', 6, 'confirmed', '2026-12-01 18:09:19', NULL, NULL, 0),
(20, 15, 1, '2026-12-02', '12:00:00', '14:00:00', '', 5, 'completed', '2026-12-01 18:10:29', '2026-12-02 18:37:52', NULL, 0),
(21, 16, 2, '2026-12-02', '10:00:00', '12:00:00', '', 7, 'completed', '2026-12-01 18:12:24', '2026-12-02 18:37:52', NULL, 0),
(22, 17, 4, '2026-12-02', '10:00:00', '12:00:00', '', 3, 'completed', '2026-12-01 18:21:57', '2026-12-02 18:37:52', NULL, 0),
(23, 18, 8, '2026-12-25', '14:00:00', '16:00:00', '', 18, 'confirmed', '2026-12-01 20:17:35', NULL, NULL, 0),
(24, 6, 1, '2026-12-29', '14:00:00', '16:00:00', '', 5, 'confirmed', '2026-12-02 22:00:26', '2026-12-03 11:15:03', NULL, 4);

-- --------------------------------------------------------

--
-- Table structure for table `reservations_payment`
--

CREATE TABLE `reservations_payment` (
  `payment_id` int(11) NOT NULL,
  `reservation_id` int(11) NOT NULL,
  `charged_fee` decimal(10,2) NOT NULL CHECK (`charged_fee` >= 0),
  `paid_amount` decimal(10,2) NOT NULL CHECK (`paid_amount` >= 0),
  `pay_method` enum('cash','cashless') NOT NULL,
  `pay_datetime` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reservations_payment`
--

INSERT INTO `reservations_payment` (`payment_id`, `reservation_id`, `charged_fee`, `paid_amount`, `pay_method`, `pay_datetime`) VALUES
(1, 1, 0.00, 0.00, 'cash', '2026-11-03 09:45:00'),
(2, 2, 0.00, 0.00, 'cashless', '2026-11-03 11:45:00'),
(3, 3, 0.00, 0.00, 'cashless', '2026-11-04 13:50:00'),
(4, 4, 500.00, 500.00, 'cashless', '2026-11-03 15:35:00'),
(5, 5, 500.00, 500.00, 'cashless', '2026-11-04 10:00:00'),
(6, 6, 500.00, 500.00, 'cash', '2026-11-05 15:45:00'),
(7, 7, 3400.00, 3400.00, 'cashless', '2026-11-05 11:00:00'),
(8, 8, 2500.00, 2500.00, 'cashless', '2026-11-06 13:00:00'),
(9, 9, 4000.00, 4000.00, 'cash', '2026-11-07 17:45:00'),
(10, 10, 150.00, 150.00, 'cashless', '2026-11-29 16:50:17'),
(11, 11, 150.00, 150.00, 'cashless', '2026-11-29 17:31:09'),
(12, 12, 2500.00, 2500.00, 'cashless', '2026-11-29 17:31:55'),
(13, 13, 2500.00, 2500.00, 'cashless', '2026-11-29 21:01:37'),
(14, 14, 140.00, 640.00, 'cashless', '2026-11-29 22:06:50'),
(15, 15, 150.00, 150.00, 'cashless', '2026-11-29 22:03:08'),
(16, 16, 2500.00, 2500.00, 'cashless', '2026-12-01 18:05:03'),
(17, 17, 150.00, 150.00, 'cashless', '2026-12-01 18:06:24'),
(18, 18, 2500.00, 2500.00, 'cashless', '2026-12-01 18:08:09'),
(19, 19, 150.00, 150.00, 'cashless', '2026-12-01 18:09:19'),
(20, 20, 500.00, 500.00, 'cashless', '2026-12-01 18:10:29'),
(21, 21, 150.00, 150.00, 'cashless', '2026-12-01 18:12:24'),
(22, 22, 0.00, 0.00, 'cashless', '2026-12-01 18:21:57'),
(23, 23, 3400.00, 3400.00, 'cashless', '2026-12-01 20:17:35'),
(24, 15, 3400.00, 3250.00, 'cashless', '2026-12-01 20:18:40'),
(25, 21, 500.00, 350.00, 'cashless', '2026-12-02 18:37:52'),
(26, 24, 500.00, 500.00, 'cashless', '2026-12-02 22:00:26');

-- --------------------------------------------------------

--
-- Table structure for table `reservations_refund`
--

CREATE TABLE `reservations_refund` (
  `refund_id` int(11) NOT NULL,
  `reservation_id` int(11) NOT NULL,
  `refund_datetime` datetime NOT NULL,
  `refund_amount` decimal(10,2) NOT NULL CHECK (`refund_amount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reservations_refund`
--

INSERT INTO `reservations_refund` (`refund_id`, `reservation_id`, `refund_datetime`, `refund_amount`) VALUES
(1, 5, '2026-11-04 10:00:00', 500.00),
(2, 12, '2026-11-29 21:34:52', 2500.00),
(3, 14, '2026-12-03 10:04:35', 140.00),
(4, 14, '2026-12-03 10:31:46', 500.00);

-- --------------------------------------------------------

--
-- Table structure for table `tables`
--

CREATE TABLE `tables` (
  `table_id` int(11) NOT NULL,
  `table_code` varchar(255) NOT NULL,
  `table_type_id` int(11) NOT NULL,
  `status` enum('available','reserved','occupied','clean-up') NOT NULL DEFAULT 'available',
  `is_archived` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tables`
--

INSERT INTO `tables` (`table_id`, `table_code`, `table_type_id`, `status`, `is_archived`) VALUES
(1, 'F1', 2, 'available', 0),
(2, 'F2', 2, 'available', 0),
(3, 'F3', 2, 'available', 0),
(4, 'S1', 1, 'available', 0),
(5, 'S2', 1, 'available', 0),
(6, 'S3', 1, 'available', 0),
(7, 'S4', 1, 'available', 0),
(8, 'VIP1', 3, 'available', 0),
(9, 'VIP2', 3, 'available', 0);

-- --------------------------------------------------------

--
-- Table structure for table `table_types`
--

CREATE TABLE `table_types` (
  `table_type_id` int(11) NOT NULL,
  `table_type_name` varchar(255) NOT NULL,
  `max_capacity` int(11) NOT NULL CHECK (`max_capacity` > 0),
  `reservation_fee` decimal(10,2) NOT NULL CHECK (`reservation_fee` >= 0),
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_types`
--

INSERT INTO `table_types` (`table_type_id`, `table_type_name`, `max_capacity`, `reservation_fee`, `description`) VALUES
(1, 'Standard', 4, 0.00, 'Regular Dining Table for 2-4 Guests.'),
(2, 'Family', 8, 500.00, 'Larger Dining Table for 5-8 Guests.'),
(3, 'VIP', 20, 2500.00, 'Private Dining Table for up to 15-20 Guests.');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`cust_id`);

--
-- Indexes for table `customer_accounts`
--
ALTER TABLE `customer_accounts`
  ADD PRIMARY KEY (`acc_id`),
  ADD UNIQUE KEY `uc_username` (`username`),
  ADD UNIQUE KEY `uc_cust_id` (`cust_id`);

--
-- Indexes for table `email_otps`
--
ALTER TABLE `email_otps`
  ADD PRIMARY KEY (`otp_id`),
  ADD UNIQUE KEY `uq_email_otps_email_purpose` (`email`,`purpose`),
  ADD KEY `idx_email_otps_sent_at` (`sent_at`);

--
-- Indexes for table `internal_roles`
--
ALTER TABLE `internal_roles`
  ADD PRIMARY KEY (`role_id`);

--
-- Indexes for table `internal_users`
--
ALTER TABLE `internal_users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `uc_email` (`email`),
  ADD UNIQUE KEY `uc_phone_num` (`phone_num`),
  ADD KEY `role_id` (`role_id`);

--
-- Indexes for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD PRIMARY KEY (`menu_item_id`),
  ADD UNIQUE KEY `uc_item_name` (`menu_type_id`,`item_name`);

--
-- Indexes for table `menu_types`
--
ALTER TABLE `menu_types`
  ADD PRIMARY KEY (`menu_type_id`),
  ADD UNIQUE KEY `uc_menu_type_name` (`menu_type_name`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`),
  ADD KEY `reservation_id` (`reservation_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`order_item_id`),
  ADD KEY `menu_item_id` (`menu_item_id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `order_payment`
--
ALTER TABLE `order_payment`
  ADD PRIMARY KEY (`order_id`);

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`reservation_id`),
  ADD KEY `cust_id` (`cust_id`),
  ADD KEY `table_id` (`table_id`);

--
-- Indexes for table `reservations_payment`
--
ALTER TABLE `reservations_payment`
  ADD PRIMARY KEY (`payment_id`),
  ADD KEY `idx_reservations_payment_reservation` (`reservation_id`,`pay_datetime`);

--
-- Indexes for table `reservations_refund`
--
ALTER TABLE `reservations_refund`
  ADD PRIMARY KEY (`refund_id`),
  ADD KEY `reservation_id` (`reservation_id`);

--
-- Indexes for table `tables`
--
ALTER TABLE `tables`
  ADD PRIMARY KEY (`table_id`),
  ADD UNIQUE KEY `uc_table_code` (`table_code`),
  ADD KEY `table_type_id` (`table_type_id`);

--
-- Indexes for table `table_types`
--
ALTER TABLE `table_types`
  ADD PRIMARY KEY (`table_type_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `cust_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `customer_accounts`
--
ALTER TABLE `customer_accounts`
  MODIFY `acc_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `email_otps`
--
ALTER TABLE `email_otps`
  MODIFY `otp_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `internal_roles`
--
ALTER TABLE `internal_roles`
  MODIFY `role_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `internal_users`
--
ALTER TABLE `internal_users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `menu_items`
--
ALTER TABLE `menu_items`
  MODIFY `menu_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=123;

--
-- AUTO_INCREMENT for table `menu_types`
--
ALTER TABLE `menu_types`
  MODIFY `menu_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `order_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT for table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `reservation_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `reservations_payment`
--
ALTER TABLE `reservations_payment`
  MODIFY `payment_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `reservations_refund`
--
ALTER TABLE `reservations_refund`
  MODIFY `refund_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `tables`
--
ALTER TABLE `tables`
  MODIFY `table_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `table_types`
--
ALTER TABLE `table_types`
  MODIFY `table_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `customer_accounts`
--
ALTER TABLE `customer_accounts`
  ADD CONSTRAINT `customer_accounts_ibfk_1` FOREIGN KEY (`cust_id`) REFERENCES `customers` (`cust_id`) ON DELETE CASCADE;

--
-- Constraints for table `internal_users`
--
ALTER TABLE `internal_users`
  ADD CONSTRAINT `internal_users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `internal_roles` (`role_id`) ON DELETE CASCADE;

--
-- Constraints for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD CONSTRAINT `menu_items_ibfk_1` FOREIGN KEY (`menu_type_id`) REFERENCES `menu_types` (`menu_type_id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON DELETE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`menu_item_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE;

--
-- Constraints for table `order_payment`
--
ALTER TABLE `order_payment`
  ADD CONSTRAINT `order_payment_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE;

--
-- Constraints for table `reservations`
--
ALTER TABLE `reservations`
  ADD CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`cust_id`) REFERENCES `customers` (`cust_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`table_id`) REFERENCES `tables` (`table_id`) ON DELETE CASCADE;

--
-- Constraints for table `reservations_payment`
--
ALTER TABLE `reservations_payment`
  ADD CONSTRAINT `reservations_payment_ibfk_1` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON DELETE CASCADE;

--
-- Constraints for table `reservations_refund`
--
ALTER TABLE `reservations_refund`
  ADD CONSTRAINT `reservations_refund_ibfk_1` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON DELETE CASCADE;

--
-- Constraints for table `tables`
--
ALTER TABLE `tables`
  ADD CONSTRAINT `tables_ibfk_1` FOREIGN KEY (`table_type_id`) REFERENCES `table_types` (`table_type_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
