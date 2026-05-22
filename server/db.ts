import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  creators, 
  wallets, 
  transactions, 
  paymentLinks, 
  campaigns, 
  gifts, 
  notifications, 
  webhooks,
  apiKeys,
  media,
  analytics,
  scheduledPayouts,
  campaignPayouts,
  webhookLogs
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// Creator queries
export async function getCreatorByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(creators).where(eq(creators.username, username)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCreatorById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(creators).where(eq(creators.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCreator(data: typeof creators.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(creators).values(data);
  return result;
}

export async function updateCreator(id: number, data: Partial<typeof creators.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(creators).set(data).where(eq(creators.id, id));
}

// Wallet queries
export async function getWalletsByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(wallets).where(eq(wallets.creatorId, creatorId));
}

export async function getWalletByAddress(address: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(wallets).where(eq(wallets.address, address)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createWallet(data: typeof wallets.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(wallets).values(data);
}

export async function updateWalletBalance(walletId: number, data: Partial<typeof wallets.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(wallets).set(data).where(eq(wallets.id, walletId));
}

// Transaction queries
export async function getTransactionsByCreatorId(creatorId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(transactions)
    .where(eq(transactions.creatorId, creatorId))
    .orderBy(desc(transactions.createdAt))
    .limit(limit);
}

export async function createTransaction(data: typeof transactions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(transactions).values(data);
}

export async function updateTransactionStatus(transactionId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(transactions).set({ status: status as any }).where(eq(transactions.id, transactionId));
}

// Payment Links queries
export async function getPaymentLinkBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(paymentLinks).where(eq(paymentLinks.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPaymentLinksByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentLinks).where(eq(paymentLinks.creatorId, creatorId));
}

export async function createPaymentLink(data: typeof paymentLinks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(paymentLinks).values(data);
}

// Campaign queries
export async function getCampaignsByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaigns).where(eq(campaigns.creatorId, creatorId));
}

export async function getCampaignById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCampaign(data: typeof campaigns.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(campaigns).values(data);
}

export async function updateCampaign(id: number, data: Partial<typeof campaigns.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(campaigns).set(data).where(eq(campaigns.id, id));
}

// Gift queries
export async function getGiftsByCreatorId(creatorId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(gifts)
    .where(eq(gifts.toCreatorId, creatorId))
    .orderBy(desc(gifts.createdAt))
    .limit(limit);
}

export async function createGift(data: typeof gifts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(gifts).values(data);
}

// Notification queries
export async function getNotificationsByCreatorId(creatorId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications)
    .where(eq(notifications.creatorId, creatorId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function createNotification(data: typeof notifications.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications).set({ read: true }).where(eq(notifications.id, notificationId));
}

// Webhook queries
export async function getWebhooksByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(webhooks).where(eq(webhooks.creatorId, creatorId));
}

export async function createWebhook(data: typeof webhooks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(webhooks).values(data);
}

export async function createWebhookLog(data: typeof webhookLogs.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(webhookLogs).values(data);
}

// API Key queries
export async function getApiKeysByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(apiKeys).where(eq(apiKeys.creatorId, creatorId));
}

export async function createApiKey(data: typeof apiKeys.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(apiKeys).values(data);
}

// Media queries
export async function getMediaByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(media).where(eq(media.creatorId, creatorId));
}

export async function createMedia(data: typeof media.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(media).values(data);
}

// Analytics queries
export async function getAnalyticsByCreatorIdAndDate(creatorId: number, date: Date) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(analytics)
    .where(and(eq(analytics.creatorId, creatorId), eq(analytics.date, date)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAnalytics(data: typeof analytics.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(analytics).values(data);
}

export async function updateAnalytics(id: number, data: Partial<typeof analytics.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(analytics).set(data).where(eq(analytics.id, id));
}

// Scheduled Payouts queries
export async function getScheduledPayoutsByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scheduledPayouts).where(eq(scheduledPayouts.creatorId, creatorId));
}

export async function getPendingScheduledPayouts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scheduledPayouts)
    .where(eq(scheduledPayouts.status, "PENDING"))
    .orderBy(scheduledPayouts.scheduledFor);
}

export async function createScheduledPayout(data: typeof scheduledPayouts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(scheduledPayouts).values(data);
}

export async function updateScheduledPayoutStatus(id: number, status: string, transactionHash?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { status: status as any, processedAt: new Date() };
  if (transactionHash) updateData.transactionHash = transactionHash;
  return db.update(scheduledPayouts).set(updateData).where(eq(scheduledPayouts.id, id));
}

// Campaign Payouts queries
export async function getCampaignPayoutsByCreatorId(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaignPayouts).where(eq(campaignPayouts.creatorId, creatorId));
}

export async function createCampaignPayout(data: typeof campaignPayouts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(campaignPayouts).values(data);
}

export async function updateCampaignPayoutStatus(id: number, status: string, transactionHash?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { status: status as any };
  if (transactionHash) updateData.transactionHash = transactionHash;
  if (status === "PAID") updateData.paidAt = new Date();
  return db.update(campaignPayouts).set(updateData).where(eq(campaignPayouts.id, id));
}
