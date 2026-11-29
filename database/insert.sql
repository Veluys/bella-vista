INSERT INTO menu_types
(menu_type_id, menu_type_name, description)
VALUES
(1, 'Main Courses/Specialties', 'Main dishes and restaurant specialties'),
(2, 'Appetizers & Soups', 'Appetizers, starters, and soups'),
(3, 'Desserts & Drinks', 'Desserts and refreshing beverages');

INSERT INTO menu_items
(menu_item_id, menu_type_id, item_name, est_prep_in_min,
 description, price, is_available, is_archived)
VALUES
(1,1,'Crispy Pata',30,'A whole deep-fried pig\'s leg or knuckle.',280.00,TRUE,FALSE),
(2,1,'Beef Kare-Kare',30,'A Traditional Filipino stew featuring tender beef chunks and tripe simmered in a rich, savory, and nutty peanut sauce.',380.00,TRUE,FALSE),
(3,1,'Grilled Salmon',20,'A popular, savory seafood dish made by cooking fresh salmon fillets or steaks over direct or indirect heat on a grill.',320.00,FALSE,FALSE),
(4,2,'Caesar Salad',10,'A green salad made with crisp romaine lettuce and garlic croutons, tossed in a rich, savory dressing.',180.00,TRUE,FALSE),
(5,2,'Sinigang na Hipon',20,'A classic Filipino sour and savory soup made with fresh shrimp and various vegetables cooked in a tangy broth.',220.00,TRUE,FALSE),
(6,2,'Mushroom Soup',15,'A savory, earthy dish made by simmering fresh mushrooms with butter, onions, garlic, and vegetable or chicken stock, then finishing it with cream, milk, or a roux-thickened base.',250.00,FALSE,FALSE),
(7,3,'Halo-Halo Cheesecake',15,'A fusion dessert combining cheesecake with traditional Filipino halo-halo flavors and toppings.',120.00,TRUE,FALSE),
(8,3,'Fresh Fruit Shakes',10,'A cold, blended beverage made by mixing real fruit with ice, a liquid base, and a sweetener.',180.00,TRUE,FALSE),
(9,3,'Iced Teas',5,'A chilled beverage made from brewed tea and served over ice.',100.00,FALSE,FALSE),
(37,1,'Bulalo',30,'Slow-simmered beef shank and bone marrow in a rich broth with corn, cabbage, and vegetables.',450.00,TRUE,FALSE),
(38,1,'Caldereta',30,'Tender beef simmered in a rich tomato-based sauce with potatoes, carrots, and bell peppers.',380.00,TRUE,FALSE),
(39,1,'Bistek Tagalog',25,'Tender beef slices marinated in soy sauce and calamansi, topped with caramelized onions.',350.00,TRUE,FALSE),
(40,1,'Beef Salpicao',20,'Sauteed beef cubes seasoned with garlic, butter, and savory spices.',420.00,TRUE,FALSE),
(41,1,'Lechon Kawali',25,'Crispy deep-fried pork belly served with a savory dipping sauce.',320.00,TRUE,FALSE),
(42,1,'Lechon Paksiw',25,'Roasted pork simmered in a sweet and tangy liver-based sauce.',300.00,TRUE,FALSE),
(43,1,'Lumpiang Shanghai',20,'Crispy Filipino spring rolls filled with seasoned ground pork and vegetables.',220.00,TRUE,FALSE),
(44,1,'Pork Sinigang',30,'Pork simmered in a comforting sour tamarind broth with fresh vegetables.',350.00,TRUE,FALSE),
(45,1,'Sizzling Sisig',20,'Chopped seasoned pork served on a sizzling plate with onions and calamansi.',320.00,TRUE,FALSE),
(46,1,'Buttered Chicken',25,'Tender chicken pieces cooked in a creamy buttery garlic sauce.',340.00,TRUE,FALSE),
(47,1,'Sweet & Sour Chicken',25,'Crispy chicken pieces coated in a tangy sweet and sour sauce with bell peppers.',340.00,TRUE,FALSE),
(48,1,'Chicken Cordon Bleu',30,'Breaded chicken breast stuffed with ham and cheese, fried until golden brown.',380.00,TRUE,FALSE),
(49,1,'Ginataang Laing',20,'Taro leaves slowly cooked in coconut milk with garlic, onion, and chili.',220.00,TRUE,FALSE),
(50,1,'Pinakbet with Bagnet',20,'Mixed Filipino vegetables cooked in savory shrimp paste and topped with crispy bagnet.',280.00,TRUE,FALSE),
(51,1,'Chopsuey',15,'A colorful mix of fresh vegetables stir-fried with a savory sauce.',250.00,TRUE,FALSE),
(52,1,'Tortang Talong',20,'Grilled eggplant dipped in seasoned egg and pan-fried until golden.',180.00,TRUE,FALSE),
(53,1,'Sweet & Sour Fish',25,'Crispy fish fillet topped with a tangy sweet and sour sauce.',350.00,TRUE,FALSE),
(54,1,'Inihaw na Pusit',25,'Fresh squid marinated in savory seasonings and grilled to perfection.',420.00,TRUE,FALSE),
(55,1,'Inihaw na Tuna Belly',25,'Grilled tuna belly marinated with garlic, calamansi, and special seasonings.',450.00,TRUE,FALSE),
(56,1,'Ginataang Tilapia',25,'Tilapia simmered in creamy coconut milk with ginger and leafy vegetables.',280.00,TRUE,FALSE),
(57,1,'Shrimp Tempura',20,'Lightly battered shrimp fried until golden and crispy, served with dipping sauce.',380.00,TRUE,FALSE),
(58,1,'Fried Tilapia',20,'Whole tilapia seasoned and fried until crispy, served with a dipping sauce.',280.00,TRUE,FALSE),
(59,1,'Daing na Bangus',20,'Marinated milkfish fried until golden and served with traditional Filipino condiments.',300.00,TRUE,FALSE),
(60,1,'Salmon',20,'Pan-seared salmon fillet seasoned with herbs, garlic, and butter.',480.00,TRUE,FALSE),
(61,1,'Tanigue Steak',20,'Pan-seared tanigue steak seasoned with garlic, butter, and lemon.',450.00,TRUE,FALSE),
(62,1,'Sinigang na Lapu-Lapu',30,'Fresh grouper simmered in a tangy tamarind broth with fresh vegetables.',480.00,TRUE,FALSE),
(80,2,'Fried Embutido',20,'Filipino-style meatloaf slices coated lightly and fried until golden brown.',220.00,TRUE,FALSE),
(81,2,'Ham and Cheese Rolls',15,'Crispy rolls filled with savory ham and melted cheese.',180.00,TRUE,FALSE),
(82,2,'Calamares',15,'Lightly battered squid rings deep-fried until golden and crispy, served with dipping sauce.',250.00,TRUE,FALSE),
(83,2,'Cheese Sticks',10,'Crispy spring roll wrappers filled with melted cheese.',150.00,TRUE,FALSE),
(84,2,'Pork Siomai',15,'Steamed pork dumplings seasoned with garlic and savory spices.',160.00,TRUE,FALSE),
(85,2,'Beef Siomai',15,'Steamed dumplings filled with seasoned ground beef.',180.00,TRUE,FALSE),
(86,2,'Japanese Siomai',15,'Japanese-style steamed dumplings filled with a savory meat mixture.',200.00,TRUE,FALSE),
(87,2,'Baked Cheesy Tahong',20,'Fresh mussels baked with garlic butter and melted cheese.',280.00,TRUE,FALSE),
(88,2,'Baked Scallops',20,'Fresh scallops baked with a rich garlic butter and cheese topping.',320.00,TRUE,FALSE),
(89,2,'Chicken Lollipop',20,'Frenched chicken wings marinated and fried until crispy, served with dipping sauce.',250.00,TRUE,FALSE),
(90,2,'Chicharon Bulaklak',20,'Deep-fried pork ruffle fat served crispy with a tangy dipping sauce.',280.00,TRUE,FALSE),
(91,2,'Bacon-Wrapped Shrimp',20,'Juicy shrimp wrapped in bacon and cooked until crisp and flavorful.',350.00,TRUE,FALSE),
(92,2,'Dynamite Sticks',15,'Green chili peppers stuffed with cheese, wrapped in spring roll pastry, and fried until crispy.',180.00,TRUE,FALSE),
(93,2,'Crab and Corn Soup',15,'Warm and creamy soup with sweet corn and delicate crab meat.',180.00,TRUE,FALSE),
(94,2,'Batchoy',20,'Filipino noodle soup with pork, liver, crushed chicharon, and a rich savory broth.',220.00,TRUE,FALSE),
(95,2,'Arroz Caldo',20,'Filipino rice porridge simmered with chicken, ginger, and garlic, topped with toasted garlic and spring onions.',180.00,TRUE,FALSE),
(96,3,'Mango Graham Float',10,'Layers of sweet ripe mangoes, cream, and crushed graham crackers served chilled.',150.00,TRUE,FALSE),
(97,3,'Original Taho',5,'Silken tofu served with sweet arnibal syrup and soft tapioca pearls.',80.00,TRUE,FALSE),
(98,3,'Strawberry Taho',5,'Silken tofu topped with strawberry syrup and tapioca pearls.',100.00,FALSE,FALSE),
(99,3,'Halo-Halo Special',10,'A refreshing Filipino dessert with shaved ice, milk, sweetened fruits, jellies, beans, and assorted toppings.',180.00,TRUE,FALSE),
(100,3,'Mais con Yelo',10,'Shaved ice mixed with sweet corn, milk, and sugar syrup.',120.00,TRUE,FALSE),
(101,3,'Ube Ice Cream',5,'Creamy purple yam-flavored ice cream with a rich and sweet taste.',100.00,TRUE,FALSE),
(102,3,'Saging con Yelo',10,'Chilled banana dessert served with shaved ice, milk, and sweet syrup.',120.00,TRUE,FALSE),
(103,3,'Coffee Jelly',10,'Chilled coffee-flavored jelly cubes served with sweet cream.',120.00,TRUE,FALSE),
(104,3,'Ice Scramble',10,'Sweet pink shaved ice dessert topped with powdered milk, chocolate syrup, and crunchy toppings.',100.00,TRUE,FALSE),
(105,3,'Buko Pandan Salad',10,'A chilled Filipino dessert made with young coconut, pandan-flavored jelly, cream, and sweet milk.',150.00,TRUE,FALSE),
(106,3,'Sumang Magkayakap',10,'Traditional Filipino sticky rice cakes wrapped and cooked together in banana leaves.',100.00,TRUE,FALSE),
(107,3,'Leche Flan',10,'Rich and creamy Filipino custard topped with golden caramel syrup.',120.00,TRUE,FALSE),
(108,3,'Sapin-Sapin',10,'Colorful layered Filipino sticky rice cake made with coconut milk and glutinous rice flour.',100.00,TRUE,FALSE),
(109,3,'Pilipit',10,'Traditional Filipino twisted dough pastry coated with sweet sugar glaze.',80.00,TRUE,FALSE),
(110,3,'Coke Regular',5,'Regular Coca-Cola soft drink.',60.00,TRUE,FALSE),
(111,3,'Diet Coke',5,'Diet Coca-Cola soft drink.',60.00,TRUE,FALSE),
(112,3,'Coke Zero',5,'Coca-Cola Zero Sugar soft drink.',60.00,TRUE,FALSE),
(113,3,'Sprite',5,'Refreshing lemon-lime soft drink.',60.00,TRUE,FALSE),
(114,3,'Bottled Water',2,'Purified bottled drinking water.',40.00,TRUE,FALSE),
(115,3,'Mango Juice',5,'Refreshing juice made from sweet ripe mangoes.',100.00,TRUE,FALSE),
(116,3,'Orange Juice',5,'Refreshing citrus juice with a naturally sweet and tangy flavor.',100.00,TRUE,FALSE),
(117,3,'Pineapple Juice',5,'Refreshing tropical juice made from sweet and tangy pineapples.',100.00,TRUE,FALSE),
(118,3,'Matcha Latte',10,'Creamy milk-based drink blended with finely ground Japanese green tea powder.',160.00,TRUE,FALSE);

