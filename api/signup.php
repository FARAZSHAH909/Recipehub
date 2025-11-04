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
$firstName = trim($data['firstName'] ?? '');
$lastName = trim($data['lastName'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

// Validation
if (empty($firstName) || empty($lastName) || empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['message' => 'All fields are required', 'type' => 'error']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['message' => 'Invalid email format', 'type' => 'error']);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(['message' => 'Password must be at least 8 characters long', 'type' => 'error']);
    exit;
}

try {
    // Check if email already exists
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(400);
        echo json_encode(['message' => 'Email already registered', 'type' => 'error']);
        exit;
    }

    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    // Insert user
    $stmt = $pdo->prepare(
        'INSERT INTO users (first_name, last_name, email, password, role, is_verified, created_at, updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())'
    );
    $stmt->execute([$firstName, $lastName, $email, $hashedPassword, 'user', 1]);

    // Start session
    session_start();
    $_SESSION['user_id'] = $pdo->lastInsertId();
    $_SESSION['email'] = $email;
    $_SESSION['role'] = 'user';

    http_response_code(201);
    echo json_encode(['message' => 'Account created successfully! Welcome to RecipeHub!', 'type' => 'success']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Server error during signup: ' . $e->getMessage(), 'type' => 'error']);
}
?>