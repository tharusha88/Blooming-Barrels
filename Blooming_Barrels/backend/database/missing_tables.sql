-- Tables the backend uses that are not in the main "blooming_barrels" dump.
-- Safe to run more than once. Import the main dump first: these tables point at `users`.
-- Usage: mysql -u root blooming_barrels < database/missing_tables.sql

-- Garden designs shown on the Design page
CREATE TABLE IF NOT EXISTS `design_templates` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `style` VARCHAR(100) DEFAULT NULL,
  `sunlight` VARCHAR(100) DEFAULT NULL,
  `size_label` VARCHAR(100) DEFAULT NULL,
  `budget_label` VARCHAR(100) DEFAULT NULL,
  `cover_image` VARCHAR(500) DEFAULT NULL,
  `diy_pdf` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Garden photos sent from the Design page (user_id is empty for visitors)
CREATE TABLE IF NOT EXISTS `image_uploads` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT DEFAULT NULL,
  `image_path` VARCHAR(500) NOT NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_image_uploads_user` (`user_id`),
  CONSTRAINT `image_uploads_fk_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Templates suggested for an uploaded photo
CREATE TABLE IF NOT EXISTS `design_suggestions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `upload_id` INT NOT NULL,
  `template_id` INT NOT NULL,
  `image_url` VARCHAR(500) DEFAULT NULL,
  `score` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_design_suggestions_upload` (`upload_id`),
  KEY `idx_design_suggestions_template` (`template_id`),
  CONSTRAINT `design_suggestions_fk_upload` FOREIGN KEY (`upload_id`) REFERENCES `image_uploads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `design_suggestions_fk_template` FOREIGN KEY (`template_id`) REFERENCES `design_templates` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Bookings made by customers (POST /api/booking)
CREATE TABLE IF NOT EXISTS `service_requests` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `requested_by_user_id` INT NOT NULL,
  `template_id` INT DEFAULT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `location` VARCHAR(255) DEFAULT NULL,
  `preferred_date` DATE DEFAULT NULL,
  `attachments` TEXT COMMENT 'JSON list of file paths',
  `priority` VARCHAR(20) NOT NULL DEFAULT 'normal',
  `status` VARCHAR(30) NOT NULL DEFAULT 'queued',
  `assigned_to` INT DEFAULT NULL,
  `schedule` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_service_requests_user` (`requested_by_user_id`),
  KEY `idx_service_requests_template` (`template_id`),
  KEY `idx_service_requests_assigned` (`assigned_to`),
  KEY `idx_service_requests_status` (`status`),
  CONSTRAINT `service_requests_fk_user` FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `service_requests_fk_template` FOREIGN KEY (`template_id`) REFERENCES `design_templates` (`id`) ON DELETE SET NULL,
  CONSTRAINT `service_requests_fk_assigned` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Work given to a team member for a service request
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `service_request_id` INT NOT NULL,
  `assigned_to_user_id` INT NOT NULL,
  `assigned_by_user_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `notes` TEXT,
  `status` VARCHAR(30) NOT NULL DEFAULT 'assigned',
  `priority` VARCHAR(20) NOT NULL DEFAULT 'normal',
  `percent` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `report` TEXT,
  `payment_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_request` (`service_request_id`),
  KEY `idx_tasks_assigned_to` (`assigned_to_user_id`, `status`),
  KEY `idx_tasks_assigned_by` (`assigned_by_user_id`),
  CONSTRAINT `tasks_fk_request` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_fk_assigned_to` FOREIGN KEY (`assigned_to_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `tasks_fk_assigned_by` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- History of who was given which service request
CREATE TABLE IF NOT EXISTS `task_assignments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `service_request_id` INT NOT NULL,
  `team_member_id` INT NOT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'assigned',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_task_assignments_request` (`service_request_id`),
  KEY `idx_task_assignments_member` (`team_member_id`),
  CONSTRAINT `task_assignments_fk_request` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_assignments_fk_member` FOREIGN KEY (`team_member_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Whether a team member is free. A member with no row here counts as free.
CREATE TABLE IF NOT EXISTS `team_member_availability` (
  `user_id` INT NOT NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `current_task_id` INT DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  KEY `idx_team_member_availability_task` (`current_task_id`),
  CONSTRAINT `team_member_availability_fk_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `team_member_availability_fk_task` FOREIGN KEY (`current_task_id`) REFERENCES `tasks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Where each order goes. Orders placed before this table existed have no row here.
CREATE TABLE IF NOT EXISTS `order_delivery` (
  `order_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `address` VARCHAR(500) NOT NULL,
  PRIMARY KEY (`order_id`),
  CONSTRAINT `order_delivery_fk_order` FOREIGN KEY (`order_id`) REFERENCES `order_history` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