INSERT INTO customers
(cust_id, surname, firstname, middlename, email, phone_num)
VALUES
(3,'Ballon','Fabrizio','Gomez','Ballon@gmail.com','09170000003'),
(4,'Cirreda','Julyana','Keziah Santa Cruz','Cirreda@gmail.com','09170000004'),
(5,'Valuya','John','Michael Cruz','Veluya@gmail.com','09170000005');

INSERT INTO table_types
(table_type_id, table_type_name, max_capacity,
 reservation_fee, description)
VALUES
(1,'Standard',4,0.00,'Regular Dining Table for 2-4 Guests.'),
(2,'Family',8,500.00,'Larger Dining Table for 5-8 Guests.'),
(3,'VIP',20,2500.00,'Private Dining Table for up to 15-20 Guests.');

INSERT INTO `tables`
(table_code, table_type_id, status)
VALUES
('F1',2,'available'),
('F2',2,'reserved'),
('F3',2,'occupied'),
('S1',1,'available'),
('S2',1,'reserved'),
('S3',1,'occupied'),
('S4',1,'clean-up'),
('VIP1',3,'available'),
('VIP2',3,'clean-up');

INSERT INTO reservations
(reservation_id, cust_id, table_id, reservation_date,
 start_time, end_time, guests_num,
 status, created_datetime, updated_datetime,
 cancelled_datetime, edit_frequency)
