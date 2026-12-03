<?php

function internalUserMailer(string $email, string $subject): \PHPMailer\PHPMailer\PHPMailer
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

function internalUserEscape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function internalUserEmailFrame(string $heading, string $intro, string $content): string
{
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
        . internalUserEscape($heading)
        . '</title></head><body style="margin:0;padding:0;background-color:#0a0707;color:#f5eee3;font-family:Georgia,\'Times New Roman\',serif;">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0a0707;padding:32px 12px;"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#17110f;border:1px solid #6b5935;">'
        . '<tr><td align="center" style="padding:34px 28px 12px;"><p style="margin:0;color:#dbbe72;font-size:16px;letter-spacing:3px;text-transform:uppercase;">Bella Vista</p>'
        . '<p style="margin:5px 0 0;color:#f5eee3;font-size:13px;letter-spacing:5px;text-transform:uppercase;">Dining</p>'
        . '<div style="width:64px;height:2px;margin:22px auto;background-color:#dbbe72;"></div><h1 style="margin:0;color:#f5eee3;font-size:26px;font-weight:normal;">'
        . internalUserEscape($heading)
        . '</h1></td></tr><tr><td style="padding:12px 32px 30px;font-family:Arial,Helvetica,sans-serif;">'
        . '<p style="margin:0 0 20px;color:#e6ddd0;font-size:15px;line-height:1.7;">' . internalUserEscape($intro) . '</p>'
        . $content
        . '</td></tr><tr><td align="center" style="padding:16px 20px;border-top:1px solid #443a29;color:#a99a86;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;">BELLA VISTA DINING</td></tr>'
        . '</table></td></tr></table></body></html>';
}

function sendInternalAccountCreatedEmail(string $email, string $firstName, string $password): void
{
    $safeEmail = internalUserEscape($email);
    $safePassword = internalUserEscape($password);
    $mailer = internalUserMailer($email, 'Your Bella Vista Dining account has been created');
    $mailer->isHTML(true);
    $mailer->Body = internalUserEmailFrame(
        'Your account is ready',
        'Hello ' . $firstName . ', a Bella Vista Dining account has been created for you.',
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">'
            . '<tr><td style="padding:10px 0;border-bottom:1px solid #443a29;color:#b9ada0;font-size:13px;">Email address</td><td align="right" style="padding:10px 0;border-bottom:1px solid #443a29;color:#f5eee3;font-size:13px;font-weight:bold;">' . $safeEmail . '</td></tr>'
            . '<tr><td style="padding:10px 0;color:#b9ada0;font-size:13px;">Temporary password</td><td align="right" style="padding:10px 0;color:#dbbe72;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;">' . $safePassword . '</td></tr>'
            . '</table><p style="margin:20px 0 0;color:#b9ada0;font-size:12px;line-height:1.7;">Please sign in with these credentials and change your password if your manager asks you to.</p>'
    );
    $mailer->AltBody = "Hello {$firstName},\n\nA Bella Vista Dining account has been created for you.\nEmail address: {$email}\nPassword: {$password}\n\nBella Vista Dining";
    $mailer->send();
}

function sendInternalAccountArchivedEmail(string $email, string $firstName): void
{
    $mailer = internalUserMailer($email, 'Your Bella Vista Dining account has been archived');
    $mailer->isHTML(true);
    $mailer->Body = internalUserEmailFrame(
        'Your account was archived',
        'Hello ' . $firstName . ', your Bella Vista Dining account was archived by a manager.',
        '<p style="margin:0;color:#e6ddd0;font-size:14px;line-height:1.7;">This account can no longer be used to sign in. If you believe this was done in error, please contact your manager.</p>'
    );
    $mailer->AltBody = "Hello {$firstName},\n\nYour Bella Vista Dining account was archived by a manager and can no longer be used to sign in. If you believe this was done in error, please contact your manager.\n\nBella Vista Dining";
    $mailer->send();
}

function sendInternalAccountRestoredEmail(string $email, string $firstName): void
{
    $mailer = internalUserMailer($email, 'Your Bella Vista Dining account is active again');
    $mailer->isHTML(true);
    $mailer->Body = internalUserEmailFrame(
        'Your account is active again',
        'Hello ' . $firstName . ', your Bella Vista Dining account has been unarchived by a manager.',
        '<p style="margin:0;color:#e6ddd0;font-size:14px;line-height:1.7;">You can use your account again to sign in with your existing email address and password.</p>'
    );
    $mailer->AltBody = "Hello {$firstName},\n\nYour Bella Vista Dining account has been unarchived by a manager. You can use your account again to sign in with your existing email address and password.\n\nBella Vista Dining";
    $mailer->send();
}
