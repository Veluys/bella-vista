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