VALUES
(1,3,4,'2026-11-03','10:00:00','12:00:00',2,'confirmed','2026-11-02 09:00:00','2026-11-02 09:00:00','2026-11-02 09:00:00',0),
(2,4,5,'2026-11-03','12:00:00','14:00:00',4,'confirmed','2026-11-02 10:00:00','2026-11-02 10:00:00','2026-11-02 10:00:00',0),
(3,5,6,'2026-11-04','14:00:00','16:00:00',2,'completed','2026-11-03 09:00:00','2026-11-03 09:00:00','2026-11-03 09:00:00',0),
(4,3,1,'2026-11-04','10:00:00','12:00:00',6,'confirmed','2026-11-03 10:00:00','2026-11-03 10:00:00','2026-11-03 10:00:00',0),
(5,4,2,'2026-11-05','12:00:00','14:00:00',8,'cancelled','2026-11-04 09:00:00','2026-11-04 10:00:00','2026-11-04 10:00:00',1),
(6,5,3,'2026-11-05','16:00:00','18:00:00',5,'no-show','2026-11-04 10:00:00','2026-11-04 10:00:00','2026-11-04 10:00:00',0),
(7,3,8,'2026-11-06','10:00:00','12:00:00',18,'confirmed','2026-11-05 09:00:00','2026-11-05 09:00:00','2026-11-05 09:00:00',0),
(8,4,9,'2026-11-06','14:00:00','16:00:00',15,'confirmed','2026-11-05 10:00:00','2026-11-05 10:00:00','2026-11-05 10:00:00',0),
(9,5,8,'2026-11-07','18:00:00','20:00:00',20,'completed','2026-11-06 09:00:00','2026-11-06 09:00:00','2026-11-06 09:00:00',0);

