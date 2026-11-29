ALTER TABLE `reservations_payment`
  DROP PRIMARY KEY,
  ADD COLUMN `payment_id` int NOT NULL AUTO_INCREMENT FIRST,
  ADD PRIMARY KEY (`payment_id`),
  ADD INDEX `idx_reservations_payment_reservation` (`reservation_id`, `pay_datetime`);
