<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';
require_once __DIR__ . '/../includes/otp.php';
require_once __DIR__ . '/../includes/reservation-mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function releaseReservationEmailLock(): void
{
    global $reservationEmailLockConnection, $reservationEmailLockName;
    if ($reservationEmailLockConnection instanceof mysqli && $reservationEmailLockName !== '') {
        try {
            $releaseStmt = $reservationEmailLockConnection->prepare('SELECT RELEASE_LOCK(?)');
            $releaseStmt->bind_param('s', $reservationEmailLockName);
            $releaseStmt->execute();
        } catch (Throwable $ignored) {
        }
        $reservationEmailLockConnection = null;
        $reservationEmailLockName = '';
    }
}

function respond(array $payload, int $status = 200): never
{
    releaseReservationEmailLock();
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'error' => 'Use POST to save a reservation.'], 405);
}
if (!verifyCsrfToken((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
    respond(['success' => false, 'error' => 'This request has expired. Reload the reservation page and try again.'], 403);
}

$input = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($input)) respond(['success' => false, 'error' => 'Reservation details are missing.'], 400);

$action = (string)($input['action'] ?? '');
$isOtpVerification = $action === 'verify_otp';
$verifiedOtpId = 0;
$reservationEmail = '';
if ($isOtpVerification) {
    $pending = $_SESSION['pending_reservation'] ?? null;
    if (!is_array($pending)) {
        respond(['success' => false, 'error' => 'Your reservation verification has expired. Start again.', 'expired' => true], 410);
    }
    $verifiedOtpId = (int)($pending['otp_id'] ?? 0);
    $reservationEmail = (string)($pending['email'] ?? '');
    if ((int)($pending['expires_at'] ?? 0) <= time()) {
        deleteOtp($verifiedOtpId);
        unset($_SESSION['pending_reservation']);
        respond(['success' => false, 'error' => 'Your code expired. Please start your reservation again.', 'expired' => true], 410);
    }
    $otp = trim((string)($input['otp'] ?? ''));
    if (!preg_match('/^[0-9]{6}$/', $otp) || !verifyOtp($verifiedOtpId, $reservationEmail, 'reservation', $otp)) {
        respond(['success' => false, 'error' => 'That code is incorrect. Check your email and try again.'], 400);
    }
    $input = is_array($pending['payload'] ?? null) ? $pending['payload'] : [];
} elseif ($action === 'cancel_otp') {
    if (is_array($_SESSION['pending_reservation'] ?? null)) {
        deleteOtp((int)($_SESSION['pending_reservation']['otp_id'] ?? 0));
        unset($_SESSION['pending_reservation']);
    }
    respond(['success' => true]);
} else {
    if (is_array($_SESSION['pending_reservation'] ?? null)) {
        deleteOtp((int)($_SESSION['pending_reservation']['otp_id'] ?? 0));
        unset($_SESSION['pending_reservation']);
    }
}

$surname = trim((string)($input['surname'] ?? ''));
$firstName = trim((string)($input['firstname'] ?? ''));
$middleName = trim((string)($input['middlename'] ?? ''));
$name = trim(implode(' ', array_filter([$firstName, $middleName, $surname], static fn($part) => $part !== '')));
$email = trim((string)($input['email'] ?? ''));
$phone = preg_replace('/\D+/', '', (string)($input['phone'] ?? ''));
$notes = trim((string)($input['notes'] ?? ''));
$date = (string)($input['date'] ?? '');
$start = (string)($input['start'] ?? '');
$tableId = filter_var($input['tableId'] ?? null, FILTER_VALIDATE_INT);
$guests = filter_var($input['guests'] ?? null, FILTER_VALIDATE_INT);
$paymentOption = (string)($input['payment'] ?? '');
$items = $input['items'] ?? [];
$isAccountBooking = ($_SESSION['role'] ?? '') === 'customer' && (int)($_SESSION['user_id'] ?? 0) > 0;
$validStarts = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
$bookingTimezone = new DateTimeZone('Asia/Manila');
$parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date, $bookingTimezone);
$dateErrors = DateTimeImmutable::getLastErrors();
$today = new DateTimeImmutable('today', $bookingTimezone);
$tomorrow = $today->modify('+1 day');
$lastBookableDate = $today->modify('+1 month');

