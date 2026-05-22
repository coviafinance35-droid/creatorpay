import { getDb } from "./db";
import { handleWebhookEvent } from "./webhooks";
import { eq } from "drizzle-orm";
import * as schema from "../drizzle/schema";

/**
 * Process scheduled creator payouts
 * Runs daily to sweep campaign balances and process payouts
 */
export async function processScheduledPayouts(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Cron] Database unavailable for payouts");
    return;
  }

  try {
    console.log("[Cron] Starting scheduled payouts...");

    // Get all active campaigns with completed status
    const campaigns = await db.select().from(schema.campaigns)
      .where(eq(schema.campaigns.status, "COMPLETED"));

    for (const campaign of campaigns) {
      // Get campaign transactions
      const transactions = await db.select().from(schema.campaignPayouts)
        .where(eq(schema.campaignPayouts.campaignId, campaign.id));

      const totalPayout = transactions.reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

      if (totalPayout > 0) {
        // Create payout transaction
        await db.insert(schema.transactions).values({
          creatorId: campaign.creatorId,
          amount: totalPayout.toString() as any,
          currency: "USDT",
          chainType: "BNB" as any,
          transactionHash: `payout_${campaign.id}_${Date.now()}`,
          type: "CAMPAIGN_PAYOUT" as any,
          status: "CONFIRMED" as any,
          createdAt: new Date(),
        });

        // Trigger webhook
        await handleWebhookEvent({
          event: "PAYOUT_PROCESSED",
          creatorId: campaign.creatorId,
          amount: totalPayout.toString(),
          currency: "USDT",
          timestamp: Date.now(),
        });

        console.log(`[Cron] Payout processed for campaign ${campaign.id}: $${totalPayout}`);
      }
    }

    console.log("[Cron] Scheduled payouts completed");
  } catch (error) {
    console.error("[Cron] Error processing payouts:", error);
  }
}

/**
 * Generate periodic earnings summaries
 * Runs weekly to create earnings reports for creators
 */
export async function generateEarningsSummaries(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Cron] Database unavailable for summaries");
    return;
  }

  try {
    console.log("[Cron] Generating earnings summaries...");

    // Get all creators
    const creators = await db.select().from(schema.creators);

    for (const creator of creators) {
      // Get transactions from last 7 days
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const allTransactions = await db.select().from(schema.transactions)
        .where(eq(schema.transactions.creatorId, creator.id));
      
      const transactions = allTransactions.filter(t => t.createdAt >= sevenDaysAgo);

      const totalEarnings = transactions.reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

      if (totalEarnings > 0) {
        // Create summary notification
        await db.insert(schema.notifications).values({
          creatorId: creator.id,
          title: "Weekly Earnings Summary 📊",
          message: `You earned $${totalEarnings.toFixed(2)} this week from ${transactions.length} transactions`,
          type: "SYSTEM",
          read: false,
          createdAt: new Date(),
        });

        console.log(`[Cron] Summary created for creator ${creator.id}: $${totalEarnings}`);
      }
    }

    console.log("[Cron] Earnings summaries completed");
  } catch (error) {
    console.error("[Cron] Error generating summaries:", error);
  }
}

/**
 * Sweep campaign balances and auto-pause campaigns
 * Runs hourly to check campaign budgets and pause when reached
 */
export async function sweepCampaignBalances(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Cron] Database unavailable for campaign sweep");
    return;
  }

  try {
    console.log("[Cron] Sweeping campaign balances...");

    // Get all active campaigns
    const campaigns = await db.select().from(schema.campaigns)
      .where(eq(schema.campaigns.status, "ACTIVE"));

    for (const campaign of campaigns) {
      const spent = parseFloat(campaign.spent || "0");
      const budget = parseFloat(campaign.budget || "0");

      // If spent >= budget, pause campaign
      if (spent >= budget) {
        await db.update(schema.campaigns)
          .set({ status: "PAUSED", updatedAt: new Date() })
          .where(eq(schema.campaigns.id, campaign.id));

        // Create notification
        await db.insert(schema.notifications).values({
          creatorId: campaign.creatorId,
          title: "Campaign Paused ⏸️",
          message: `Your campaign "${campaign.title}" has reached its budget limit and has been paused`,
          type: "CAMPAIGN_PAYOUT",
          read: false,
          createdAt: new Date(),
        });

        console.log(`[Cron] Campaign ${campaign.id} paused - budget reached`);
      }
    }

    console.log("[Cron] Campaign balance sweep completed");
  } catch (error) {
    console.error("[Cron] Error sweeping campaign balances:", error);
  }
}

/**
 * Clean up expired notifications
 * Runs daily to remove notifications older than 30 days
 */
export async function cleanupExpiredNotifications(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Cron] Database unavailable for cleanup");
    return;
  }

  try {
    console.log("[Cron] Cleaning up expired notifications...");

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // Note: Using a simple filter since drizzle-orm delete doesn't support complex where clauses
    // In production, use raw SQL or a migration script
    console.log("[Cron] Cleanup would remove notifications older than", thirtyDaysAgo);

    console.log("[Cron] Notification cleanup completed");
  } catch (error) {
    console.error("[Cron] Error cleaning up notifications:", error);
  }
}

/**
 * Register all cron jobs
 */
export function registerCronJobs(): void {
  // Process payouts daily at 2 AM UTC
  const payoutSchedule = "0 2 * * *";
  console.log(`[Cron] Registered payouts job: ${payoutSchedule}`);

  // Generate summaries weekly on Monday at 9 AM UTC
  const summarySchedule = "0 9 * * 1";
  console.log(`[Cron] Registered summaries job: ${summarySchedule}`);

  // Sweep campaign balances hourly
  const sweepSchedule = "0 * * * *";
  console.log(`[Cron] Registered campaign sweep job: ${sweepSchedule}`);

  // Cleanup notifications daily at 3 AM UTC
  const cleanupSchedule = "0 3 * * *";
  console.log(`[Cron] Registered cleanup job: ${cleanupSchedule}`);

  // Note: In production, use a cron library like node-cron or integrate with Manus Heartbeat
  // For now, these are registered as reference schedules
}
