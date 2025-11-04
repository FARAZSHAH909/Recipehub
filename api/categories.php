<?php
// require_once 'config.php';

// header('Content-Type: application/json');
// header('Access-Control-Allow-Origin: *');
// header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
// header('Access-Control-Allow-Headers: Content-Type');

// // Enable error logging
// ini_set('display_errors', 0);
// ini_set('log_errors', 1);
// ini_set('error_log', 'C:/xampp/htdocs/recipehub/logs/php_errors.log');

// $method = $_SERVER['REQUEST_METHOD'];
// $action = isset($_GET['action']) ? $_GET['action'] : '';

// switch ($method) {
//     case 'GET':
//         if ($action === 'trending') {
//             try {
//                 $stmt = $pdo->query('
//                     SELECT c.id, c.name, c.description, c.recipe_count, c.follower_count, 
//                            u.first_name AS author, 
//                            CONCAT(LEFT(u.first_name, 1), LEFT(u.last_name, 1)) AS author_initials
//                     FROM collections c
//                     JOIN users u ON c.user_id = u.id
//                     WHERE c.is_public = 1
//                     ORDER BY c.follower_count DESC
//                     LIMIT 6
//                 ');
//                 $collections = $stmt->fetchAll();
                
//                 $gradients = [
//                     'from-red-400 to-pink-500',
//                     'from-green-400 to-teal-500',
//                     'from-orange-400 to-red-500',
//                     'from-purple-400 to-pink-500',
//                     'from-blue-400 to-indigo-500',
//                     'from-green-400 to-blue-500'
//                 ];
                
//                 $result = array_map(function ($collection, $index) use ($gradients) {
//                     return [
//                         'id' => $collection['id'],
//                         'name' => $collection['name'],
//                         'description' => $collection['description'],
//                         'recipes' => $collection['recipe_count'],
//                         'followers' => number_format($collection['follower_count'] / 1000, 1) . 'k',
//                         'author' => $collection['author'],
//                         'authorInitials' => $collection['author_initials'],
//                         'gradient' => $gradients[$index % count($gradients)],
//                         'trending' => "#{$index + 1} This Week"
//                     ];
//                 }, $collections, array_keys($collections));
                
//                 echo json_encode(['success' => true, 'data' => $result]);
//             } catch (Exception $e) {
//                 http_response_code(500);
//                 echo json_encode(['success' => false, 'error' => 'Failed to fetch trending collections: ' . $e->getMessage()]);
//             }
//         } else {
//             http_response_code(400);
//             echo json_encode(['success' => false, 'error' => 'Invalid action']);
//         }
//         break;

//     case 'POST':
//         if ($action === 'create') {
//             $data = json_decode(file_get_contents('php://input'), true);
            
//             // Log incoming data for debugging
//             file_put_contents('C:/xampp/htdocs/recipehub/logs/debug.log', print_r($data, true) . "\n", FILE_APPEND);

//             // Validate input
//             if (!isset($data['name']) || !isset($data['description']) || empty(trim($data['name']))) {
//                 http_response_code(400);
//                 echo json_encode(['success' => false, 'error' => 'Name and description are required and name cannot be empty']);
//                 exit;
//             }

//             // Sanitize inputs
//             $name = filter_var(trim($data['name']), FILTER_SANITIZE_FULL_SPECIAL_CHARS);
//             $description = filter_var(trim($data['description']), FILTER_SANITIZE_FULL_SPECIAL_CHARS);
//             $category = isset($data['category']) && !empty(trim($data['category'])) ? filter_var(trim($data['category']), FILTER_SANITIZE_FULL_SPECIAL_CHARS) : null;
//             $is_public = isset($data['privacy']) && $data['privacy'] === 'public' ? 1 : 0;
//             $cover_image = isset($data['cover_image']) ? filter_var(trim($data['cover_image']), FILTER_SANITIZE_FULL_SPECIAL_CHARS) : null;
//             $user_id = 1; // Replace with actual authenticated user ID
//             $slug = strtolower(preg_replace('/[^A-Za-z0-9-]+/', '-', $name));

//             // Ensure slug is not empty
//             if (empty($slug)) {
//                 $slug = 'collection-' . time();
//             }

