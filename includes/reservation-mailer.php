<?php

function reservationMailer(string $email, string $subject): \PHPMailer\PHPMailer\PHPMailer
{
    require_once __DIR__ . '/../phpmailer/src/Exception.php';
    require_once __DIR__ . '/../phpmailer/src/PHPMailer.php';
    require_once __DIR__ . '/../phpmailer/src/SMTP.php';

    $mailer = new \PHPMailer\PHPMailer\PHPMailer(true);
    $mailer->isSMTP();
    $mailer->Host = (string)MAIL_HOST;
    $mailer->SMTPAuth = true;
    $mailer->Username = (string)MAIL_USERNAME;
    $mailer->Password = (string)MAIL_PASSWORD;
    $mailer->Port = (int)MAIL_PORT;
    $mailer->CharSet = 'UTF-8';
    $mailer->SMTPSecure = strtolower((string)MAIL_ENCRYPTION) === 'ssl'
        ? \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS
        : \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mailer->setFrom((string)MAIL_FROM, (string)MAIL_FROM_NAME);
    $mailer->addAddress($email);
    $mailer->Subject = $subject;
    return $mailer;
}

function reservationEmailEscape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function reservationEmailRow(string $label, string $value): string
{
    return '<tr><td style="padding:10px 0;border-bottom:1px solid #443a29;color:#b9ada0;font-size:13px;">'
        . reservationEmailEscape($label)
        . '</td><td align="right" style="padding:10px 0;border-bottom:1px solid #443a29;color:#f5eee3;font-size:13px;font-weight:bold;">'
        . reservationEmailEscape($value)
        . '</td></tr>';
}

function reservationEmailFrame(string $heading, string $intro, string $content): string
{
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
        . reservationEmailEscape($heading)
        . '</title></head><body style="margin:0;padding:0;background-color:#0a0707;color:#f5eee3;font-family:Georgia,\'Times New Roman\',serif;">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0a0707;padding:32px 12px;"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#17110f;border:1px solid #6b5935;">'
        . '<tr><td align="center" style="padding:34px 28px 12px;"><p style="margin:0;color:#dbbe72;font-size:16px;letter-spacing:3px;text-transform:uppercase;">Bella Vista</p>'
        . '<p style="margin:5px 0 0;color:#f5eee3;font-size:13px;letter-spacing:5px;text-transform:uppercase;">Dining</p>'
        . '<div style="width:64px;height:2px;margin:22px auto;background-color:#dbbe72;"></div><h1 style="margin:0;color:#f5eee3;font-size:26px;font-weight:normal;">'
        . reservationEmailEscape($heading)
        . '</h1></td></tr><tr><td style="padding:12px 32px 30px;font-family:Arial,Helvetica,sans-serif;">'
        . '<p style="margin:0 0 20px;color:#e6ddd0;font-size:15px;line-height:1.7;">' . reservationEmailEscape($intro) . '</p>'
        . $content
        . '</td></tr><tr><td align="center" style="padding:16px 20px;border-top:1px solid #443a29;color:#a99a86;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;">BELLA VISTA DINING</td></tr>'
        . '</table></td></tr></table></body></html>';
}

