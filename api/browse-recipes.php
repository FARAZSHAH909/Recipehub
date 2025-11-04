<?php
// No whitespace before this
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

// Suppress display of errors, log to file
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', 'C:/xampp/php/logs/php_error_log');

require_once 'config.php';

error_log("browse-recipes.php called with method: " . $_SERVER['REQUEST_METHOD']); // Debug
error_log("GET params: " . json_encode($_GET)); // Debug

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        error_log("Method not allowed: " . $_SERVER['REQUEST_METHOD']); // Debug
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        exit;
    }

    // Collect query parameters
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $category = isset($_GET['category']) ? explode(',', trim($_GET['category'])) : [];
    $time = isset($_GET['time']) ? explode(',', trim($_GET['time'])) : [];
    $difficulty = isset($_GET['difficulty']) ? explode(',', trim($_GET['difficulty'])) : [];
    $rating = isset($_GET['rating']) ? explode(',', trim($_GET['rating'])) : [];
    $sort = isset($_GET['sort']) ? trim($_GET['sort']) : 'newest';
    $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
    $perPage = isset($_GET['perPage']) ? max(1, (int)$_GET['perPage']) : 6;

    // Build SQL query
    $query = "
        SELECT r.id, r.title, r.description, r.image, r.prep_time, r.cook_time, 
               r.difficulty, r.rating, c.name AS category
        FROM recipes r
        JOIN categories c ON r.category_id = c.id
        WHERE r.is_published = 1
    ";
    $params = [];

    // Search filter
    if ($search) {
        $query .= " AND (r.title LIKE ? OR r.description LIKE ?)";
        $searchParam = "%$search%";
        $params[] = $searchParam;
        $params[] = $searchParam;
    }

    // Category filter
    if (!empty($category)) {
        $placeholders = implode(',', array_fill(0, count($category), '?'));
        $query .= " AND r.category_id IN ($placeholders)";
        foreach ($category as $cat) {
            $params[] = (int)$cat;
        }
    }

    // Time filter
    if (!empty($time)) {
        $timeConditions = [];
        foreach ($time as $t) {
            if ($t === 'quick') {
                $timeConditions[] = '(r.prep_time + r.cook_time) <= 30';
            } elseif ($t === 'medium') {
                $timeConditions[] = '(r.prep_time + r.cook_time) BETWEEN 31 AND 60';
            } elseif ($t === 'long') {
                $timeConditions[] = '(r.prep_time + r.cook_time) > 60';
            }
        }
        if (!empty($timeConditions)) {
            $query .= " AND (" . implode(' OR ', $timeConditions) . ")";
        }
    }

    // Difficulty filter
    if (!empty($difficulty)) {
        $placeholders = implode(',', array_fill(0, count($difficulty), '?'));
        $query .= " AND r.difficulty IN ($placeholders)";
        foreach ($difficulty as $diff) {
            $params[] = $diff;
        }
    }

    // Rating filter
    if (!empty($rating)) {
        $ratingConditions = [];
        foreach ($rating as $r) {
            $ratingConditions[] = "r.rating >= ?";
            $params[] = (int)$r;
        }
        $query .= " AND (" . implode(' OR ', $ratingConditions) . ")";
    }

    // Sorting
    switch ($sort) {
        case 'rating':
            $query .= " ORDER BY r.rating DESC";
            break;
        case 'time':
            $query .= " ORDER BY (r.prep_time + r.cook_time) ASC";
            break;
        case 'name':
            $query .= " ORDER BY r.title ASC";
            break;
        case 'newest':
        default:
            $query .= " ORDER BY r.id DESC";
            break;
    }

    // Pagination
    $offset = ($page - 1) * $perPage;
    $query .= " LIMIT ? OFFSET ?";

    error_log("SQL Query: " . $query); // Debug
    error_log("SQL Params: " . json_encode($params)); // Debug
    error_log("Pagination: LIMIT $perPage OFFSET $offset"); // Debug

    // Prepare and bind parameters
    $stmt = $pdo->prepare($query);
    foreach ($params as $index => $param) {
        $stmt->bindValue($index + 1, $param, is_int($param) ? PDO::PARAM_INT : PDO::PARAM_STR);
    }
    $stmt->bindValue(count($params) + 1, $perPage, PDO::PARAM_INT);
    $stmt->bindValue(count($params) + 2, $offset, PDO::PARAM_INT);

    $stmt->execute();
    $recipes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Count total recipes
    $countQuery = "SELECT COUNT(*) FROM recipes r JOIN categories c ON r.category_id = c.id WHERE r.is_published = 1";
    $countParams = [];
    if ($search) {
        $countQuery .= " AND (r.title LIKE ? OR r.description LIKE ?)";
        $countParams[] = $searchParam;
        $countParams[] = $searchParam;
    }
    if (!empty($category)) {
        $placeholders = implode(',', array_fill(0, count($category), '?'));
        $countQuery .= " AND r.category_id IN ($placeholders)";
        foreach ($category as $cat) {
            $countParams[] = (int)$cat;
        }
    }
    if (!empty($time)) {
        $timeConditions = [];
        foreach ($time as $t) {
            if ($t === 'quick') {
                $timeConditions[] = '(r.prep_time + r.cook_time) <= 30';
            } elseif ($t === 'medium') {
                $timeConditions[] = '(r.prep_time + r.cook_time) BETWEEN 31 AND 60';
            } elseif ($t === 'long') {
                $timeConditions[] = '(r.prep_time + r.cook_time) > 60';
            }
        }
        if (!empty($timeConditions)) {
            $countQuery .= " AND (" . implode(' OR ', $timeConditions) . ")";
        }
    }
    if (!empty($difficulty)) {
        $placeholders = implode(',', array_fill(0, count($difficulty), '?'));
        $countQuery .= " AND r.difficulty IN ($placeholders)";
        foreach ($difficulty as $diff) {
            $countParams[] = $diff;
        }
    }
    if (!empty($rating)) {
        $ratingConditions = [];
        foreach ($rating as $r) {
            $ratingConditions[] = "r.rating >= ?";
            $countParams[] = (int)$r;
        }
        $countQuery .= " AND (" . implode(' OR ', $ratingConditions) . ")";
    }

    $countStmt = $pdo->prepare($countQuery);
    foreach ($countParams as $index => $param) {
        $countStmt->bindValue($index + 1, $param, is_int($param) ? PDO::PARAM_INT : PDO::PARAM_STR);
    }
    $countStmt->execute();
    $totalRecipes = $countStmt->fetchColumn();

    // Format response
    $response = [
        'status' => 'success',
        'recipes' => array_map(function ($recipe) {
            return [
                'id' => (int)$recipe['id'],
                'title' => $recipe['title'],
                'description' => $recipe['description'],
                'image' => $recipe['image'] ? 'http://localhost/recipehub/' . $recipe['image'] : '/placeholder.svg?height=300&width=400',
                'cookTime' => (int)$recipe['prep_time'] + (int)$recipe['cook_time'],
                'difficulty' => $recipe['difficulty'],
                'rating' => (float)$recipe['rating'],
                'category' => $recipe['category'],
                'time' => (int)$recipe['prep_time'] + (int)$recipe['cook_time'] <= 30 ? 'quick' : ((int)$recipe['prep_time'] + (int)$recipe['cook_time'] <= 60 ? 'medium' : 'long')
            ];
        }, $recipes),
        'total' => (int)$totalRecipes,
        'page' => $page,
        'perPage' => $perPage
    ];

    error_log("Recipes fetched: " . count($recipes)); // Debug
    echo json_encode($response);

} catch (PDOException $e) {
    http_response_code(500);
    error_log("Database error: " . $e->getMessage()); // Debug
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    error_log("Server error: " . $e->getMessage()); // Debug
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
    exit;
}
?>