//             try {
//                 // Check for duplicate slug
//                 $stmt = $pdo->prepare('SELECT COUNT(*) FROM collections WHERE slug = ? AND user_id = ?');
//                 $stmt->execute([$slug, $user_id]);
//                 if ($stmt->fetchColumn() > 0) {
//                     $slug = $slug . '-' . time();
//                 }

//                 // Insert collection
//                 $stmt = $pdo->prepare('
//                     INSERT INTO collections (user_id, name, slug, description, cover_image, category, is_public)
//                     VALUES (?, ?, ?, ?, ?, ?, ?)
//                 ');
//                 $stmt->execute([$user_id, $name, $slug, $description, $cover_image, $category, $is_public]);

//                 echo json_encode(['success' => true, 'message' => 'Collection created successfully']);
//             } catch (Exception $e) {
//                 http_response_code(500);
//                 echo json_encode(['success' => false, 'error' => 'Failed to create collection: ' . $e->getMessage()]);
//             }
//         } else {
//             http_response_code(400);
//             echo json_encode(['success' => false, 'error' => 'Invalid action']);
//         }
//         break;

//     case 'PUT':
//         if ($action === 'follow') {
//             $data = json_decode(file_get_contents('php://input'), true);
//             $collection_id = isset($data['collection_id']) ? (int)$data['collection_id'] : 0;
//             $user_id = 1; // Replace with actual authenticated user ID

//             try {
//                 if ($collection_id <= 0) {
//                     throw new Exception('Invalid collection ID');
//                 }

//                 // Check if already followed
//                 $stmt = $pdo->prepare('SELECT COUNT(*) FROM collection_followers WHERE collection_id = ? AND user_id = ?');
//                 $stmt->execute([$collection_id, $user_id]);
//                 if ($stmt->fetchColumn() > 0) {
//                     http_response_code(400);
//                     echo json_encode(['success' => false, 'error' => 'Already following this collection']);
//                     exit;
//                 }

//                 // Add follow
//                 $stmt = $pdo->prepare('
//                     INSERT INTO collection_followers (collection_id, user_id)
//                     VALUES (?, ?)
//                 ');
//                 $stmt->execute([$collection_id, $user_id]);

//                 // Update follower count
//                 $stmt = $pdo->prepare('
//                     UPDATE collections 
//                     SET follower_count = (SELECT COUNT(*) FROM collection_followers WHERE collection_id = ?)
//                     WHERE id = ?
//                 ');
//                 $stmt->execute([$collection_id, $collection_id]);

//                 echo json_encode(['success' => true, 'message' => 'Followed collection']);
//             } catch (Exception $e) {
//                 http_response_code(500);
//                 echo json_encode(['success' => false, 'error' => 'Failed to follow collection: ' . $e->getMessage()]);
//             }
//         } elseif ($action === 'unfollow') {
//             $data = json_decode(file_get_contents('php://input'), true);
//             $collection_id = isset($data['collection_id']) ? (int)$data['collection_id'] : 0;
//             $user_id = 1; // Replace with actual authenticated user ID

//             try {
//                 if ($collection_id <= 0) {
//                     throw new Exception('Invalid collection ID');
//                 }

//                 // Remove follow
//                 $stmt = $pdo->prepare('
//                     DELETE FROM collection_followers 
//                     WHERE collection_id = ? AND user_id = ?
//                 ');
//                 $stmt->execute([$collection_id, $user_id]);

//                 // Update follower count
//                 $stmt = $pdo->prepare('
//                     UPDATE collections 
//                     SET follower_count = (SELECT COUNT(*) FROM collection_followers WHERE collection_id = ?)
//                     WHERE id = ?
//                 ');
//                 $stmt->execute([$collection_id, $collection_id]);

//                 echo json_encode(['success' => true, 'message' => 'Unfollowed collection']);
//             } catch (Exception $e) {
//                 http_response_code(500);
//                 echo json_encode(['success' => false, 'error' => 'Failed to unfollow collection: ' . $e->getMessage()]);
//             }
//         } else {
//             http_response_code(400);
//             echo json_encode(['success' => false, 'error' => 'Invalid action']);
//         }
//         break;

//     default:
//         http_response_code(405);
//         echo json_encode(['success' => false, 'error' => 'Method not allowed']);
// }
?>