function getReservationEmailRecord(mysqli $conn, int $reservationId): ?array
{
    $stmt = $conn->prepare("SELECT r.reservation_id, r.table_id, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.notes, c.email, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS customer_name, c.phone_num, tt.table_type_name, t.table_code FROM reservations r JOIN customers c ON c.cust_id = r.cust_id JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE r.reservation_id = ? LIMIT 1");
    $stmt->bind_param('i', $reservationId);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    if (!$row) return null;

    $itemsStmt = $conn->prepare("SELECT mi.item_name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id WHERE o.reservation_id = ? AND o.is_preorder = 1 AND o.status <> 'cancelled' ORDER BY o.order_id DESC, oi.order_item_id");
    $itemsStmt->bind_param('i', $reservationId);
    $itemsStmt->execute();
    $itemsResult = $itemsStmt->get_result();
    $items = [];
    while ($item = $itemsResult->fetch_assoc()) {
        $items[] = (string)$item['item_name'] . ' × ' . (int)$item['quantity'];
    }

    $timezone = new DateTimeZone('Asia/Manila');
    $date = (string)$row['reservation_date'];
    $start = DateTimeImmutable::createFromFormat('!H:i:s', (string)$row['start_time'], $timezone);
    $end = DateTimeImmutable::createFromFormat('!H:i:s', (string)$row['end_time'], $timezone);
    $reference = sprintf('VR-%02d-%s-%d', (int)$row['table_id'], date('md', strtotime($date)), $reservationId);
    return [
        'email' => (string)$row['email'],
        'details' => [
            'reference' => $reference,
            'name' => (string)$row['customer_name'],
            'date' => DateTimeImmutable::createFromFormat('!Y-m-d', $date, $timezone)->format('F j, Y'),
            'time' => ($start ? $start->format('g:i A') : substr((string)$row['start_time'], 0, 5)) . ' – ' . ($end ? $end->format('g:i A') : substr((string)$row['end_time'], 0, 5)),
            'table' => (string)$row['table_type_name'] . ' ' . (string)$row['table_code'],
            'guests' => (string)$row['guests_num'],
            'phone' => (string)$row['phone_num'],
            'items' => $items ? implode(', ', $items) : 'None',
            'notes' => (string)($row['notes'] ?? ''),
        ],
    ];
}

function sendReservationOtpEmail(string $email, string $otp): void
{
    $expiryMinutes = defined('OTP_EXPIRY_MINUTES') ? (int)OTP_EXPIRY_MINUTES : 10;
    $mailer = reservationMailer($email, 'Verify your Bella Vista Dining reservation');
    $mailer->isHTML(true);
    $mailer->Body = reservationEmailFrame(
        'Verify your reservation',
        'Enter this six-digit code on the reservation page to confirm your email and save your booking.',
        '<div style="margin:0 auto;padding:17px 20px;border:1px solid #dbbe72;background-color:#0f0c0b;color:#dbbe72;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:bold;letter-spacing:10px;text-align:center;">'
            . reservationEmailEscape($otp)
            . '</div><p style="margin:22px 0 0;color:#e6ddd0;font-size:14px;line-height:1.7;">This code expires in <strong style="color:#dbbe72;">'
            . $expiryMinutes
            . ' minutes</strong>.</p><p style="margin:18px 0 0;color:#b9ada0;font-size:12px;line-height:1.7;">If you did not start this reservation, you can ignore this email.</p>'
    );
    $mailer->AltBody = "Your six-digit Bella Vista Dining reservation code is: {$otp}\n\nThis code expires in {$expiryMinutes} minutes. If you did not start this reservation, you can ignore this email.";
    $mailer->send();
}

function sendReservationDetailsEmail(string $email, array $details, bool $updated = false): void
{
    $rows = reservationEmailRow('Reference', (string)$details['reference'])
        . reservationEmailRow('Name', (string)$details['name'])
        . reservationEmailRow('Date', (string)$details['date'])
        . reservationEmailRow('Time', (string)$details['time'])
        . reservationEmailRow('Table', (string)$details['table'])
        . reservationEmailRow('Guests', (string)$details['guests'])
        . reservationEmailRow('Phone', (string)$details['phone'])
        . reservationEmailRow('Pre-order', (string)$details['items']);
    if ((string)$details['notes'] !== '') {
        $rows .= reservationEmailRow('Note', (string)$details['notes']);
    }
    $mailer = reservationMailer(
        $email,
        $updated ? 'Your Bella Vista Dining reservation was updated' : 'Your Bella Vista Dining reservation details'
    );
    $mailer->isHTML(true);
    $mailer->Body = reservationEmailFrame(
        $updated ? 'Reservation updated' : 'Reservation confirmed',
        $updated ? 'Your reservation details were updated. Keep this email for your upcoming visit.' : 'Your reservation has been saved. Keep these details for your visit.',
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' . $rows . '</table>'
    );
    $mailer->AltBody = ($updated ? "Your Bella Vista Dining reservation was updated.\n\n" : "Your Bella Vista Dining reservation is confirmed.\n\n")
        . "Reference: {$details['reference']}\nName: {$details['name']}\nDate: {$details['date']}\nTime: {$details['time']}\nTable: {$details['table']}\nGuests: {$details['guests']}\nPhone: {$details['phone']}\nPre-order: {$details['items']}\n"
        . ((string)$details['notes'] !== '' ? "Note: {$details['notes']}\n" : '');
    $mailer->send();
}

