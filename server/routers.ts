import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { createNOWPayment } from "./_core/nowpayments";
import { 
  getTop5TrendingTokens,
  createTikTokCreatorFeeClaim,
  getCreatorFeeClaimStatus,
  initiateBotTokenDistribution,
  getBotTokenDistributionStatus,
} from "./_core/bagsfm";
import { 
  getDb,
  getCreatorByUsername,
  getCreatorById,
  createCreator,
  getWalletsByCreatorId,
  getTransactionsByCreatorId,
  createTransaction,
  getCampaignsByCreatorId,
  createCampaign,
  getGiftsByCreatorId,
  createGift,
  getWebhooksByCreatorId,
  createWebhook,
  getApiKeysByCreatorId,
  createApiKey,
  getMediaByCreatorId,
  createMedia,
  getNotificationsByCreatorId,
  createNotification,
  getPaymentLinksByCreatorId,
} from "./db";
import { invokeLLM } from "./_core/llm";
import * as schema from "../drizzle/schema";

export const appRouter = router({
  system: systemRouter,

  // Wallets
  wallets: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getWalletsByCreatorId(input.creatorId);
      }),
  }),

  // Payment Links
  paymentLinks: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getPaymentLinksByCreatorId(input.creatorId);
      }),
  }),

  // Creators
  creators: router({
    getByUsername: publicProcedure
      .input(z.object({ username: z.string() }))
      .query(async ({ input }) => {
        return await getCreatorByUsername(input.username);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getCreatorById(input.id);
      }),

    create: publicProcedure
      .input(
        z.object({
          username: z.string().min(3),
          email: z.string().email(),
          walletAddress: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        await createCreator({
          username: input.username,
          email: input.email,
          walletAddress: input.walletAddress,
          bscAddress: input.walletAddress,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Transactions
  transactions: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number(), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return await getTransactionsByCreatorId(input.creatorId, input.limit);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          amount: z.string(),
          currency: z.string().optional(),
          chainType: z.enum(["BNB", "SOLANA", "ETHEREUM"]),
          transactionHash: z.string().optional(),
          type: z.enum(["DEPOSIT", "WITHDRAWAL", "TRANSFER", "GIFT", "AD_PAYOUT", "CAMPAIGN_PAYOUT"]),
          status: z.enum(["PENDING", "CONFIRMED", "FAILED"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createTransaction({
          creatorId: input.creatorId,
          amount: input.amount as any,
          currency: input.currency || "USDT",
          chainType: input.chainType,
          transactionHash: input.transactionHash,
          type: input.type,
          status: input.status || "PENDING",
          createdAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Campaigns
  campaigns: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getCampaignsByCreatorId(input.creatorId);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          title: z.string(),
          description: z.string().optional(),
          budget: z.string(),
          status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "COMPLETED"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createCampaign({
          creatorId: input.creatorId,
          title: input.title,
          description: input.description,
          budget: input.budget as any,
          spent: "0" as any,
          status: input.status || "DRAFT",
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Gifts
  gifts: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number(), limit: z.number().default(100) }))
      .query(async ({ input }) => {
        return await getGiftsByCreatorId(input.creatorId, input.limit);
      }),

    create: publicProcedure
      .input(
        z.object({
          toCreatorId: z.number(),
          fromUsername: z.string().optional(),
          amount: z.string(),
          currency: z.string().optional(),
          chainType: z.enum(["BNB", "SOLANA"]),
          message: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createGift({
          toCreatorId: input.toCreatorId,
          fromUsername: input.fromUsername,
          amount: input.amount as any,
          currency: input.currency || "USDT",
          chainType: input.chainType,
          message: input.message || null,
          createdAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Webhooks
  webhooks: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getWebhooksByCreatorId(input.creatorId);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          url: z.string().url(),
          events: z.array(z.string()),
        })
      )
      .mutation(async ({ input }) => {
        const secret = `secret_${Math.random().toString(36).substring(2, 15)}`;
        await createWebhook({
          creatorId: input.creatorId,
          url: input.url,
          events: input.events as any,
          secret: secret,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // API Keys
  apiKeys: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getApiKeysByCreatorId(input.creatorId);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          name: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const key = `cp_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

        await createApiKey({
          creatorId: input.creatorId,
          name: input.name,
          key: key,
          isActive: true,
          createdAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000), key };
      }),
  }),

  // Media
  media: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        return await getMediaByCreatorId(input.creatorId);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          fileName: z.string().optional(),
          url: z.string(),
          type: z.enum(["PROFILE_IMAGE", "BANNER_IMAGE", "CAMPAIGN_ASSET"]),
          size: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createMedia({
          creatorId: input.creatorId,
          fileName: input.fileName,
          url: input.url,
          type: input.type,
          size: input.size,
          createdAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Analytics & LLM Insights
  analytics: router({
    getInsights: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const transactions = await getTransactionsByCreatorId(input.creatorId, 1000);
        const gifts = await getGiftsByCreatorId(input.creatorId, 1000);

        const transactionSummary = {
          totalTransactions: transactions.length,
          totalVolume: transactions.reduce((sum: number, t: any) => sum + parseFloat(t.amount || "0"), 0),
          byType: transactions.reduce((acc: Record<string, number>, t: any) => {
            acc[t.type] = (acc[t.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
        };

        const giftSummary = {
          totalGifts: gifts.length,
          totalAmount: gifts.reduce((sum: number, g: any) => sum + parseFloat(g.amount || "0"), 0),
          uniqueGifters: new Set(gifts.map((g: any) => g.fromUsername)).size,
        };

        try {
          const llmResponse = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are a crypto creator monetization expert. Analyze creator transaction patterns and provide actionable monetization tips.",
              },
              {
                role: "user",
                content: `Analyze this creator's performance and provide 3-5 specific, actionable recommendations to increase earnings:\n\nTransaction Summary: ${JSON.stringify(transactionSummary)}\n\nGift Summary: ${JSON.stringify(giftSummary)}\n\nProvide recommendations in JSON format with "recommendations" array containing objects with "title" and "description" fields.`,
              },
            ],
          });

          const content = typeof llmResponse === 'string' ? llmResponse : (llmResponse as any).content || '';
          if (content && typeof content === 'string') {
            const parsed = JSON.parse(content);
            return {
              insights: [
                `Total earnings: $${transactionSummary.totalVolume.toFixed(2)}`,
                `Total gifts received: $${giftSummary.totalAmount.toFixed(2)} from ${giftSummary.uniqueGifters} supporters`,
              ],
              recommendations: parsed.recommendations || [],
            };
          }
        } catch (error) {
          console.error("LLM error:", error);
        }

        return {
          insights: [
            `Total earnings: $${transactionSummary.totalVolume.toFixed(2)}`,
            `Total gifts received: $${giftSummary.totalAmount.toFixed(2)} from ${giftSummary.uniqueGifters} supporters`,
          ],
          recommendations: [
            {
              title: "Increase Gift Link Visibility",
              description: "Share your gift link on social media to increase supporter engagement",
            },
            {
              title: "Launch Ad Campaign",
              description: "Create a targeted ad campaign to reach new supporters",
            },
          ],
        };
      }),
  }),

  // Notifications
  notifications: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number(), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return await getNotificationsByCreatorId(input.creatorId, input.limit);
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          title: z.string(),
          message: z.string().optional(),
          type: z.enum(["TIP_RECEIVED", "GIFT_RECEIVED", "AD_PAYMENT", "CAMPAIGN_PAYOUT", "WITHDRAWAL_CONFIRMED", "SYSTEM"]),
          read: z.boolean().optional().default(false),
        })
      )
      .mutation(async ({ input }) => {
        await createNotification({
          creatorId: input.creatorId,
          title: input.title,
          message: input.message,
          type: input.type,
          read: input.read,
          createdAt: new Date(),
        } as any);

        return { success: true, id: Math.floor(Math.random() * 10000) };
      }),
  }),

  // Deposits (NOWPayments integration)
  deposits: router({
    createPaymentRequest: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          amount: z.string(),
          walletAddress: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const paymentResponse = await createNOWPayment({
          creatorId: input.creatorId,
          amount: input.amount,
          currency: "USDT",
          walletAddress: input.walletAddress,
        });

        if (!paymentResponse) {
          throw new Error("Failed to create payment request");
        }

        return {
          success: true,
          paymentId: paymentResponse.payment_id,
          paymentUrl: `https://nowpayments.io/payment/?iid=${paymentResponse.payment_id}`,
          payAddress: paymentResponse.pay_address,
          amount: paymentResponse.pay_amount,
          currency: paymentResponse.pay_currency,
        };
      }),
  }),

  // BagsFM Integration
  bagsfm: router({
    // Get top 5 trending tokens
    getTop5TrendingTokens: publicProcedure.query(async () => {
      const tokens = await getTop5TrendingTokens();
      return {
        success: true,
        tokens,
      };
    }),

    // TikTok Creator Fee Claim
    claimTikTokFee: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          tiktokHandle: z.string(),
          amount: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const claim = await createTikTokCreatorFeeClaim(
          input.creatorId,
          input.tiktokHandle,
          input.amount
        );

        if (!claim) {
          throw new Error("Failed to create fee claim");
        }

        return {
          success: true,
          claimId: claim.claimId,
          status: claim.status,
        };
      }),

    // Get fee claim status
    getFeeClaimStatus: publicProcedure
      .input(z.object({ claimId: z.string() }))
      .query(async ({ input }) => {
        const claim = await getCreatorFeeClaimStatus(input.claimId);
        return {
          success: !!claim,
          claim: claim || null,
        };
      }),

    // Bot Token Distributor - Initiate distribution
    distributeBotTokens: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          tokensToDistribute: z.string(),
          recipientCount: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const distribution = await initiateBotTokenDistribution(
          input.creatorId,
          input.tokensToDistribute,
          input.recipientCount
        );

        if (!distribution) {
          throw new Error("Failed to initiate token distribution");
        }

        return {
          success: true,
          distributionId: distribution.distributionId,
          status: distribution.status,
        };
      }),

    // Get distribution status
    getDistributionStatus: publicProcedure
      .input(z.object({ distributionId: z.string() }))
      .query(async ({ input }) => {
        const distribution = await getBotTokenDistributionStatus(input.distributionId);
        return {
          success: !!distribution,
          distribution: distribution || null,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
