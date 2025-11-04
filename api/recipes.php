<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Allow CORS for frontend

require_once 'config.php'; // Include database configuration

try {
    // Query to fetch all published recipes with chef and category details
    $stmt = $pdo->prepare("
        SELECT 
            r.id,
            r.title,
            r.description,
            r.image,
            r.cook_time AS cookTime,
            r.difficulty,
            r.rating,
            r.like_count AS likes,
            u.first_name AS chef_first_name,
            u.last_name AS chef_last_name,
            c.name AS category
        FROM recipes r
        JOIN users u ON r.user_id = u.id
        JOIN categories c ON r.category_id = c.id
        WHERE r.is_published = 1
        ORDER BY r.created_at DESC
    ");
    $stmt->execute();
    $recipes = $stmt->fetchAll();

    // Format response to match frontend expectations
    $response = [
        'status' => 'success',
        'data' => array_map(function($recipe) {
            return [
                'id' => $recipe['id'],
                'title' => $recipe['title'],
                'description' => $recipe['description'],
                'image' => $recipe['image'] ?? '/placeholder.svg?height=400&width=600',
                'cookTime' => $recipe['cookTime'],
                'difficulty' => $recipe['difficulty'],
                'rating' => $recipe['rating'],
                'category' => $recipe['category'],
                'chef' => $recipe['chef_first_name'] . ' ' . $recipe['chef_last_name'],
                'likes' => $recipe['likes']
            ];
        }, $recipes)
    ];

    echo json_encode($response);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>