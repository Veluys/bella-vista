ALTER TABLE `email_otps`
  MODIFY COLUMN `purpose` enum('signup', 'password_reset', 'reservation') NOT NULL;