INSERT INTO orders
(order_id, reservation_id, status, order_datetime,
 time_served, is_preorder)
VALUES
(1,1,'pending','2026-11-03 10:30:00','10:30:00',FALSE),
(2,2,'preparing','2026-11-03 12:30:00','12:30:00',FALSE),
(3,3,'served','2026-11-04 14:30:00','14:30:00',FALSE),
(4,4,'served','2026-11-04 10:30:00','10:30:00',FALSE),
(5,5,'cancelled','2026-11-05 12:30:00','12:30:00',FALSE),
(6,6,'pending','2026-11-05 16:30:00','16:30:00',FALSE),
(7,7,'preparing','2026-11-06 10:30:00','10:30:00',FALSE),
(8,8,'served','2026-11-06 14:30:00','14:30:00',FALSE),
(9,9,'served','2026-11-07 18:30:00','18:30:00',FALSE);

INSERT INTO order_items
(order_item_id, order_id, menu_item_id, quantity, price)
VALUES
(1,1,1,2,280.00),
(2,1,4,1,180.00),
(3,2,2,2,380.00),
(4,2,5,2,220.00),
(5,3,1,1,280.00),
(6,3,7,2,120.00),
(7,4,2,3,380.00),
(8,4,8,2,180.00),
(9,5,4,1,180.00),
(10,6,3,1,320.00),
(11,6,6,1,250.00),
(12,7,2,5,380.00),
(13,7,8,2,180.00),
(14,8,5,4,220.00),
(15,9,1,10,280.00);

