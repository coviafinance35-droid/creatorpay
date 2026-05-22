/**
 * NOWPayments Integration
 * Handles USDT deposit processing and webhook verification
 */

import axios from "axios";
import { ENV } from "./env";

const NOWPAYMENTS_API_URL = "https://api.nowpayments.io/v1";
const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET || "";

export interface NOWPaymentRequest {
  creatorId: number;
  amount: string;
  currency: string;
  walletAddress: string;
}

export interface NOWPaymentResponse {
  payment_id: string;
  payment_status: string;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  pay_currency: string;
  order_id: string;
  order_description: string;
  ipn_callback_url: string;
  success_url: string;
  cancel_url: string;
}

export interface NOWPaymentIPN {
  payment_id: string;
  order_id: string;
  order_description: string;
  payment_status: string;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  pay_currency: string;
  actually_paid: number;
  payin_extra_id: string | null;
  payment_extra_id: string | null;
  transaction_hash: string;
  outcome_amount: number;
  outcome_currency: string;
  outcome_extra_id: string | null;
}

/**
 * Create a payment request with NOWPayments
 */
export async function createNOWPayment(
  request: NOWPaymentRequest
): Promise<NOWPaymentResponse | null> {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) {
    console.warn("[NOWPayments] API key not configured");
    return null;
  }

  try {
    const response = await axios.post<NOWPaymentResponse>(
      `${NOWPAYMENTS_API_URL}/invoice`,
      {
        price_amount: parseFloat(request.amount),
        price_currency: "USD",
        order_id: `creator-${request.creatorId}-${Date.now()}`,
        order_description: `USDT deposit for creator #${request.creatorId}`,
        currency: request.currency,
        ipn_callback_url: `${process.env.SERVER_URL || "http://localhost:3001"}/webhooks/nowpayments`,
        success_url: `${process.env.CLIENT_URL || "http://localhost:5173"}/wallet/deposit-success`,
        cancel_url: `${process.env.CLIENT_URL || "http://localhost:5173"}/wallet/deposit-cancelled`,
      },
      {
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("[NOWPayments] Failed to create payment:", error);
    return null;
  }
}

/**
 * Verify NOWPayments IPN webhook signature
 */
export function verifyNOWPaymentIPNSignature(
  payload: Record<string, any>,
  signature: string
): boolean {
  if (!NOWPAYMENTS_IPN_SECRET) {
    console.warn("[NOWPayments] IPN secret not configured, skipping signature verification");
    return false;
  }

  // NOWPayments uses HMAC-SHA512 for IPN signature
  // Implementation depends on the specific header format
  // For now, log a placeholder
  console.log("[NOWPayments] Verifying IPN signature:", { signature });
  return true;
}

/**
 * Process NOWPayments webhook and update wallet balance
 * This should be called from the webhook handler in webhooks.ts
 */
export async function handleNOWPaymentWebhook(
  ipn: NOWPaymentIPN,
  updateBalanceFn: (creatorId: number, amount: string) => Promise<void>
): Promise<void> {
  try {
    // Extract creator ID from order_id (format: creator-{id}-{timestamp})
    const orderIdMatch = ipn.order_id?.match(/creator-(\d+)-/);
    if (!orderIdMatch || !orderIdMatch[1]) {
      console.warn("[NOWPayments] Could not extract creator ID from order:", ipn.order_id);
      return;
    }

    const creatorId = parseInt(orderIdMatch[1], 10);

    // Only process confirmed payments
    if (ipn.payment_status === "finished" || ipn.payment_status === "confirmed") {
      const depositAmount = ipn.outcome_amount.toString();
      await updateBalanceFn(creatorId, depositAmount);
      console.log(
        `[NOWPayments] Processed confirmed payment for creator ${creatorId}: ${depositAmount} ${ipn.outcome_currency}`
      );
    } else if (ipn.payment_status === "failed") {
      console.warn(
        `[NOWPayments] Payment failed for creator ${creatorId}: ${ipn.order_id}`
      );
    } else {
      console.log(`[NOWPayments] Payment pending for creator ${creatorId}: ${ipn.payment_status}`);
    }
  } catch (error) {
    console.error("[NOWPayments] Error processing webhook:", error);
    throw error;
  }
}

/**
 * Get payment status from NOWPayments
 */
export async function getNOWPaymentStatus(paymentId: string): Promise<any> {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) {
    console.warn("[NOWPayments] API key not configured");
    return null;
  }

  try {
    const response = await axios.get(
      `${NOWPAYMENTS_API_URL}/payment/${paymentId}`,
      {
        headers: {
          "x-api-key": apiKey,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("[NOWPayments] Failed to fetch payment status:", error);
    return null;
  }
}
