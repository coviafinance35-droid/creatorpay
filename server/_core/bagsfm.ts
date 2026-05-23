/**
 * BagsFM Integration
 * - Fetches top 5 trending tokens
 * - Handles TikTok creator fee claims
 * - Manages bot token distribution
 */

const BAGSFM_API_BASE = "https://api.bagsfm.com";
const BAGSFM_API_KEY = process.env.BAGSFM_API_KEY || "";

export interface Token {
  id: string;
  symbol: string;
  name: string;
  contractAddress: string;
  chainId: number;
  trendingScore: number;
  volume24h: string;
  priceUsd: string;
}

export interface CreatorFeeClaim {
  claimId: string;
  creatorId: number;
  tiktokHandle: string;
  amount: string;
  status: "PENDING" | "APPROVED" | "CLAIMED" | "REJECTED";
  createdAt: Date;
  claimedAt?: Date;
}

export interface BotTokenDistribution {
  distributionId: string;
  creatorId: number;
  tokensDistributed: string;
  recipients: number;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  transactionHash?: string;
  createdAt: Date;
  completedAt?: Date;
}

/**
 * Fetch top 5 trending tokens from BagsFM
 */
export async function getTop5TrendingTokens(): Promise<Token[]> {
  try {
    const response = await fetch(`${BAGSFM_API_BASE}/tokens/trending?limit=5`, {
      headers: {
        "Authorization": `Bearer ${BAGSFM_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error("[bagsfm] Failed to fetch trending tokens:", response.statusText);
      return getDefaultTokens();
    }

    const data = await response.json();
    return data.tokens || getDefaultTokens();
  } catch (error) {
    console.error("[bagsfm] Error fetching trending tokens:", error);
    return getDefaultTokens();
  }
}

/**
 * Default tokens if API fails
 */
function getDefaultTokens(): Token[] {
  return [
    {
      id: "token_usdt",
      symbol: "USDT",
      name: "Tether USD",
      contractAddress: "0xdac17f958d2ee523a2206206994597c13d831ec7",
      chainId: 1,
      trendingScore: 100,
      volume24h: "50000000000",
      priceUsd: "1.00",
    },
    {
      id: "token_eth",
      symbol: "ETH",
      name: "Ethereum",
      contractAddress: "0x0000000000000000000000000000000000000000",
      chainId: 1,
      trendingScore: 95,
      volume24h: "30000000000",
      priceUsd: "2500",
    },
    {
      id: "token_bnb",
      symbol: "BNB",
      name: "Binance Coin",
      contractAddress: "0xB8c77482e45F1F44dE1745F52C74426C631bDD52",
      chainId: 56,
      trendingScore: 90,
      volume24h: "20000000000",
      priceUsd: "600",
    },
    {
      id: "token_sol",
      symbol: "SOL",
      name: "Solana",
      contractAddress: "So11111111111111111111111111111111111111112",
      chainId: 101,
      trendingScore: 85,
      volume24h: "15000000000",
      priceUsd: "200",
    },
    {
      id: "token_bags",
      symbol: "BAGS",
      name: "BagsFM Token",
      contractAddress: "0xbags000000000000000000000000000000000000",
      chainId: 1,
      trendingScore: 80,
      volume24h: "10000000000",
      priceUsd: "0.50",
    },
  ];
}

/**
 * Create TikTok creator fee claim
 */
export async function createTikTokCreatorFeeClaim(
  creatorId: number,
  tiktokHandle: string,
  amount: string
): Promise<CreatorFeeClaim | null> {
  try {
    const response = await fetch(`${BAGSFM_API_BASE}/claims/tiktok`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${BAGSFM_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creatorId,
        tiktokHandle,
        amount,
      }),
    });

    if (!response.ok) {
      console.error("[bagsfm] Failed to create fee claim:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      claimId: data.claimId,
      creatorId,
      tiktokHandle,
      amount,
      status: "PENDING",
      createdAt: new Date(),
    };
  } catch (error) {
    console.error("[bagsfm] Error creating fee claim:", error);
    return null;
  }
}

/**
 * Get creator fee claim status
 */
export async function getCreatorFeeClaimStatus(claimId: string): Promise<CreatorFeeClaim | null> {
  try {
    const response = await fetch(`${BAGSFM_API_BASE}/claims/${claimId}`, {
      headers: {
        "Authorization": `Bearer ${BAGSFM_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data as CreatorFeeClaim;
  } catch (error) {
    console.error("[bagsfm] Error fetching claim status:", error);
    return null;
  }
}

/**
 * Initialize bot token distribution for creator
 */
export async function initiateBotTokenDistribution(
  creatorId: number,
  tokensToDistribute: string,
  recipientCount: number
): Promise<BotTokenDistribution | null> {
  try {
    const response = await fetch(`${BAGSFM_API_BASE}/distribute/bot-tokens`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${BAGSFM_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creatorId,
        tokensToDistribute,
        recipientCount,
      }),
    });

    if (!response.ok) {
      console.error("[bagsfm] Failed to initiate distribution:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      distributionId: data.distributionId,
      creatorId,
      tokensDistributed: tokensToDistribute,
      recipients: recipientCount,
      status: "PENDING",
      createdAt: new Date(),
    };
  } catch (error) {
    console.error("[bagsfm] Error initiating distribution:", error);
    return null;
  }
}

/**
 * Get distribution status
 */
export async function getBotTokenDistributionStatus(distributionId: string): Promise<BotTokenDistribution | null> {
  try {
    const response = await fetch(`${BAGSFM_API_BASE}/distribute/${distributionId}`, {
      headers: {
        "Authorization": `Bearer ${BAGSFM_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data as BotTokenDistribution;
  } catch (error) {
    console.error("[bagsfm] Error fetching distribution status:", error);
    return null;
  }
}