if ((!$isAccountBooking && ($surname === '' || $firstName === '' || mb_strlen($surname) > 255 || mb_strlen($firstName) > 255 || mb_strlen($middleName) > 255
    || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255
    || strlen($phone) < 7 || strlen($phone) > 11)) || strlen($notes) > 65535
    || !$parsedDate || ($dateErrors && ($dateErrors['warning_count'] || $dateErrors['error_count']))
    || $parsedDate->format('Y-m-d') !== $date || $parsedDate < $tomorrow || $parsedDate > $lastBookableDate
    || $parsedDate->format('N') === '1'
    || !in_array($start, $validStarts, true) || $tableId === false || $tableId < 1
    || $guests === false || $guests < 1 || $guests > 20
    || !in_array($paymentOption, ['full', 'down'], true) || !is_array($items)) {
    respond(['success' => false, 'error' => 'Check the reservation details and try again.'], 400);
}

if (!$isOtpVerification) {
    try {
        if ($isAccountBooking) {
            $conn = getDB();
            $customerStmt = $conn->prepare('SELECT email FROM customers WHERE cust_id = ? LIMIT 1');
            $customerId = (int)$_SESSION['user_id'];
            $customerStmt->bind_param('i', $customerId);
            $customerStmt->execute();
            $customer = $customerStmt->get_result()->fetch_assoc();
            $conn->close();
            if (!$customer || !filter_var((string)$customer['email'], FILTER_VALIDATE_EMAIL)) {
                respond(['success' => false, 'error' => 'Your account email could not be verified. Update your account details and try again.'], 400);
            }
            $email = (string)$customer['email'];
        }
        $otp = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $otpId = storeOtp($email, 'reservation', $otp);
        $_SESSION['pending_reservation'] = [
            'payload' => $input,
            'email' => $email,
            'otp_id' => $otpId,
            'expires_at' => time() + 600,
        ];
        try {
            sendReservationOtpEmail($email, $otp);
        } catch (Throwable $exception) {
            deleteOtp($otpId);
            unset($_SESSION['pending_reservation']);
            throw $exception;
        }
        respond(['success' => true, 'otp_required' => true, 'email' => $email, 'expires_at' => $_SESSION['pending_reservation']['expires_at']]);
    } catch (Throwable $exception) {
        if (isset($conn) && $conn instanceof mysqli) $conn->close();
        respond(['success' => false, 'error' => 'We could not send a verification code. Please try again.'], 500);
    }
}

