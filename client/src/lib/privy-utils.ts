/**
 * Privy Wallet Integration Utilities
 * Handles wallet connection, balance fetching, and blockchain transactions
 */

import { usePrivy, useWallets } from "@privy-io/react-auth";
import { useCallback, useEffect, useState } from "react";

export interface WalletBalance {
  address: string;
  chainType: "BNB" | "SOLANA" | "ETHEREUM";
  usdtBalance: string;
  bnbBalance: string;
  solBalance: string;
  lastUpdated: Date;
}

export interface PivyWalletInfo {
  address: string;
  chainType: string;
  isConnected: boolean;
  balance?: WalletBalance;
}

/**
 * Hook to manage Privy wallet connection and balance fetching
 */
export function usePrivyWallet() {
  const { user, connectWallet } = usePrivy();
  const { wallets } = useWallets();
  const [walletInfo, setWalletInfo] = useState<PivyWalletInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch wallet balances from blockchain via Privy
  const fetchWalletBalance = useCallback(async (wallet: any) => {
    setIsLoading(true);
    setError(null);
    try {
      if (!wallet?.address) {
        throw new Error("No wallet address found");
      }

      // Fetch balance data from Privy's embedded wallet
      // In production, this would call Privy's APIs to get real blockchain balances
      const balanceData: WalletBalance = {
        address: wallet.address,
        chainType: detectChainType(wallet),
        usdtBalance: "0",
        bnbBalance: "0",
        solBalance: "0",
        lastUpdated: new Date(),
      };

      // Fetch actual balances based on chain type
      const balances = await fetchBlockchainBalances(wallet.address, balanceData.chainType);
      setWalletInfo({
        address: wallet.address,
        chainType: balanceData.chainType,
        isConnected: true,
        balance: { ...balanceData, ...balances },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch wallet balance";
      setError(message);
      console.error("[Privy] Balance fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Connect wallet via Privy
  const handleConnectWallet = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await connectWallet();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to connect wallet";
      setError(message);
      console.error("[Privy] Connection error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [connectWallet]);

  // Sync wallet info when user or wallets change
  useEffect(() => {
    if (wallets && wallets.length > 0) {
      const primaryWallet = wallets[0];
      fetchWalletBalance(primaryWallet);
    }
  }, [wallets, fetchWalletBalance]);

  return {
    walletInfo,
    isConnected: !!user && wallets && wallets.length > 0,
    isLoading,
    error,
    connectWallet: handleConnectWallet,
    refreshBalance: () => wallets && wallets.length > 0 && fetchWalletBalance(wallets[0]),
  };
}

/**
 * Detect chain type from wallet metadata
 */
function detectChainType(wallet: any): "BNB" | "SOLANA" | "ETHEREUM" {
  const address = wallet?.address || "";
  // BNB Chain addresses are 42 chars starting with 0x
  if (address.startsWith("0x") && address.length === 42) {
    return "BNB";
  }
  // Solana addresses are typically base58 encoded, 44 chars
  if (address.length === 44 && !address.startsWith("0x")) {
    return "SOLANA";
  }
  // Default to Ethereum-compatible
  return "ETHEREUM";
}

/**
 * Fetch live balances from blockchain
 * In production, integrate with actual blockchain RPC or Privy APIs
 */
async function fetchBlockchainBalances(
  address: string,
  chainType: "BNB" | "SOLANA" | "ETHEREUM"
): Promise<Partial<WalletBalance>> {
  try {
    // Mock implementation - in production, call actual blockchain RPCs
    // For now, return placeholder data that would be updated by real blockchain calls
    const balances: Partial<WalletBalance> = {
      usdtBalance: "0",
      bnbBalance: chainType === "BNB" ? "0" : "0",
      solBalance: chainType === "SOLANA" ? "0" : "0",
      lastUpdated: new Date(),
    };

    // TODO: In production, fetch real balances from:
    // - Privy's wallet API
    // - Direct RPC calls (ethers.js, solana-web3.js)
    // - Block explorers APIs

    return balances;
  } catch (error) {
    console.error("[Blockchain] Failed to fetch balances:", error);
    return {
      usdtBalance: "0",
      bnbBalance: "0",
      solBalance: "0",
    };
  }
}

/**
 * Helper to format wallet address for display
 */
export function formatWalletAddress(address: string, length = 6): string {
  if (!address) return "";
  return `${address.substring(0, length)}...${address.substring(address.length - length)}`;
}
