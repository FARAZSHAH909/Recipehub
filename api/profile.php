<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost'); // Adjust if frontend is on a different port
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

session_start();

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['message' => 'Unauthorized: Please log in', 'type' => 'error']);
    exit;
}

$userId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Fetch user profile
        $stmt = $pdo->prepare(
            'SELECT first_name, last_name, email, bio, location, website, instagram, twitter, youtube, facebook, 
                    is_public, show_email, email_notifications, created_at 
            FROM users WHERE id = ?'
        );
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user) {
            http_response_code(404);
            echo json_encode(['message' => 'User not found', 'type' => 'error']);
            exit;
        }

        // Format response
        $response = [
            'firstName' => $user['first_name'],
            'lastName' => $user['last_name'],
            'email' => $user['email'],
            'bio' => $user['bio'] ?? '',
            'location' => $user['location'] ?? '',
            'website' => $user['website'] ?? '',
            'instagram' => $user['instagram'] ?? '',
            'twitter' => $user['twitter'] ?? '',
            'youtube' => $user['youtube'] ?? '',
            'facebook' => $user['facebook'] ?? '',
            'publicProfile' => (bool)$user['is_public'],
            'showEmail' => (bool)$user['show_email'],
            'emailNotifications' => (bool)$user['email_notifications'],
            'joined' => date('F Y', strtotime($user['created_at']))
        ];

        http_response_code(200);
        echo json_encode(['data' => $response, 'type' => 'success']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Server error fetching profile: ' . $e->getMessage(), 'type' => 'error']);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    // Extract and validate data
    $firstName = trim($data['firstName'] ?? '');
    $lastName = trim($data['lastName'] ?? '');
    $email = trim($data['email'] ?? '');
    $bio = trim($data['bio'] ?? '');
    $location = trim($data['location'] ?? '');
    $website = trim($data['website'] ?? '');
    $instagram = trim($data['instagram'] ?? '');
    $twitter = trim($data['twitter'] ?? '');
    $youtube = trim($data['youtube'] ?? '');
    $facebook = trim($data['facebook'] ?? '');
    $isPublic = isset($data['publicProfile']) ? (int)$data['publicProfile'] : 1;
    $showEmail = isset($data['showEmail']) ? (int)$data['showEmail'] : 0;
    $emailNotifications = isset($data['emailNotifications']) ? (int)$data['emailNotifications'] : 1;

    // Validation
    if (empty($firstName) || empty($lastName) || empty($email)) {
        http_response_code(400);
        echo json_encode(['message' => 'First name, last name, and email are required', 'type' => 'error']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['message' => 'Invalid email format', 'type' => 'error']);
        exit;
    }

    try {
        // Check if email is already used by another user
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id != ?');
        $stmt->execute([$email, $userId]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['message' => 'Email already in use by another account', 'type' => 'error']);
            exit;
        }

        // Update user profile
        $stmt = $pdo->prepare(
            'UPDATE users SET 
                first_name = ?, last_name = ?, email = ?, bio = ?, location = ?, website = ?, 
                instagram = ?, twitter = ?, youtube = ?, facebook = ?, 
                is_public = ?, show_email = ?, email_notifications = ?, updated_at = NOW()
            WHERE id = ?'
        );
        $stmt->execute([
            $firstName, $lastName, $email, $bio, $location, $website,
            $instagram, $twitter, $youtube, $facebook,
            $isPublic, $showEmail, $emailNotifications, $userId
        ]);

        // Update session
        $_SESSION['email'] = $email;

        http_response_code(200);
        echo json_encode(['message' => 'Profile updated successfully', 'type' => 'success']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['message' => 'Server error updating profile: ' . $e->getMessage(), 'type' => 'error']);
    }
} else {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed', 'type' => 'error']);
}
?>