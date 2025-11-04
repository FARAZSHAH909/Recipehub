<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

error_log("add-recipe.php called with method: " . $_SERVER['REQUEST_METHOD']); // Debug
error_log("Raw input: " . file_get_contents('php://input')); // Debug

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        error_log("Method not allowed: " . $_SERVER['REQUEST_METHOD']); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        exit;
    }

    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        http_response_code(400);
        error_log("Invalid JSON input"); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Invalid JSON input']);
        exit;
    }

    error_log("Parsed input: " . json_encode($input)); // Debug

    $title = $input['title'] ?? '';
    $description = $input['description'] ?? '';
    $category_id = isset($input['category']) ? (int)$input['category'] : 0;
    $difficulty = $input['difficulty'] ?? '';
    $prepTime = isset($input['prepTime']) ? (int)$input['prepTime'] : 0;
    $cookTime = isset($input['cookTime']) ? (int)$input['cookTime'] : 0;
    $servings = isset($input['servings']) ? (int)$input['servings'] : 0;
    $ingredients = $input['ingredients'] ?? [];
    $instructions = $input['instructions'] ?? [];
    $imagePath = $input['imagePath'] ?? null;

    // Validate required fields
    if (!$title || !$description || !$category_id || !$difficulty || !$prepTime || !$cookTime || !$servings || empty($ingredients) || empty($instructions)) {
        http_response_code(400);
        error_log("Validation failed: Missing required fields - title: '$title', description: '$description', category_id: $category_id, difficulty: '$difficulty', prepTime: $prepTime, cookTime: $cookTime, servings: $servings, ingredients: " . count($ingredients) . ", instructions: " . count($instructions)); // Debug
        echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
        exit;
    }

    // Validate category_id exists
    $stmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
    $stmt->execute([$category_id]);
    if (!$stmt->fetch()) {
        http_response_code(400);
        error_log("Invalid category_id: $category_id"); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Invalid category ID']);
        exit;
    }

    // Start transaction
    $pdo->beginTransaction();

    // Insert recipe
    $user_id = 1; // TODO: Replace with authenticated user ID
    $slug = strtolower(preg_replace('/[^a-z0-9]+/', '-', $title));
    $stmt = $pdo->prepare("
        INSERT INTO recipes (user_id, category_id, title, slug, description, image, prep_time, cook_time, servings, difficulty, is_published)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ");
    $stmt->execute([$user_id, $category_id, $title, $slug, $description, $imagePath, $prepTime, $cookTime, $servings, $difficulty]);
    $recipe_id = $pdo->lastInsertId();

    // Insert ingredients
    foreach ($ingredients as $index => $ingredient) {
        $numeric_amount = null;
        if (preg_match('/^(\d*\.?\d+)\s*(g|kg|ml|l|cup|tsp|tbsp)?/', $ingredient['amount'], $matches)) {
            $numeric_amount = (float)$matches[1];
        }
        $stmt = $pdo->prepare("
            INSERT INTO recipe_ingredients (recipe_id, amount, numeric_amount, ingredient, order_index)
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([$recipe_id, $ingredient['amount'], $numeric_amount, $ingredient['name'], $index]);
    }

    // Insert instructions
    foreach ($instructions as $index => $instruction) {
        $stmt = $pdo->prepare("
            INSERT INTO recipe_instructions (recipe_id, step_number, instruction)
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$recipe_id, $index + 1, $instruction]);
    }

    // Commit transaction
    $pdo->commit();

    error_log("Recipe added successfully: ID $recipe_id"); // Debug
    echo json_encode([
        'status' => 'success',
        'message' => 'Recipe added successfully',
        'recipe_id' => $recipe_id
    ]);

} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    error_log("Database error: " . $e->getMessage()); // Debug
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    error_log("Server error: " . $e->getMessage()); // Debug
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}
?>