CREATE TABLE `attempt_sections` (
	`id` varchar(24) NOT NULL,
	`attempt_id` varchar(24) NOT NULL,
	`position` int NOT NULL,
	`module` enum('listening','reading','writing') NOT NULL,
	`test_id` varchar(24) NOT NULL,
	`test_title` varchar(200) NOT NULL,
	`content` json NOT NULL,
	`duration_minutes` int NOT NULL,
	`status` enum('not_started','in_progress','submitted') NOT NULL DEFAULT 'not_started',
	`answers` json NOT NULL,
	`started_at` timestamp,
	`submitted_at` timestamp,
	`correct` int,
	`total` int,
	`band` double,
	`feedback` json,
	`marked_by` varchar(24),
	`marked_at` timestamp,
	CONSTRAINT `attempt_sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `attempts` (
	`id` varchar(24) NOT NULL,
	`user_id` varchar(24) NOT NULL,
	`mock_id` varchar(24),
	`title` varchar(200) NOT NULL,
	`mode` enum('full','custom','single') NOT NULL,
	`practice` boolean NOT NULL DEFAULT false,
	`status` enum('in_progress','completed') NOT NULL DEFAULT 'in_progress',
	`overall_band` double,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`completed_at` timestamp,
	CONSTRAINT `attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mocks` (
	`id` varchar(24) NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`variant` enum('academic','general') NOT NULL DEFAULT 'academic',
	`listening_test_id` varchar(24),
	`reading_test_id` varchar(24),
	`writing_test_id` varchar(24),
	`status` enum('draft','published') NOT NULL DEFAULT 'draft',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tests` (
	`id` varchar(24) NOT NULL,
	`title` varchar(200) NOT NULL,
	`module` enum('listening','reading','writing') NOT NULL,
	`variant` enum('academic','general') NOT NULL DEFAULT 'academic',
	`description` text NOT NULL,
	`duration_minutes` int NOT NULL,
	`content` json NOT NULL,
	`status` enum('draft','published') NOT NULL DEFAULT 'draft',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(24) NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(190) NOT NULL,
	`phone` varchar(40),
	`password_hash` varchar(100) NOT NULL,
	`role` enum('admin','student') NOT NULL DEFAULT 'student',
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `sections_attempt_idx` ON `attempt_sections` (`attempt_id`);--> statement-breakpoint
CREATE INDEX `attempts_user_idx` ON `attempts` (`user_id`);--> statement-breakpoint
CREATE INDEX `tests_module_idx` ON `tests` (`module`);