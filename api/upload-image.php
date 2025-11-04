<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

error_log("upload-image.php called with method: " . $_SERVER['REQUEST_METHOD']); // Debug

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        error_log("Method not allowed: " . $_SERVER['REQUEST_METHOD']); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        exit;
    }

    if (!isset($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) {
        http_response_code(400);
        error_log("No image uploaded"); // Debug
        echo json_encode(['status' => 'error', 'message' => 'No image uploaded']);
        exit;
    }

    $file = $_FILES['image'];
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    $maxSize = 5 * 1024 * 1024; // 5MB

    error_log("File received: " . json_encode([
        'name' => $file['name'],
        'type' => $file['type'],
        'size' => $file['size']
    ])); // Debug

    // Validate file type and size
    if (!in_array($file['type'], $allowedTypes)) {
        http_response_code(400);
        error_log("Invalid file type: " . $file['type']); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Invalid file type. Only JPEG, PNG, and GIF are allowed']);
        exit;
    }

    if ($file['size'] > $maxSize) {
        http_response_code(400);
        error_log("File size exceeds 5MB: " . $file['size']); // Debug
        echo json_encode(['status' => 'error', 'message' => 'File size exceeds 5MB']);
        exit;
    }

    // Generate unique filename
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = 'recipe_' . uniqid() . '.' . $extension;
    $uploadDir = '../uploads/';
    $uploadPath = $uploadDir . $filename;

    // Create uploads directory if it doesn't exist
    if (!is_dir($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            http_response_code(500);
            error_log("Failed to create uploads directory"); // Debug
            echo json_encode(['status' => 'error', 'message' => 'Failed to create uploads directory']);
            exit;
        }
    }

    // Check if directory is writable
    if (!is_writable($uploadDir)) {
        http_response_code(500);
        error_log("Uploads directory is not writable"); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Uploads directory is not writable']);
        exit;
    }

    // Move uploaded file
    if (!move_uploaded_file($file['tmp_name'], $uploadPath)) {
        http_response_code(500);
        error_log("Failed to upload image to: $uploadPath"); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Failed to upload image']);
        exit;
    }

    error_log("Image uploaded successfully: $uploadPath"); // Debug
    echo json_encode([
        'status' => 'success',
        'imagePath' => 'uploads/' . $filename
    ]);

} catch (Exception $e) {
    http_response_code(500);
    error_log("Server error: " . $e->getMessage()); // Debug
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}
?>