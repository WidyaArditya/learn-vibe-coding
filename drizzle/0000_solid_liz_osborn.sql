CREATE TABLE `admins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(191) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admins_id` PRIMARY KEY(`id`),
	CONSTRAINT `admins_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`title` varchar(100) NOT NULL,
	`date` date NOT NULL,
	`start_time` varchar(5) NOT NULL,
	`end_time` varchar(5) NOT NULL DEFAULT '',
	`timezone` enum('WIB','WITA','WIT') NOT NULL DEFAULT 'WIB',
	`venue` varchar(200) NOT NULL,
	`address` text,
	`maps_url` varchar(500) NOT NULL DEFAULT '',
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`url` varchar(500) NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `gallery_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gift_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`type` enum('bank','ewallet') NOT NULL DEFAULT 'bank',
	`provider` varchar(50) NOT NULL,
	`account_number` varchar(50) NOT NULL,
	`account_name` varchar(150) NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `gift_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`theme` varchar(50) NOT NULL DEFAULT 'elegant-gold',
	`status` enum('draft','active') NOT NULL DEFAULT 'draft',
	`groom_name` varchar(150) NOT NULL,
	`groom_nickname` varchar(60) NOT NULL,
	`groom_parents` varchar(255) NOT NULL DEFAULT '',
	`groom_instagram` varchar(60) NOT NULL DEFAULT '',
	`groom_photo` varchar(500) NOT NULL DEFAULT '',
	`bride_name` varchar(150) NOT NULL,
	`bride_nickname` varchar(60) NOT NULL,
	`bride_parents` varchar(255) NOT NULL DEFAULT '',
	`bride_instagram` varchar(60) NOT NULL DEFAULT '',
	`bride_photo` varchar(500) NOT NULL DEFAULT '',
	`cover_photo` varchar(500) NOT NULL DEFAULT '',
	`quote` text,
	`quote_source` varchar(150) NOT NULL DEFAULT '',
	`music_url` varchar(500) NOT NULL DEFAULT '',
	`gift_address` text,
	`edit_token` varchar(64) NOT NULL,
	`order_ref` varchar(100) NOT NULL DEFAULT '',
	`expires_at` datetime,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `invitations_slug_unique` UNIQUE(`slug`),
	CONSTRAINT `invitations_edit_token_unique` UNIQUE(`edit_token`)
);
--> statement-breakpoint
CREATE TABLE `love_stories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`year` varchar(30) NOT NULL,
	`title` varchar(150) NOT NULL,
	`description` text,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `love_stories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rsvps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`guest_name` varchar(100) NOT NULL,
	`attendance` enum('hadir','tidak_hadir','ragu') NOT NULL,
	`guest_count` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rsvps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `wishes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invitation_id` int NOT NULL,
	`guest_name` varchar(100) NOT NULL,
	`message` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `wishes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gallery_photos` ADD CONSTRAINT `gallery_photos_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gift_accounts` ADD CONSTRAINT `gift_accounts_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `love_stories` ADD CONSTRAINT `love_stories_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rsvps` ADD CONSTRAINT `rsvps_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `wishes` ADD CONSTRAINT `wishes_invitation_id_invitations_id_fk` FOREIGN KEY (`invitation_id`) REFERENCES `invitations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `events_inv_idx` ON `events` (`invitation_id`);--> statement-breakpoint
CREATE INDEX `gallery_inv_idx` ON `gallery_photos` (`invitation_id`);--> statement-breakpoint
CREATE INDEX `gifts_inv_idx` ON `gift_accounts` (`invitation_id`);--> statement-breakpoint
CREATE INDEX `stories_inv_idx` ON `love_stories` (`invitation_id`);--> statement-breakpoint
CREATE INDEX `rsvps_inv_idx` ON `rsvps` (`invitation_id`);--> statement-breakpoint
CREATE INDEX `wishes_inv_idx` ON `wishes` (`invitation_id`);