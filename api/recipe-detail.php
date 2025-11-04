<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'config.php';

try {
    // Get recipe ID from query parameter
    $recipe_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if ($recipe_id <= 0) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid recipe ID']);
        exit;
    }

    // Fetch recipe details
    $stmt = $pdo->prepare("
        SELECT 
            r.id,
            r.title,
            r.description,
            r.image,
            r.prep_time AS prepTime,
            r.cook_time AS cookTime,
            r.servings,
            r.difficulty,
            r.rating,
            r.like_count AS likes,
            u.first_name AS chef_first_name,
            u.last_name AS chef_last_name,
            c.name AS category
        FROM recipes r
        JOIN users u ON r.user_id = u.id
        JOIN categories c ON r.category_id = c.id
        WHERE r.id = ? AND r.is_published = 1
    ");
    $stmt->execute([$recipe_id]);
    $recipe = $stmt->fetch();

    if (!$recipe) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Recipe not found']);
        exit;
    }

    // Fetch ingredients
    $stmt = $pdo->prepare("
        SELECT amount, numeric_amount, ingredient
        FROM recipe_ingredients
        WHERE recipe_id = ?
        ORDER BY order_index
    ");
    $stmt->execute([$recipe_id]);
    $ingredients = $stmt->fetchAll();

    // Fetch instructions
    $stmt = $pdo->prepare("
        SELECT step_number, instruction
        FROM recipe_instructions
        WHERE recipe_id = ?
        ORDER BY step_number
    ");
    $stmt->execute([$recipe_id]);
    $instructions = $stmt->fetchAll();

    // Format response
    $response = [
        'status' => 'success',
        'data' => [
            'id' => $recipe['id'],
            'title' => $recipe['title'],
            'description' => $recipe['description'],
            'image' => $recipe['image'] ?? '/placeholder.svg?height=500&width=600',
            'prepTime' => $recipe['prepTime'],
            'cookTime' => $recipe['cookTime'],
            'servings' => $recipe['servings'],
            'difficulty' => $recipe['difficulty'],
            'rating' => $recipe['rating'],
            'likes' => $recipe['likes'],
            'chef' => $recipe['chef_first_name'] . ' ' . $recipe['chef_last_name'],
            'category' => $recipe['category'],
            'ingredients' => array_map(function($ingredient) {
                return [
                    'amount' => $ingredient['amount'],
                    'numeric_amount' => $ingredient['numeric_amount'] ?? null,
                    'name' => $ingredient['ingredient']
                ];
            }, $ingredients),
            'instructions' => array_map(function($instruction) {
                return [
                    'step_number' => $instruction['step_number'],
                    'instruction' => $instruction['instruction']
                ];
            }, $instructions)
        ]
    ];

    echo json_encode($response);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?> 