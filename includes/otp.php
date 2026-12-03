<?php
require_once __DIR__ . '/config.php';

function storeOtp(string $email, string $purpose, string $otp): int
{
    $conn = getDB();
    try {
        $delete = $conn->prepare('DELETE FROM email_otps WHERE email = ? AND purpose = ?');
        $delete->bind_param('ss', $email, $purpose);
        $delete->execute();

        $otpHash = password_hash($otp, PASSWORD_DEFAULT);
        $insert = $conn->prepare('INSERT INTO email_otps (email, purpose, otp_hash, sent_at) VALUES (?, ?, ?, NOW())');
        $insert->bind_param('sss', $email, $purpose, $otpHash);
        $insert->execute();
        return (int)$conn->insert_id;
    } finally {
        $conn->close();
    }
}

function verifyOtp(int $otpId, string $email, string $purpose, string $otp): bool
{
    $conn = getDB();
    try {
        $lookup = $conn->prepare(
            'SELECT otp_hash FROM email_otps WHERE otp_id = ? AND email = ? AND purpose = ? '
            . 'AND sent_at >= DATE_SUB(NOW(), INTERVAL ? MINUTE) LIMIT 1'
        );
        $expiryMinutes = defined('OTP_EXPIRY_MINUTES') ? (int)OTP_EXPIRY_MINUTES : 10;
        $lookup->bind_param('issi', $otpId, $email, $purpose, $expiryMinutes);
        $lookup->execute();
        $record = $lookup->get_result()->fetch_assoc();
        return is_array($record) && password_verify($otp, (string)$record['otp_hash']);
    } finally {
        $conn->close();
    }
}

function deleteOtp(int $otpId): void
{
    $conn = getDB();
    try {
        $delete = $conn->prepare('DELETE FROM email_otps WHERE otp_id = ?');
        $delete->bind_param('i', $otpId);
        $delete->execute();
    } finally {
        $conn->close();
    }
}
