CREATE TABLE `analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`date` timestamp NOT NULL,
	`totalEarnings` decimal(20,8) DEFAULT '0',
	`giftCount` int DEFAULT 0,
	`giftAmount` decimal(20,8) DEFAULT '0',
	`campaignPayouts` decimal(20,8) DEFAULT '0',
	`transactionCount` int DEFAULT 0,
	`uniqueGifters` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `apiKeys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`key` varchar(255) NOT NULL,
	`name` varchar(255),
	`lastUsed` timestamp,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `apiKeys_id` PRIMARY KEY(`id`),
	CONSTRAINT `apiKeys_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `campaignPayouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`creatorId` int NOT NULL,
	`amount` decimal(20,8) NOT NULL,
	`status` enum('PENDING','APPROVED','PAID','REJECTED') DEFAULT 'PENDING',
	`transactionHash` varchar(255),
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `campaignPayouts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`budget` decimal(20,8) NOT NULL,
	`spent` decimal(20,8) DEFAULT '0',
	`status` enum('DRAFT','ACTIVE','PAUSED','COMPLETED') DEFAULT 'DRAFT',
	`startDate` timestamp,
	`endDate` timestamp,
	`bannerImageUrl` text,
	`targetAudience` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `campaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creators` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(64) NOT NULL,
	`displayName` varchar(255),
	`bio` text,
	`profileImageUrl` text,
	`bannerImageUrl` text,
	`walletAddress` varchar(255),
	`solanaAddress` varchar(255),
	`bscAddress` varchar(255),
	`email` varchar(320),
	`emailVerified` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `creators_id` PRIMARY KEY(`id`),
	CONSTRAINT `creators_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `gifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`toCreatorId` int NOT NULL,
	`fromUsername` varchar(255),
	`amount` decimal(20,8) NOT NULL,
	`currency` varchar(10) DEFAULT 'USDT',
	`chainType` enum('BNB','SOLANA') NOT NULL,
	`message` text,
	`transactionHash` varchar(255),
	`status` enum('PENDING','CONFIRMED','FAILED') DEFAULT 'PENDING',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`confirmedAt` timestamp,
	CONSTRAINT `gifts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`type` enum('PROFILE_IMAGE','BANNER_IMAGE','CAMPAIGN_ASSET') NOT NULL,
	`url` text NOT NULL,
	`cloudinaryUrl` text,
	`s3Key` varchar(255),
	`fileName` varchar(255),
	`mimeType` varchar(100),
	`size` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`type` enum('TIP_RECEIVED','GIFT_RECEIVED','AD_PAYMENT','CAMPAIGN_PAYOUT','WITHDRAWAL_CONFIRMED','SYSTEM') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text,
	`data` json,
	`read` boolean DEFAULT false,
	`emailSent` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paymentLinks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255),
	`description` text,
	`amount` decimal(20,8),
	`currency` varchar(10) DEFAULT 'USDT',
	`qrCode` text,
	`isActive` boolean DEFAULT true,
	`customizations` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentLinks_id` PRIMARY KEY(`id`),
	CONSTRAINT `paymentLinks_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `scheduledPayouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`amount` decimal(20,8) NOT NULL,
	`recipientAddress` varchar(255) NOT NULL,
	`chainType` enum('BNB','SOLANA') NOT NULL,
	`scheduledFor` timestamp NOT NULL,
	`status` enum('PENDING','PROCESSING','COMPLETED','FAILED') DEFAULT 'PENDING',
	`transactionHash` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `scheduledPayouts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`transactionHash` varchar(255),
	`chainType` enum('BNB','SOLANA','ETHEREUM') NOT NULL,
	`type` enum('DEPOSIT','WITHDRAWAL','TRANSFER','GIFT','AD_PAYOUT','CAMPAIGN_PAYOUT') NOT NULL,
	`amount` decimal(20,8) NOT NULL,
	`currency` varchar(10) DEFAULT 'USDT',
	`fromAddress` varchar(255),
	`toAddress` varchar(255),
	`status` enum('PENDING','CONFIRMED','FAILED') DEFAULT 'PENDING',
	`description` text,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`confirmedAt` timestamp,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_transactionHash_unique` UNIQUE(`transactionHash`)
);
--> statement-breakpoint
CREATE TABLE `wallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`chainType` enum('BNB','SOLANA','ETHEREUM') NOT NULL,
	`address` varchar(255) NOT NULL,
	`usdtBalance` decimal(20,8) DEFAULT '0',
	`bnbBalance` decimal(20,8) DEFAULT '0',
	`solBalance` decimal(20,8) DEFAULT '0',
	`lastUpdated` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `wallets_id` PRIMARY KEY(`id`),
	CONSTRAINT `wallets_address_unique` UNIQUE(`address`)
);
--> statement-breakpoint
CREATE TABLE `webhookLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhookId` int NOT NULL,
	`event` varchar(255) NOT NULL,
	`payload` json,
	`statusCode` int,
	`response` text,
	`retries` int DEFAULT 0,
	`nextRetry` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhookLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`url` text NOT NULL,
	`events` json NOT NULL,
	`secret` varchar(255) NOT NULL,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `users`;