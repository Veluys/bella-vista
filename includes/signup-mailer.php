<?php

function sendSignupOtpEmail(string $email, string $firstName, string $otp): void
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
    $mailer->addAddress($email, $firstName);
    $mailer->Subject = 'Your Bella Vista Dining verification code';
    $expiryMinutes = defined('OTP_EXPIRY_MINUTES') ? (int)OTP_EXPIRY_MINUTES : 10;
    $safeFirstName = htmlspecialchars($firstName, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $safeOtp = htmlspecialchars($otp, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

    $mailer->isHTML(true);
    $mailer->Body = <<<HTML
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your verification code</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0707;color:#f5eee3;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0a0707;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#17110f;border:1px solid #6b5935;">
          <tr>
            <td align="center" style="padding:34px 28px 12px;">
              <p style="margin:0;color:#dbbe72;font-family:Georgia,'Times New Roman',serif;font-size:16px;letter-spacing:3px;text-transform:uppercase;">Bella Vista</p>
              <p style="margin:5px 0 0;color:#f5eee3;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:5px;text-transform:uppercase;">Dining</p>
              <div style="width:64px;height:2px;margin:22px auto;background-color:#dbbe72;"></div>
              <h1 style="margin:0;color:#f5eee3;font-size:26px;font-weight:normal;">Verify your email</h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:12px 32px 30px;font-family:Arial,Helvetica,sans-serif;">
              <p style="margin:0 0 20px;color:#e6ddd0;font-size:15px;line-height:1.7;">Hello {$safeFirstName}, enter this code on the sign-up page to finish creating your account.</p>
              <div style="display:inline-block;padding:17px 28px;border:1px solid #dbbe72;background-color:#0f0c0b;color:#dbbe72;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:bold;letter-spacing:10px;">{$safeOtp}</div>
              <p style="margin:22px 0 0;color:#e6ddd0;font-size:14px;line-height:1.7;">This code expires in <strong style="color:#dbbe72;">{$expiryMinutes} minutes</strong>.</p>
              <p style="margin:18px 0 0;color:#b9ada0;font-size:12px;line-height:1.7;">If you did not request this code, you can ignore this email.</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px 20px;border-top:1px solid #443a29;color:#a99a86;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;">
              BELLA VISTA DINING
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
    $mailer->AltBody = "Hello {$firstName},\n\nYour six-digit sign-up verification code is: {$otp}\n\nThis code expires in {$expiryMinutes} minutes. If you did not request this code, you can ignore this email.\n\nBella Vista Dining";
    $mailer->send();
}

function sendPasswordResetOtpEmail(string $email, string $otp): void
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
    $mailer->Subject = 'Your Bella Vista Dining password reset code';

    $expiryMinutes = defined('OTP_EXPIRY_MINUTES') ? (int)OTP_EXPIRY_MINUTES : 10;
    $safeOtp = htmlspecialchars($otp, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $mailer->isHTML(true);
    $mailer->Body = <<<HTML
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Password reset verification code</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0707;color:#f5eee3;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0a0707;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#17110f;border:1px solid #6b5935;">
          <tr>
            <td align="center" style="padding:34px 28px 12px;">
              <p style="margin:0;color:#dbbe72;font-family:Georgia,'Times New Roman',serif;font-size:16px;letter-spacing:3px;text-transform:uppercase;">Bella Vista</p>
              <p style="margin:5px 0 0;color:#f5eee3;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:5px;text-transform:uppercase;">Dining</p>
              <div style="width:64px;height:2px;margin:22px auto;background-color:#dbbe72;"></div>
              <h1 style="margin:0;color:#f5eee3;font-size:26px;font-weight:normal;">Password reset</h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:12px 32px 30px;font-family:Arial,Helvetica,sans-serif;">
              <p style="margin:0 0 20px;color:#e6ddd0;font-size:15px;line-height:1.7;">Enter this code on the password reset page to verify your email and change your password.</p>
              <div style="display:inline-block;padding:17px 28px;border:1px solid #dbbe72;background-color:#0f0c0b;color:#dbbe72;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:bold;letter-spacing:10px;">{$safeOtp}</div>
              <p style="margin:22px 0 0;color:#e6ddd0;font-size:14px;line-height:1.7;">This code expires in <strong style="color:#dbbe72;">{$expiryMinutes} minutes</strong>.</p>
              <p style="margin:18px 0 0;color:#b9ada0;font-size:12px;line-height:1.7;">If you did not request a password reset, ignore this email. Your password will remain unchanged.</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px 20px;border-top:1px solid #443a29;color:#a99a86;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;">BELLA VISTA DINING</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
    $mailer->AltBody = "Your six-digit Bella Vista Dining password reset code is: {$otp}\n\nThis code expires in {$expiryMinutes} minutes. If you did not request a password reset, ignore this email. Your password will remain unchanged.";
    $mailer->send();
}
