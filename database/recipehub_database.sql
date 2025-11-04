SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

-- Create database
CREATE DATABASE IF NOT EXISTS `recipehub` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `recipehub`;

-- Table structure for table `users`
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `instagram` varchar(255) DEFAULT NULL,
  `twitter` varchar(255) DEFAULT NULL,
  `youtube` varchar(255) DEFAULT NULL,
  `facebook` varchar(255) DEFAULT NULL,
  `role` enum('user','admin','moderator') NOT NULL DEFAULT 'user',
  `is_public` tinyint(1) DEFAULT 1,
  `show_email` tinyint(1) DEFAULT 0,
  `email_notifications` tinyint(1) DEFAULT 1,
  `is_verified` tinyint(1) DEFAULT 0,
  `reset_token` varchar(64) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_is_verified` (`is_verified`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `categories`
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL UNIQUE,
  `description` text DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `color` varchar(20) DEFAULT NULL,
  `recipe_count` int(11) DEFAULT 0,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipes`
CREATE TABLE `recipes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(200) NOT NULL UNIQUE,
  `description` text NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `prep_time` int(11) NOT NULL,
  `cook_time` int(11) NOT NULL,
  `total_time` int(11) DEFAULT NULL,
  `servings` int(11) NOT NULL,
  `difficulty` enum('easy','medium','hard') NOT NULL,
  `rating` decimal(3,2) DEFAULT 0.00,
  `rating_count` int(11) DEFAULT 0,
  `like_count` int(11) DEFAULT 0,
  `view_count` int(11) DEFAULT 0,
  `is_featured` tinyint(1) DEFAULT 0,
  `is_published` tinyint(1) DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_slug` (`slug`),
  KEY `idx_is_featured` (`is_featured`),
  KEY `idx_is_published` (`is_published`),
  KEY `idx_title` (`title`),
  KEY `idx_category_published` (`category_id`, `is_published`),
  CONSTRAINT `recipes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `recipes_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_ingredients`
CREATE TABLE `recipe_ingredients` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `amount` varchar(50) NOT NULL,
  `numeric_amount` DECIMAL(10,2) DEFAULT NULL,
  `ingredient` varchar(200) NOT NULL,
  `order_index` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_recipe_id` (`recipe_id`),
  CONSTRAINT `recipe_ingredients_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_instructions`
CREATE TABLE `recipe_instructions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `step_number` int(11) NOT NULL,
  `instruction` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_recipe_id` (`recipe_id`),
  CONSTRAINT `recipe_instructions_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_ratings`