INSERT INTO customer_accounts
(acc_id, cust_id, username, password_hash,
 creation_datetime, is_archived, archived_datetime)
VALUES
(1,3,'ballon',SHA2('Ballonfabrizio',256),'2026-11-01 09:00:00',FALSE,'2026-11-01 09:00:00'),
(2,4,'cirreda',SHA2('Cirredajulyana',256),'2026-11-01 09:00:00',FALSE,'2026-11-01 09:00:00'),
(3,5,'veluya',SHA2('Veluyajohn',256),'2026-11-01 09:00:00',FALSE,'2026-11-01 09:00:00');

INSERT INTO reservations_payment
(reservation_id, charged_fee, paid_amount,
 pay_method, pay_datetime)
VALUES
(1,0.00,0.00,'cash','2026-11-03 09:45:00'),
(2,0.00,0.00,'cashless','2026-11-03 11:45:00'),
(3,0.00,0.00,'cashless','2026-11-04 13:50:00'),
(4,500.00,500.00,'cashless','2026-11-03 15:35:00'),
(5,500.00,500.00,'cashless','2026-11-04 10:00:00'),
(6,500.00,500.00,'cash','2026-11-05 15:45:00'),
(7,3400.00,3400.00,'cashless','2026-11-05 11:00:00'),
(8,2500.00,2500.00,'cashless','2026-11-06 13:00:00'),
(9,4000.00,4000.00,'cash','2026-11-07 17:45:00');

INSERT INTO reservations_refund
(refund_id, reservation_id, refund_datetime, refund_amount)
VALUES
(1,5,'2026-11-04 10:00:00',500.00);

INSERT INTO order_payment
(order_id, total_amount, paid_amount, pay_method, pay_datetime)
VALUES
(1,850.00,850.00,'cashless','2026-11-03 11:45:00'),
(2,1200.00,1200.00,'cash','2026-11-03 13:50:00'),
(3,650.00,650.00,'cashless','2026-11-04 15:50:00'),
(4,1800.00,1800.00,'cashless','2026-11-04 11:50:00'),
(5,0.00,0.00,'cash','2026-11-05 12:45:00'),
(6,950.00,0.00,'cashless','2026-11-05 16:30:00'),
(7,4500.00,4500.00,'cashless','2026-11-06 11:00:00'),
(8,3200.00,0.00,'cashless','2026-11-06 15:50:00'),
(9,5200.00,5200.00,'cash','2026-11-07 19:50:00');

INSERT INTO internal_roles
(role_id, role_name, description)
VALUES
(1,'Manager','Responsible for restaurant management and administration.'),
(2,'Staff','Responsible for daily restaurant operations.');

INSERT INTO internal_users
(user_id, role_id, surname, firstname, middlename, is_present, email,
 phone_num, password_hash, creation_datetime,
 is_archived, archived_datetime)
VALUES
(1,1,'Carpio','Dhale Russel','Opulencia',TRUE,
 'carpio@gmail.com','09170000001',
 SHA2('Carpiodhalerussel',256),
 '2026-11-01 08:00:00',FALSE,'2026-11-01 08:00:00'),

(2,2,'Sanchez','Stephen Allen','Gomburza',TRUE,
 'sanchez@gmail.com','09170000002',
 SHA2('Sanchezstephenallen',256),
 '2026-11-01 08:00:00',FALSE,'2026-11-01 08:00:00');