function sendReservationCancelledEmail(string $email, array $details): void
{
    $rows = reservationEmailRow('Reference', (string)$details['reference'])
        . reservationEmailRow('Reservation date', (string)$details['date'])
        . reservationEmailRow('Time', (string)$details['time'])
        . reservationEmailRow('Table', (string)$details['table'])
        . reservationEmailRow('Guests', (string)$details['guests']);
    $mailer = reservationMailer($email, 'Your Bella Vista Dining reservation was cancelled');
    $mailer->isHTML(true);
    $mailer->Body = reservationEmailFrame(
        'Reservation cancelled',
        'Your Bella Vista Dining reservation has been cancelled. Keep this message for your records.',
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' . $rows . '</table>'
    );
    $mailer->AltBody = "Your Bella Vista Dining reservation was cancelled.\n\nReference: {$details['reference']}\nReservation date: {$details['date']}\nTime: {$details['time']}\nTable: {$details['table']}\nGuests: {$details['guests']}";
    $mailer->send();
}

function sendReservationPaymentEmail(string $email, array $details): void
{
    $rows = reservationEmailRow('Reference', (string)$details['reference'])
        . reservationEmailRow('Reservation date', (string)$details['date'])
        . reservationEmailRow('Payment option', (string)$details['payment_option'])
        . reservationEmailRow('Payment method', (string)$details['payment_method'])
        . reservationEmailRow('Payment date', (string)$details['payment_datetime'])
        . reservationEmailRow('Payment amount', (string)$details['payment_amount']);
    $mailer = reservationMailer(
        $email,
        'Payment information for Bella Vista reservation ' . (string)$details['reference']
    );
    $mailer->isHTML(true);
    $mailer->Body = reservationEmailFrame(
        'Payment information',
        'Here is the payment information associated with your confirmed reservation.',
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' . $rows . '</table>'
            . '<p style="margin:18px 0 0;color:#b9ada0;font-size:12px;line-height:1.7;">Pre-order items are billed separately.</p>'
    );
    $mailer->AltBody = "Payment information for reservation {$details['reference']}.\nReservation date: {$details['date']}\nPayment option: {$details['payment_option']}\nPayment method: {$details['payment_method']}\nPayment date: {$details['payment_datetime']}\nPayment amount: {$details['payment_amount']}\nPre-order items are billed separately.";
    $mailer->send();
}

function sendReservationRefundEmail(string $email, array $details): void
{
    $rows = reservationEmailRow('Reference', (string)$details['reference'])
        . reservationEmailRow('Date refunded', (string)$details['refund_datetime'])
        . reservationEmailRow('Refunded amount', (string)$details['refund_amount']);
    $mailer = reservationMailer(
        $email,
        'Refund information for Bella Vista reservation ' . (string)$details['reference']
    );
    $mailer->isHTML(true);
    $mailer->Body = reservationEmailFrame(
        'Refund information',
        'A refund was recorded for your reservation. Keep this message for your records.',
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' . $rows . '</table>'
    );
    $mailer->AltBody = "Refund information for reservation {$details['reference']}.\nDate refunded: {$details['refund_datetime']}\nRefunded amount: {$details['refund_amount']}";
    $mailer->send();
}

function sendReservationEmailWithRetry(string $emailType, int $reservationId, callable $send): bool
{
    for ($attempt = 1; $attempt <= 2; $attempt++) {
        try {
            $send();
            return true;
        } catch (Throwable $exception) {
            error_log(sprintf(
                'Reservation %d %s email attempt %d failed: %s',
                $reservationId,
                $emailType,
                $attempt,
                $exception->getMessage()
            ));
            if ($attempt < 2) usleep(1000000);
        }
    }
    return false;
}
