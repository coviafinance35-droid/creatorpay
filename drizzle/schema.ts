import {
  int,
  varchar,
  text,
  decimal,
  timestamp,
  mysqlEnum,
  mysqlTable,
  json,
  boolean,
  bigint,
} from "drizzle-orm/mysql-core";

/**
 * CreatorPay Database Schema
 * Fully public Web3 creator monetization platform
 * No authentication - all data is public
 */

// Creator profiles
export const creators = mysqlTable("creators", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  displayName: varchar("displayName", { length: 255 }),
  bio: text("bio"),
  profileImageUrl: text("profileImageUrl"),
  bannerImageUrl: text("bannerImageUrl"),
  walletAddress: varchar("walletAddress", { length: 255 }),
  solanaAddress: varchar("solanaAddress", { length: 255 }),
  bscAddress: varchar("bscAddress", { length: 255 }),
  email: varchar("email", { length: 320 }),
  emailVerified: boolean("emailVerified").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Creator = typeof creators.$inferSelect;
export type InsertCreator = typeof creators.$inferInsert;

// Creator wallets and balances
export const wallets = mysqlTable("wallets", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  chainType: mysqlEnum("chainType", ["BNB", "SOLANA", "ETHEREUM"]).notNull(),
  address: varchar("address", { length: 255 }).notNull().unique(),
  usdtBalance: decimal("usdtBalance", { precision: 20, scale: 8 }).default("0"),
  bnbBalance: decimal("bnbBalance", { precision: 20, scale: 8 }).default("0"),
  solBalance: decimal("solBalance", { precision: 20, scale: 8 }).default("0"),
  lastUpdated: timestamp("lastUpdated").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = typeof wallets.$inferInsert;

// Transaction history
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  transactionHash: varchar("transactionHash", { length: 255 }).unique(),
  chainType: mysqlEnum("chainType", ["BNB", "SOLANA", "ETHEREUM"]).notNull(),
  type: mysqlEnum("type", ["DEPOSIT", "WITHDRAWAL", "TRANSFER", "GIFT", "AD_PAYOUT", "CAMPAIGN_PAYOUT"]).notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USDT"),
  fromAddress: varchar("fromAddress", { length: 255 }),
  toAddress: varchar("toAddress", { length: 255 }),
  status: mysqlEnum("status", ["PENDING", "CONFIRMED", "FAILED"]).default("PENDING"),
  description: text("description"),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  confirmedAt: timestamp("confirmedAt"),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

// Payment links
export const paymentLinks = mysqlTable("paymentLinks", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  amount: decimal("amount", { precision: 20, scale: 8 }),
  currency: varchar("currency", { length: 10 }).default("USDT"),
  qrCode: text("qrCode"),
  isActive: boolean("isActive").default(true),
  customizations: json("customizations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PaymentLink = typeof paymentLinks.$inferSelect;
export type InsertPaymentLink = typeof paymentLinks.$inferInsert;

// Ad campaigns
export const campaigns = mysqlTable("campaigns", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  budget: decimal("budget", { precision: 20, scale: 8 }).notNull(),
  spent: decimal("spent", { precision: 20, scale: 8 }).default("0"),
  status: mysqlEnum("status", ["DRAFT", "ACTIVE", "PAUSED", "COMPLETED"]).default("DRAFT"),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  bannerImageUrl: text("bannerImageUrl"),
  targetAudience: text("targetAudience"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;

// Campaign payouts
export const campaignPayouts = mysqlTable("campaignPayouts", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  creatorId: int("creatorId").notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  status: mysqlEnum("status", ["PENDING", "APPROVED", "PAID", "REJECTED"]).default("PENDING"),
  transactionHash: varchar("transactionHash", { length: 255 }),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CampaignPayout = typeof campaignPayouts.$inferSelect;
export type InsertCampaignPayout = typeof campaignPayouts.$inferInsert;

// Gifts/tips
export const gifts = mysqlTable("gifts", {
  id: int("id").autoincrement().primaryKey(),
  toCreatorId: int("toCreatorId").notNull(),
  fromUsername: varchar("fromUsername", { length: 255 }),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USDT"),
  chainType: mysqlEnum("chainType", ["BNB", "SOLANA"]).notNull(),
  message: text("message"),
  transactionHash: varchar("transactionHash", { length: 255 }),
  status: mysqlEnum("status", ["PENDING", "CONFIRMED", "FAILED"]).default("PENDING"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  confirmedAt: timestamp("confirmedAt"),
});

export type Gift = typeof gifts.$inferSelect;
export type InsertGift = typeof gifts.$inferInsert;

// Notifications
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  type: mysqlEnum("type", ["TIP_RECEIVED", "GIFT_RECEIVED", "AD_PAYMENT", "CAMPAIGN_PAYOUT", "WITHDRAWAL_CONFIRMED", "SYSTEM"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  data: json("data"),
  read: boolean("read").default(false),
  emailSent: boolean("emailSent").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// Webhooks
export const webhooks = mysqlTable("webhooks", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  url: text("url").notNull(),
  events: json("events").notNull(), // Array of event types
  secret: varchar("secret", { length: 255 }).notNull(),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = typeof webhooks.$inferInsert;

// Webhook events log
export const webhookLogs = mysqlTable("webhookLogs", {
  id: int("id").autoincrement().primaryKey(),
  webhookId: int("webhookId").notNull(),
  event: varchar("event", { length: 255 }).notNull(),
  payload: json("payload"),
  statusCode: int("statusCode"),
  response: text("response"),
  retries: int("retries").default(0),
  nextRetry: timestamp("nextRetry"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = typeof webhookLogs.$inferInsert;

// API keys
export const apiKeys = mysqlTable("apiKeys", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  lastUsed: timestamp("lastUsed"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// Media uploads
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  type: mysqlEnum("type", ["PROFILE_IMAGE", "BANNER_IMAGE", "CAMPAIGN_ASSET"]).notNull(),
  url: text("url").notNull(),
  cloudinaryUrl: text("cloudinaryUrl"),
  s3Key: varchar("s3Key", { length: 255 }),
  fileName: varchar("fileName", { length: 255 }),
  mimeType: varchar("mimeType", { length: 100 }),
  size: int("size"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

// Analytics snapshots
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  date: timestamp("date").notNull(),
  totalEarnings: decimal("totalEarnings", { precision: 20, scale: 8 }).default("0"),
  giftCount: int("giftCount").default(0),
  giftAmount: decimal("giftAmount", { precision: 20, scale: 8 }).default("0"),
  campaignPayouts: decimal("campaignPayouts", { precision: 20, scale: 8 }).default("0"),
  transactionCount: int("transactionCount").default(0),
  uniqueGifters: int("uniqueGifters").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

// Scheduled payouts
export const scheduledPayouts = mysqlTable("scheduledPayouts", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  recipientAddress: varchar("recipientAddress", { length: 255 }).notNull(),
  chainType: mysqlEnum("chainType", ["BNB", "SOLANA"]).notNull(),
  scheduledFor: timestamp("scheduledFor").notNull(),
  status: mysqlEnum("status", ["PENDING", "PROCESSING", "COMPLETED", "FAILED"]).default("PENDING"),
  transactionHash: varchar("transactionHash", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
});

export type ScheduledPayout = typeof scheduledPayouts.$inferSelect;
export type InsertScheduledPayout = typeof scheduledPayouts.$inferInsert;

// BagsFM Integration - TikTok Creator Fee Claims
export const tiktokFeeClaims = mysqlTable("tiktokFeeClaims", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  claimId: varchar("claimId", { length: 255 }).notNull().unique(),
  tiktokHandle: varchar("tiktokHandle", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  status: mysqlEnum("status", ["PENDING", "APPROVED", "CLAIMED", "REJECTED"]).default("PENDING"),
  transactionHash: varchar("transactionHash", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  claimedAt: timestamp("claimedAt"),
});

export type TiktokFeeClaim = typeof tiktokFeeClaims.$inferSelect;
export type InsertTiktokFeeClaim = typeof tiktokFeeClaims.$inferInsert;

// BagsFM Integration - Bot Token Distribution
export const botTokenDistributions = mysqlTable("botTokenDistributions", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  distributionId: varchar("distributionId", { length: 255 }).notNull().unique(),
  tokensDistributed: decimal("tokensDistributed", { precision: 20, scale: 8 }).notNull(),
  recipientCount: int("recipientCount").notNull(),
  status: mysqlEnum("status", ["PENDING", "IN_PROGRESS", "COMPLETED", "FAILED"]).default("PENDING"),
  transactionHash: varchar("transactionHash", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BotTokenDistribution = typeof botTokenDistributions.$inferSelect;
export type InsertBotTokenDistribution = typeof botTokenDistributions.$inferInsert;
