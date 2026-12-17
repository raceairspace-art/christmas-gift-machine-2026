CREATE TABLE `cards` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`score` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`name` text PRIMARY KEY NOT NULL,
	`value` integer NOT NULL
);
