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
$password = trim($data['password'] ?? '');

// Validation
if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['message' => 'Please fill in all fields', 'type' => 'error']);
    exit;
}

try {
    // Check if user exists
    $stmt = $pdo->prepare('SELECT id, email, password, is_verified, role FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(['message' => 'Invalid email or password', 'type' => 'error']);
        exit;
    }

    // Verify password
    if (!password_verify($password, $user['password'])) {
        http_response_code(401);
        echo json_encode(['message' => 'Invalid email or password', 'type' => 'error']);
        exit;
    }

    if (!$user['is_verified']) {
        http_response_code(403);
        echo json_encode(['message' => 'Please verify your email before logging in', 'type' => 'error']);
        exit;
    }

    // Start session
    session_start();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];

    http_response_code(200);
    echo json_encode(['message' => 'Login successful! Redirecting...', 'type' => 'success']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Server error during login: ' . $e->getMessage(), 'type' => 'error']);
}
?>