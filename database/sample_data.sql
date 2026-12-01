INSERT INTO customers (cust_id, surname, firstname, middlename, email, phone_num) VALUES
('Customer01', 'Sample01', 'A', 'sample01@example.com', '09010000000'),
('Customer02', 'Sample02', 'A', 'sample02@example.com', '09010000001'),
('Customer03', 'Sample03', 'A', 'sample03@example.com', '09010000002')
('Customer04', 'Sample03', 'A', 'sample03@example.com', '09010000003')
('Customer05', 'Sample03', 'A', 'sample03@example.com', '09010000004')
('Customer06', 'Sample03', 'A', 'sample03@example.com', '09010000005')
('Customer07', 'Sample03', 'A', 'sample03@example.com', '09010000006')
('Customer08', 'Sample03', 'A', 'sample03@example.com', '09010000007')

INSERT INTO reservations 
(cust_id, table_id, reservation_date, start_time, end_time, guests_num, status, created_datetime, updated_datetime, cancelled_datetime, edit_frequency) 
VALUES
(11, 1, '2026-11-22', '10:00:00', '12:00:00', 6, 'completed', '2026-11-20 08:00:00', NULL, NULL, 0),
(11, 3, '2026-11-24', '10:00:00', '12:00:00', 6, 'completed', '2026-11-21 08:00:00', NULL, NULL, 0),
(11, 5, '2026-11-26', '10:00:00', '12:00:00', 2, 'completed', '2026-11-22 08:00:00', NULL, NULL, 0),
(11, 8, '2026-11-27', '10:00:00', '12:00:00', 15, 'completed', '2026-11-23 08:00:00', NULL, NULL, 0),
(11, 4, '2026-11-28', '10:00:00', '12:00:00', 3, 'completed', '2026-11-24 08:00:00', NULL, NULL, 0),

(12, 4, '2026-11-22', '12:00:00', '14:00:00', 3, 'completed', '2026-11-20 10:00:00', NULL, NULL, 0),
(12, 8, '2026-11-24', '12:00:00', '14:00:00', 14, 'completed', '2026-11-21 10:00:00', NULL, NULL, 0),
(12, 1, '2026-11-26', '12:00:00', '14:00:00', 7, 'completed', '2026-11-22 10:00:00', NULL, NULL, 0),
(12, 4, '2026-11-28', '12:00:00', '14:00:00', 3, 'completed', '2026-11-24 10:00:00', NULL, NULL, 0),

(13, 1, '2026-11-22', '14:00:00', '16:00:00', 6, 'cancelled', '2026-11-19 10:00:00', NULL, NULL, '2026-11-20 16:00:00'),
(13, 3, '2026-11-24', '14:00:00', '16:00:00', 6, 'cancelled', '2026-11-21 10:00:00', NULL, NULL, '2026-11-22 16:00:00'),


INSERT INTO orders (reservation_id, status, order_datetime, time_served, is_preorder) VALUES
(16, 'served', '2026-11-20 08:00:00', '2026-11-22 10:20:00', 1),
(17, 'served', '2026-11-21 08:00:00', '2026-11-24 10:20:00', 1),
(18, 'served', '2026-11-22 08:00:00', '2026-11-26 10:20:00', 1),
(19, 'served', '2026-11-23 08:00:00', '2026-11-27 10:20:00', 1),
(20, 'served', '2026-11-24 08:00:00', '2026-11-28 10:20:00', 1),

(21, 'served', '2026-11-20 10:00:00', '2026-11-22 12:20:00', 1),
(22, 'served', '2026-11-21 10:00:00', '2026-11-24 12:20:00', 1),
(23, 'served', '2026-11-22 10:00:00', '2026-11-26 12:20:00', 1),
(24, 'served', '2026-11-24 10:00:00', '2026-11-28 12:20:00', 1),

INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(16, 1, 3, 840.00),
(16, 105, 1, 150.00),
(17, 1, 3, 840.00),
(17, 105, 1, 150.00),


