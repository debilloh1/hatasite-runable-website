CREATE TABLE `apartments` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`price` integer NOT NULL,
	`area` integer NOT NULL,
	`rooms` integer NOT NULL,
	`floor` integer,
	`total_floors` integer,
	`address` text NOT NULL,
	`images` text NOT NULL,
	`status` text DEFAULT 'available' NOT NULL,
	`listing_type` text DEFAULT 'rent' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
