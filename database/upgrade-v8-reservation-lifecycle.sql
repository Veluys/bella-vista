ALTER TABLE `reservations`
  MODIFY COLUMN `status` ENUM('confirmed', 'ongoing', 'completed', 'cancelled', 'no-show') NOT NULL;

ALTER TABLE `reservations`
  ADD INDEX `idx_reservations_status_schedule` (`status`, `reservation_date`, `start_time`, `end_time`);
