<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost'); // Restrict to XAMPP localhost
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed', 'type' => 'error']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

// Validation
if (empty($email)) {
    http_response_code(400);
    echo json_encode(['message' => 'Please enter your email address', 'type' => 'error']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['message' => 'Please enter a valid email address', 'type' => 'error']);
    exit;
}

try {
    // Check if user exists
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['message' => 'No account found with this email', 'type' => 'error']);
        exit;
    }

    // Generate reset token
    $resetToken = bin2hex(random_bytes(32));
    $resetExpires = date('Y-m-d H:i:s', strtotime('+1 hour'));

    // Store reset token
    $stmt = $pdo->prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE email = ?');
    $stmt->execute([$resetToken, $resetExpires, $email]);

    // Log reset link (replace with email sending in production)
    error_log("Password reset link: http://localhost/reset-password?token=$resetToken");

    http_response_code(200);
    echo json_encode(['message' => "Password reset link sent to $email", 'type' => 'success']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Server error during password reset: ' . $e->getMessage(), 'type' => 'error']);
}
?>