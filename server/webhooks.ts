import { Request, Response } from "express";
import { getDb } from "./db";
import { eq, and } from "drizzle-orm";
import * as schema from "../drizzle/schema";

export interface WebhookPayload {
  event: "PAYMENT_RECEIVED" | "GIFT_RECEIVED" | "CAMPAIGN_FUNDED" | "PAYOUT_PROCESSED";
  creatorId: number;
  amount: string;
  currency: string;
  fromUsername?: string;
  message?: string;
  timestamp: number;
}

/**
 * Map webhook event to notification type
 */
function mapEventToNotificationType(event: string): "TIP_RECEIVED" | "GIFT_RECEIVED" | "AD_PAYMENT" | "CAMPAIGN_PAYOUT" | "WITHDRAWAL_CONFIRMED" | "SYSTEM" {
  switch (event) {
    case "PAYMENT_RECEIVED":
      return "AD_PAYMENT";
    case "GIFT_RECEIVED":
      return "GIFT_RECEIVED";
    case "CAMPAIGN_FUNDED":
      return "AD_PAYMENT";
    case "PAYOUT_PROCESSED":
      return "CAMPAIGN_PAYOUT";
    default:
      return "SYSTEM";
  }
}

/**
 * Process webhook event and trigger notifications
 */
export async function handleWebhookEvent(payload: WebhookPayload): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Webhook] Database unavailable");
    return;
  }

  try {
    // Get creator webhooks
    const webhooks = await db.select().from(schema.webhooks)
      .where(and(
        eq(schema.webhooks.creatorId, payload.creatorId),
        eq(schema.webhooks.isActive, true)
      ));

    // Trigger webhooks
    for (const webhook of webhooks) {
      const events = Array.isArray(webhook.events) ? webhook.events : JSON.parse((webhook.events as string) || "[]");
      if (events.includes(payload.event)) {
        await triggerWebhook(webhook.url, payload);
      }
    }

    // Create notification
    const notificationTitle = getNotificationTitle(payload.event);
    const notificationMessage = getNotificationMessage(payload);
    const notificationType = mapEventToNotificationType(payload.event);

    await db.insert(schema.notifications).values({
      creatorId: payload.creatorId,
      title: notificationTitle,
      message: notificationMessage,
      type: notificationType,
      read: false,
      createdAt: new Date(),
    });

    console.log(`[Webhook] Event processed: ${payload.event} for creator ${payload.creatorId}`);
  } catch (error) {
    console.error("[Webhook] Error processing event:", error);
  }
}

/**
 * Trigger webhook callback
 */
async function triggerWebhook(url: string, payload: WebhookPayload): Promise<void> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CreatorPay-Signature": generateSignature(payload),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`[Webhook] Failed to trigger ${url}: ${response.status}`);
    }
  } catch (error) {
    console.error(`[Webhook] Error triggering ${url}:`, error);
  }
}

/**
 * Generate HMAC signature for webhook
 */
function generateSignature(payload: WebhookPayload): string {
  const crypto = require("crypto");
  const secret = process.env.WEBHOOK_SECRET || "creatorpay-webhook-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");
}

/**
 * Get notification title based on event type
 */
function getNotificationTitle(event: string): string {
  switch (event) {
    case "PAYMENT_RECEIVED":
      return "Payment Received! 💰";
    case "GIFT_RECEIVED":
      return "New Gift! 🎁";
    case "CAMPAIGN_FUNDED":
      return "Campaign Funded! 🚀";
    case "PAYOUT_PROCESSED":
      return "Payout Processed! ✅";
    default:
      return "New Notification";
  }
}

/**
 * Get notification message based on payload
 */
function getNotificationMessage(payload: WebhookPayload): string {
  switch (payload.event) {
    case "PAYMENT_RECEIVED":
      return `You received ${payload.amount} ${payload.currency}`;
    case "GIFT_RECEIVED":
      return `${payload.fromUsername} sent you a gift of ${payload.amount} ${payload.currency}`;
    case "CAMPAIGN_FUNDED":
      return `Your campaign received ${payload.amount} ${payload.currency}`;
    case "PAYOUT_PROCESSED":
      return `Payout of ${payload.amount} ${payload.currency} has been processed`;
    default:
      return `Event: ${payload.event}`;
  }
}

/**
 * Express middleware to handle webhook endpoints
 */
export function setupWebhookRoutes(app: any): void {
  app.post("/api/webhooks/payment", async (req: Request, res: Response) => {
    try {
      const payload: WebhookPayload = req.body;
      await handleWebhookEvent(payload);
      res.json({ success: true });
    } catch (error) {
      console.error("[Webhook] Error:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  app.post("/api/webhooks/gift", async (req: Request, res: Response) => {
    try {
      const payload: WebhookPayload = req.body;
      await handleWebhookEvent(payload);
      res.json({ success: true });
    } catch (error) {
      console.error("[Webhook] Error:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  app.post("/api/webhooks/campaign", async (req: Request, res: Response) => {
    try {
      const payload: WebhookPayload = req.body;
      await handleWebhookEvent(payload);
      res.json({ success: true });
    } catch (error) {
      console.error("[Webhook] Error:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });
}
