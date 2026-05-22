import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { getDb } from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,

  // Creators
  creators: router({
    getByUsername: publicProcedure
      .input(z.object({ username: z.string() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        const result = await db.query.creators.findFirst({
          where: (creators, { eq }) => eq(creators.username, input.username),
        });
        return result || null;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        const result = await db.query.creators.findFirst({
          where: (creators, { eq }) => eq(creators.id, input.id),
        });
        return result || null;
      }),

    create: publicProcedure
      .input(
        z.object({
          username: z.string().min(3),
          email: z.string().email(),
          walletAddress: z.string(),
          chainType: z.enum(["BNB", "SOLANA"]),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").creators).values({
          username: input.username,
          email: input.email,
          walletAddress: input.walletAddress,
          chainType: input.chainType,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // Transactions
  transactions: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number(), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.transactions.findMany({
          where: (transactions, { eq }) => eq(transactions.creatorId, input.creatorId),
          limit: input.limit,
          orderBy: (transactions, { desc }) => [desc(transactions.createdAt)],
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          amount: z.string(),
          currency: z.string(),
          chainType: z.enum(["BNB", "SOLANA"]),
          txHash: z.string(),
          type: z.enum(["DEPOSIT", "WITHDRAWAL", "PAYMENT", "GIFT"]),
          status: z.enum(["PENDING", "COMPLETED", "FAILED"]),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").transactions).values({
          creatorId: input.creatorId,
          amount: input.amount,
          currency: input.currency,
          chainType: input.chainType,
          txHash: input.txHash,
          type: input.type,
          status: input.status,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // Campaigns
  campaigns: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.campaigns.findMany({
          where: (campaigns, { eq }) => eq(campaigns.creatorId, input.creatorId),
          orderBy: (campaigns, { desc }) => [desc(campaigns.createdAt)],
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          title: z.string(),
          description: z.string(),
          budget: z.string(),
          status: z.enum(["ACTIVE", "PAUSED", "COMPLETED"]),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").campaigns).values({
          creatorId: input.creatorId,
          title: input.title,
          description: input.description,
          budget: input.budget,
          spent: "0",
          status: input.status,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // Gifts
  gifts: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number(), limit: z.number().default(100) }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.gifts.findMany({
          where: (gifts, { eq }) => eq(gifts.creatorId, input.creatorId),
          limit: input.limit,
          orderBy: (gifts, { desc }) => [desc(gifts.createdAt)],
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          fromUsername: z.string(),
          amount: z.string(),
          currency: z.string(),
          chainType: z.enum(["BNB", "SOLANA"]),
          message: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").gifts).values({
          creatorId: input.creatorId,
          fromUsername: input.fromUsername,
          amount: input.amount,
          currency: input.currency,
          chainType: input.chainType,
          message: input.message || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // Webhooks
  webhooks: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.webhooks.findMany({
          where: (webhooks, { eq }) => eq(webhooks.creatorId, input.creatorId),
        });
        return result || [];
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
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").webhooks).values({
          creatorId: input.creatorId,
          url: input.url,
          events: JSON.stringify(input.events),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // API Keys
  apiKeys: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.apiKeys.findMany({
          where: (apiKeys, { eq }) => eq(apiKeys.creatorId, input.creatorId),
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          name: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const key = `cp_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

        const result = await db.insert(require("../drizzle/schema").apiKeys).values({
          creatorId: input.creatorId,
          name: input.name,
          key: key,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId, key };
      }),
  }),

  // Media
  media: router({
    getByCreatorId: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.media.findMany({
          where: (media, { eq }) => eq(media.creatorId, input.creatorId),
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          fileName: z.string(),
          url: z.string(),
          type: z.string(),
          size: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").media).values({
          creatorId: input.creatorId,
          fileName: input.fileName,
          url: input.url,
          type: input.type,
          size: input.size,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),

  // Analytics & LLM Insights
  analytics: router({
    getInsights: publicProcedure
      .input(z.object({ creatorId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return { insights: [], recommendations: [] };

        // Fetch creator transaction data
        const transactions = await db.query.transactions.findMany({
          where: (t, { eq }) => eq(t.creatorId, input.creatorId),
        });

        const gifts = await db.query.gifts.findMany({
          where: (g, { eq }) => eq(g.creatorId, input.creatorId),
        });

        // Prepare data for LLM analysis
        const transactionSummary = {
          totalTransactions: transactions.length,
          totalVolume: transactions.reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0),
          byType: transactions.reduce((acc, t) => {
            acc[t.type] = (acc[t.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
        };

        const giftSummary = {
          totalGifts: gifts.length,
          totalAmount: gifts.reduce((sum, g) => sum + parseFloat(g.amount || "0"), 0),
          uniqueGifters: new Set(gifts.map(g => g.fromUsername)).size,
        };

        // Call LLM for insights
        try {
          const response = await invokeLLM({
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
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "creator_insights",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    recommendations: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          title: { type: "string" },
                          description: { type: "string" },
                        },
                        required: ["title", "description"],
                      },
                    },
                  },
                  required: ["recommendations"],
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (content) {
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
        const db = await getDb();
        if (!db) return [];
        const result = await db.query.notifications.findMany({
          where: (notifications, { eq }) => eq(notifications.creatorId, input.creatorId),
          limit: input.limit,
          orderBy: (notifications, { desc }) => [desc(notifications.createdAt)],
        });
        return result || [];
      }),

    create: publicProcedure
      .input(
        z.object({
          creatorId: z.number(),
          title: z.string(),
          message: z.string(),
          type: z.enum(["TIP", "GIFT", "PAYMENT", "CAMPAIGN", "SYSTEM"]),
          isRead: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const result = await db.insert(require("../drizzle/schema").notifications).values({
          creatorId: input.creatorId,
          title: input.title,
          message: input.message,
          type: input.type,
          isRead: input.isRead,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return { success: true, id: result.insertId };
      }),
  }),
});

export type AppRouter = typeof appRouter;