CREATE TABLE `recipe_ratings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL,
  `review` text DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `recipe_user_rating` (`recipe_id`, `user_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `recipe_ratings_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `recipe_ratings_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_comments`
CREATE TABLE `recipe_comments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `comment` text NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_recipe_id` (`recipe_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `recipe_comments_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `recipe_comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_likes`
CREATE TABLE `recipe_likes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `recipe_user_like` (`recipe_id`, `user_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `recipe_likes_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `recipe_likes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `recipe_favorites`
CREATE TABLE `recipe_favorites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipe_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `recipe_user_favorite` (`recipe_id`, `user_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `recipe_favorites_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `recipe_favorites_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `collections`
CREATE TABLE `collections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `cover_image` varchar(255) DEFAULT NULL,
  `category` varchar(50) DEFAULT NULL,
  `is_public` tinyint(1) DEFAULT 1,
  `recipe_count` int(11) DEFAULT 0,
  `follower_count` int(11) DEFAULT 0,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_collection_slug` (`user_id`, `slug`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `collections_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `collection_recipes`
CREATE TABLE `collection_recipes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `collection_id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `added_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `collection_recipe` (`collection_id`, `recipe_id`),
  KEY `idx_recipe_id` (`recipe_id`),
  CONSTRAINT `collection_recipes_ibfk_1` FOREIGN KEY (`collection_id`) REFERENCES `collections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `collection_recipes_ibfk_2` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `collection_followers`
CREATE TABLE `collection_followers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `collection_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `followed_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `collection_user_follow` (`collection_id`, `user_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `collection_followers_ibfk_1` FOREIGN KEY (`collection_id`) REFERENCES `collections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `collection_followers_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `newsletter_subscribers`
CREATE TABLE `newsletter_subscribers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL UNIQUE,
  `is_active` tinyint(1) DEFAULT 1,
  `subscribed_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample categories
INSERT INTO `categories` (`name`, `slug`, `description`, `icon`, `color`) VALUES
('Breakfast', 'breakfast', 'Start your day with delicious breakfast recipes', 'fas fa-coffee', '#FF6B6B'),
('Lunch', 'lunch', 'Quick and satisfying lunch ideas', 'fas fa-hamburger', '#4ECDC4'),
('Dinner', 'dinner', 'Hearty dinner recipes for the whole family', 'fas fa-utensils', '#45B7D1'),
('Dessert', 'dessert', 'Sweet treats and indulgent desserts', 'fas fa-birthday-cake', '#96CEB4'),
('Appetizers', 'appetizers', 'Perfect starters for any occasion', 'fas fa-cheese', '#FFEAA7'),
('Beverages', 'beverages', 'Refreshing drinks and cocktails', 'fas fa-glass-cheers', '#DDA0DD');

-- Insert sample admin user
INSERT INTO `users` (`first_name`, `last_name`, `email`, `password`, `bio`, `is_verified`, `role`) VALUES
('Admin', 'User', 'admin@recipehub.com', '$2y$10$4J9z3X8z7Y2v1W5u9Q0tT.4k3J2h1G7p8R5m9N0q2W3x4Y5z6A7b', 'Welcome to RecipeHub! I\'m here to help you discover amazing recipes.', 1, 'admin');

-- Insert sample recipes
INSERT INTO `recipes` (`user_id`, `category_id`, `title`, `slug`, `description`, `prep_time`, `cook_time`, `total_time`, `servings`, `difficulty`, `rating`, `rating_count`, `like_count`, `view_count`, `is_featured`) VALUES
(1, 3, 'Spaghetti Carbonara', 'spaghetti-carbonara', 'Classic Italian pasta dish with eggs, cheese, and pancetta', 15, 20, 35, 4, 'medium', 4.8, 125, 89, 1240, 1),
(1, 4, 'Chocolate Chip Cookies', 'chocolate-chip-cookies', 'Soft and chewy homemade cookies with premium chocolate chips', 15, 12, 27, 24, 'easy', 4.6, 98, 67, 890, 1),
(1, 2, 'Caesar Salad', 'caesar-salad', 'Fresh and crispy salad with homemade dressing and croutons', 15, 0, 15, 4, 'easy', 4.5, 76, 45, 567, 0),
(1, 3, 'Beef Tacos', 'beef-tacos', 'Spicy and delicious beef tacos with fresh toppings', 10, 15, 25, 6, 'easy', 4.7, 112, 78, 1100, 1),
(1, 1, 'Fluffy Pancakes', 'fluffy-pancakes', 'Light and fluffy breakfast pancakes with maple syrup', 10, 15, 25, 4, 'easy', 4.4, 89, 56, 750, 0),
(1, 3, 'Chicken Curry', 'chicken-curry', 'Aromatic Indian curry with tender chicken and spices', 20, 30, 50, 6, 'medium', 4.9, 156, 123, 1350, 1);

-- Insert sample ingredients
INSERT INTO `recipe_ingredients` (`recipe_id`, `amount`, `numeric_amount`, `ingredient`, `order_index`) VALUES
(1, '400g', 400.00, 'spaghetti', 1),
(1, '200g', 200.00, 'pancetta, diced', 2),
(1, '4', 4.00, 'large eggs', 3),
(1, '100g', 100.00, 'Pecorino Romano cheese, grated', 4),
(1, '2 cloves', 2.00, 'garlic, minced', 5),
(2, '2 1/4 cups', 2.25, 'all-purpose flour', 1),
(2, '1 tsp', 1.00, 'baking soda', 2),
(2, '1 tsp', 1.00, 'salt', 3),
(2, '1 cup', 1.00, 'butter, softened', 4),
(2, '2 cups', 2.00, 'chocolate chips', 5);

-- Insert sample instructions
INSERT INTO `recipe_instructions` (`recipe_id`, `step_number`, `instruction`) VALUES
(1, 1, 'Bring a large pot of salted water to boil. Cook spaghetti according to package directions until al dente.'),
(1, 2, 'While pasta cooks, heat a large skillet over medium heat. Add pancetta and cook until crispy.'),
(1, 3, 'In a bowl, whisk together eggs, cheese, and black pepper.'),
(1, 4, 'Drain pasta, reserving 1 cup pasta water. Add hot pasta to skillet with pancetta.'),
(1, 5, 'Remove from heat and quickly stir in egg mixture, adding pasta water as needed for creaminess.'),
(2, 1, 'Preheat oven to 375°F (190°C). Line baking sheets with parchment paper.'),
(2, 2, 'In a bowl, whisk together flour, baking soda, and salt.'),
(2, 3, 'In another bowl, cream butter and sugars until light and fluffy.'),
(2, 4, 'Beat in eggs and vanilla. Gradually mix in flour mixture.'),
(2, 5, 'Stir in chocolate chips. Drop rounded tablespoons onto prepared baking sheets.'),
(2, 6, 'Bake for 9-11 minutes until golden brown. Cool on baking sheet for 5 minutes.');

-- Triggers to update counters
DELIMITER $$

CREATE TRIGGER update_total_time BEFORE INSERT ON recipes
FOR EACH ROW
BEGIN
    SET NEW.total_time = NEW.prep_time + NEW.cook_time;
END$$

CREATE TRIGGER update_total_time_update BEFORE UPDATE ON recipes
FOR EACH ROW
BEGIN
    SET NEW.total_time = NEW.prep_time + NEW.cook_time;
END$$

CREATE TRIGGER update_recipe_rating AFTER INSERT ON recipe_ratings
FOR EACH ROW
BEGIN
    UPDATE recipes 
    SET rating = (SELECT AVG(rating) FROM recipe_ratings WHERE recipe_id = NEW.recipe_id),
        rating_count = (SELECT COUNT(*) FROM recipe_ratings WHERE recipe_id = NEW.recipe_id)
    WHERE id = NEW.recipe_id;
END$$

CREATE TRIGGER update_recipe_rating_after_update AFTER UPDATE ON recipe_ratings
FOR EACH ROW
BEGIN
    UPDATE recipes 
    SET rating = (SELECT AVG(rating) FROM recipe_ratings WHERE recipe_id = NEW.recipe_id),
        rating_count = (SELECT COUNT(*) FROM recipe_ratings WHERE recipe_id = NEW.recipe_id)
    WHERE id = NEW.recipe_id;
END$$

CREATE TRIGGER update_recipe_rating_after_delete AFTER DELETE ON recipe_ratings
FOR EACH ROW
BEGIN
    UPDATE recipes 
    SET rating = COALESCE((SELECT AVG(rating) FROM recipe_ratings WHERE recipe_id = OLD.recipe_id), 0),
        rating_count = (SELECT COUNT(*) FROM recipe_ratings WHERE recipe_id = OLD.recipe_id)
    WHERE id = OLD.recipe_id;
END$$

CREATE TRIGGER update_recipe_like_count AFTER INSERT ON recipe_likes
FOR EACH ROW
BEGIN
    UPDATE recipes 
    SET like_count = (SELECT COUNT(*) FROM recipe_likes WHERE recipe_id = NEW.recipe_id)
    WHERE id = NEW.recipe_id;
END$$

CREATE TRIGGER update_recipe_like_count_after_delete AFTER DELETE ON recipe_likes
FOR EACH ROW
BEGIN
    UPDATE recipes 
    SET like_count = (SELECT COUNT(*) FROM recipe_likes WHERE recipe_id = OLD.recipe_id)
    WHERE id = OLD.recipe_id;
END$$

CREATE TRIGGER update_category_count AFTER INSERT ON recipes
FOR EACH ROW
BEGIN
    UPDATE categories 
    SET recipe_count = (SELECT COUNT(*) FROM recipes WHERE category_id = NEW.category_id AND is_published = 1)
    WHERE id = NEW.category_id;
END$$

CREATE TRIGGER update_category_count_after_delete AFTER DELETE ON recipes
FOR EACH ROW
BEGIN
    UPDATE categories 
    SET recipe_count = (SELECT COUNT(*) FROM recipes WHERE category_id = OLD.category_id AND is_published = 1)
    WHERE id = OLD.category_id;
END$$

CREATE TRIGGER update_collection_count AFTER INSERT ON collection_recipes
FOR EACH ROW
BEGIN
    UPDATE collections 
    SET recipe_count = (SELECT COUNT(*) FROM collection_recipes WHERE collection_id = NEW.collection_id)
    WHERE id = NEW.collection_id;
END$$

CREATE TRIGGER update_collection_count_after_delete AFTER DELETE ON collection_recipes
FOR EACH ROW
BEGIN
    UPDATE collections 
    SET recipe_count = (SELECT COUNT(*) FROM collection_recipes WHERE collection_id = OLD.collection_id)
    WHERE id = OLD.collection_id;
END$$

DELIMITER ;