$endTime = DateTimeImmutable::createFromFormat('!H:i', $start)->modify('+2 hours')->format('H:i:s');

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $conn->begin_transaction();

    // Locking the table row serializes reservations for this table while we check overlaps.
    $tableStmt = $conn->prepare("SELECT t.table_id, t.table_code, tt.table_type_name, tt.max_capacity, tt.reservation_fee FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.table_id = ? AND t.is_archived = 0 FOR UPDATE");
    $tableStmt->bind_param('i', $tableId);
    $tableStmt->execute();
    $table = $tableStmt->get_result()->fetch_assoc();
    if (!$table || $guests > (int)$table['max_capacity']) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'That table is unavailable for the selected guest count. Choose another table.'], 409);
    }

    $overlapStmt = $conn->prepare("SELECT reservation_id FROM reservations WHERE table_id = ? AND reservation_date = ? AND status NOT IN ('cancelled', 'no-show') AND start_time < ? AND end_time > ? LIMIT 1");
    $overlapStmt->bind_param('isss', $tableId, $date, $endTime, $start);
    $overlapStmt->execute();
    if ($overlapStmt->get_result()->num_rows > 0) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'That table was just reserved for this time. Please choose another table or time.'], 409);
    }

    if ($isAccountBooking) {
        $signedInCustomerId = (int)$_SESSION['user_id'];
        $customerStmt = $conn->prepare("SELECT cust_id, email, surname, firstname, middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(firstname), ''), NULLIF(TRIM(middlename), ''), NULLIF(TRIM(surname), ''))) AS fullname, phone_num FROM customers WHERE cust_id = ? LIMIT 1");
        $customerStmt->bind_param('i', $signedInCustomerId);
        $customerStmt->execute();
        $customer = $customerStmt->get_result()->fetch_assoc();
        if (!$customer) {
            throw new RuntimeException('Customer account could not be found.');
        }
        if ($isOtpVerification && !hash_equals($reservationEmail, (string)$customer['email'])) {
            $conn->rollback();
            $conn->close();
            deleteOtp($verifiedOtpId);
            unset($_SESSION['pending_reservation']);
            respond(['success' => false, 'error' => 'Your account email changed during verification. Start the reservation again.', 'expired' => true], 409);
        }
        $customerId = (int)$customer['cust_id'];
        $name = (string)$customer['fullname'];
        $surname = (string)$customer['surname'];
        $firstName = (string)$customer['firstname'];
        $middleName = (string)($customer['middlename'] ?? '');
        $email = (string)$customer['email'];
        $phone = (string)$customer['phone_num'];
    } else {
        $name = trim($name);
        $email = trim($email);
        $phone = preg_replace('/\D+/', '', $phone);
        if ($name === '' || strlen($name) > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255
            || strlen($phone) < 7 || strlen($phone) > 11) {
            throw new RuntimeException('Enter valid contact details for your reservation.');
        }
        // Do not attach anonymous reservations to an existing customer by email alone.
        $insertCustomer = $conn->prepare('INSERT INTO customers (surname, firstname, middlename, email, phone_num) VALUES (?, ?, ?, ?, ?)');
        $insertCustomer->bind_param('sssss', $surname, $firstName, $middleName, $email, $phone);
        $insertCustomer->execute();
        $customerId = (int)$conn->insert_id;
    }

    // Serialize bookings by verified email so simultaneous requests on different
    // tables cannot pass the one-per-day check at the same time.
    $normalizedEmail = strtolower(trim($email));
    $emailLockName = 'reservation_email_' . substr(hash('sha256', $normalizedEmail), 0, 46);
    $lockStmt = $conn->prepare('SELECT GET_LOCK(?, 5) AS acquired');
    $lockStmt->bind_param('s', $emailLockName);
    $lockStmt->execute();
    if ((int)($lockStmt->get_result()->fetch_assoc()['acquired'] ?? 0) !== 1) {
        throw new RuntimeException('We could not verify your reservation limit. Please try again.');
    }
    $reservationEmailLockConnection = $conn;
    $reservationEmailLockName = $emailLockName;

    $dailyBookingStmt = $conn->prepare("SELECT r.reservation_id FROM reservations r JOIN customers c ON c.cust_id = r.cust_id WHERE LOWER(c.email) = LOWER(?) AND r.reservation_date = ? AND r.status IN ('confirmed', 'ongoing') LIMIT 1 FOR UPDATE");
    $dailyBookingStmt->bind_param('ss', $email, $date);
    $dailyBookingStmt->execute();
    if ($dailyBookingStmt->get_result()->num_rows > 0) {
        $conn->rollback();
        respond(['success' => false, 'error' => 'You already have a confirmed reservation for this date. Please choose another day.'], 409);
    }

    $reservationStmt = $conn->prepare("INSERT INTO reservations (cust_id, table_id, reservation_date, start_time, end_time, notes, guests_num, status, created_datetime) VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', NOW())");
    $reservationStmt->bind_param('iissssi', $customerId, $tableId, $date, $start, $endTime, $notes, $guests);
    $reservationStmt->execute();
    $reservationId = (int)$conn->insert_id;

    $baseFeeCents = (int)round((float)$table['reservation_fee'] * 100);
    $vipSurchargeCents = strtolower((string)$table['table_type_name']) === 'vip' ? max(0, $guests - 15) * 30000 : 0;
    $billCents = $baseFeeCents + $vipSurchargeCents;
    $chargedCents = ($paymentOption === 'down' ? (int)round($baseFeeCents * 0.30) : $baseFeeCents) + $vipSurchargeCents;
    $chargedAmount = number_format($chargedCents / 100, 2, '.', '');
    $billAmount = number_format($billCents / 100, 2, '.', '');
    $paymentDateTime = (new DateTimeImmutable('now', $bookingTimezone))->format('Y-m-d H:i:s');
    $paymentStmt = $conn->prepare("INSERT INTO reservations_payment (reservation_id, charged_fee, paid_amount, pay_method, pay_datetime) VALUES (?, ?, ?, 'cashless', ?)");
    $paymentStmt->bind_param('isss', $reservationId, $billAmount, $chargedAmount, $paymentDateTime);
    $paymentStmt->execute();

    $orderStmt = $conn->prepare("INSERT INTO orders (reservation_id, status, order_datetime, is_preorder) VALUES (?, 'pending', NOW(), TRUE)");
    $orderStmt->bind_param('i', $reservationId);
    $orderStmt->execute();
    $orderId = (int)$conn->insert_id;

    $totalCents = 0;
    $requestedItems = [];
    foreach ($items as $item) {
        if (!is_array($item)) throw new RuntimeException('An order item is invalid.');
        $itemId = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        if ($itemId === false || $itemId < 1 || $quantity === false || $quantity < 1 || $quantity > 99) {
            throw new RuntimeException('An order item is invalid.');
        }
        $requestedItems[$itemId] = ($requestedItems[$itemId] ?? 0) + $quantity;
        if ($requestedItems[$itemId] > 99) throw new RuntimeException('An order item quantity is too large.');
    }

    $itemStmt = $conn->prepare('SELECT item_name, price, is_available FROM menu_items WHERE menu_item_id = ? AND is_archived = 0 LIMIT 1');
    $insertItem = $conn->prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)');
    $itemsForEmail = [];
    foreach ($requestedItems as $itemId => $quantity) {
        $itemStmt->bind_param('i', $itemId);
        $itemStmt->execute();
        $menuItem = $itemStmt->get_result()->fetch_assoc();
        if (!$menuItem || !(bool)$menuItem['is_available']) {
            throw new RuntimeException('A selected preorder item is no longer available. Please update your preorder.');
        }
        $priceCents = (int)round((float)$menuItem['price'] * 100);
        if ($priceCents < 1) throw new RuntimeException('A selected preorder item has an invalid price.');
        $price = number_format($priceCents / 100, 2, '.', '');
        $insertItem->bind_param('iiis', $orderId, $itemId, $quantity, $price);
        $insertItem->execute();
        $totalCents += $priceCents * $quantity;
        $itemsForEmail[] = (string)$menuItem['item_name'] . ' × ' . $quantity;
    }

    $orderTotal = number_format($totalCents / 100, 2, '.', '');
    $orderPayment = $conn->prepare("INSERT INTO order_payment (order_id, total_amount, paid_amount, pay_method, pay_datetime) VALUES (?, ?, 0.00, 'cashless', NOW())");
    $orderPayment->bind_param('is', $orderId, $orderTotal);
    $orderPayment->execute();

    $conn->commit();
    releaseReservationEmailLock();
    $conn->close();
    try { deleteOtp($verifiedOtpId); } catch (Throwable $exception) {}
    unset($_SESSION['pending_reservation']);
    $reference = sprintf('VR-%02d-%s-%d', $tableId, $parsedDate->format('md'), $reservationId);
    $emailDetails = [
        'reference' => $reference,
        'name' => $name,
        'date' => $parsedDate->format('F j, Y'),
        'time' => DateTimeImmutable::createFromFormat('!H:i', $start, $bookingTimezone)->format('g:i A') . ' – ' . DateTimeImmutable::createFromFormat('!H:i', $start, $bookingTimezone)->modify('+2 hours')->format('g:i A'),
        'table' => (string)$table['table_type_name'] . ' ' . (string)$table['table_code'],
        'guests' => (string)$guests,
        'phone' => $phone,
        'items' => $itemsForEmail ? implode(', ', $itemsForEmail) : 'None',
        'notes' => $notes,
        'payment_option' => strtolower((string)$table['table_type_name']) === 'standard'
            ? 'No reservation fee'
            : ($paymentOption === 'down' ? '30% downpayment' : 'Full payment'),
        'payment_method' => 'Cashless',
        'payment_datetime' => DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $paymentDateTime, $bookingTimezone)->format('F j, Y g:i A'),
        'payment_amount' => '₱' . number_format((float)$chargedAmount, 2),
    ];
    $sendEmailWithRetry = static function (string $emailType, callable $send) use ($reservationId): bool {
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
    };
    $paymentEmailSent = $sendEmailWithRetry(
        'payment',
        static fn() => sendReservationPaymentEmail($email, $emailDetails)
    );
    usleep(1000000);
    $reservationEmailSent = $sendEmailWithRetry(
        'details',
        static fn() => sendReservationDetailsEmail($email, $emailDetails)
    );
    $emailWarning = !$paymentEmailSent || !$reservationEmailSent;
    respond([
        'success' => true,
        'reservationId' => $reservationId,
        'orderId' => $orderId,
        'reference' => $reference,
        'tableCode' => (string)$table['table_code'],
        'tableType' => (string)$table['table_type_name'],
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'fee' => (float)$table['reservation_fee'],
        'vipSurcharge' => $vipSurchargeCents / 100,
        'reservationBill' => $billCents / 100,
        'chargedFee' => $chargedCents / 100,
        'preorderTotal' => $totalCents / 100,
        'emailWarning' => $emailWarning,
        'paymentEmailSent' => $paymentEmailSent,
        'reservationEmailSent' => $reservationEmailSent,
    ]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        if ($conn->thread_id) $conn->rollback();
        $conn->close();
    }
    $message = $exception instanceof RuntimeException ? $exception->getMessage() : 'The reservation could not be saved. Please try again.';
    respond(['success' => false, 'error' => $message], 500);
}
