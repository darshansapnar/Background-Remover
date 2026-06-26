'use server';

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';

// Credit packages configuration
export const CREDIT_PACKS: Record<string, { credits: number; priceINR: number; name: string }> = {
  pack_10: {
    name: 'Starter Pack',
    credits: 10,
    priceINR: 99,
  },
  pack_50: {
    name: 'Pro Pack',
    credits: 50,
    priceINR: 299,
  },
  pack_150: {
    name: 'Enterprise Pack',
    credits: 150,
    priceINR: 799,
  },
};

/**
 * Server Action: Creates a Razorpay order for a selected credit pack.
 */
export async function createRazorpayOrderAction(packId: string) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    const pack = CREDIT_PACKS[packId];
    if (!pack) {
      return { success: false, error: 'Invalid credit pack selected' };
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Check if running in mock mode
    if (!keyId || !keySecret || keyId.startsWith('rzp_test_mock')) {
      console.log('Using MOCK Razorpay Payment Order (mock keys detected)');
      const mockOrderId = `order_mock_${Date.now()}`;
      return {
        success: true,
        data: {
          id: mockOrderId,
          amount: pack.priceINR * 100, // in paise
          currency: 'INR',
          isMock: true,
          keyId: 'rzp_test_mock_key_id',
        },
      };
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const options = {
      amount: pack.priceINR * 100, // Razorpay amount in paise (1 INR = 100 Paise)
      currency: 'INR',
      receipt: `receipt_${userId.slice(0, 10)}_${Date.now()}`,
      notes: {
        userId,
        packId,
        credits: pack.credits.toString(),
      },
    };

    const order = await razorpay.orders.create(options);

    return {
      success: true,
      data: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        isMock: false,
        keyId,
      },
    };
  } catch (err: any) {
    console.error('Failed to create Razorpay order:', err);
    return { success: false, error: err.message || 'Payment server error' };
  }
}

/**
 * Server Action: Verifies the payment signature returned by the Razorpay Checkout Modal
 * and credits the user's account with the purchased amount of credits.
 */
export async function verifyRazorpayPaymentAction(details: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  packId: string;
  isMock?: boolean;
}) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    const pack = CREDIT_PACKS[details.packId];
    if (!pack) {
      return { success: false, error: 'Invalid pack selected' };
    }

    // 1. Signature Verification
    if (details.isMock) {
      console.log('Verifying MOCK Razorpay Payment');
      // Always approve mock payments for local testing
    } else {
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        return { success: false, error: 'Razorpay secret key configuration missing.' };
      }

      // Concatenate order_id and payment_id with a pipe character
      const body = `${details.razorpay_order_id}|${details.razorpay_payment_id}`;
      
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body.toString())
        .digest('hex');

      if (expectedSignature !== details.razorpay_signature) {
        return { success: false, error: 'Payment signature verification failed. Transaction rejected.' };
      }
    }

    // 2. Fetch current credits
    const { data: creditsData, error: fetchError } = await supabaseAdmin
      .from('credits')
      .select('balance')
      .eq('user_id', userId)
      .single();

    let currentBalance = 0;
    if (!fetchError && creditsData) {
      currentBalance = creditsData.balance;
    }

    const newBalance = currentBalance + pack.credits;

    // 3. Update Credits in Database
    const { error: updateError } = await supabaseAdmin
      .from('credits')
      .upsert({
        user_id: userId,
        balance: newBalance,
        updated_at: new Date().toISOString(),
      });

    if (updateError) {
      console.error('Failed to update credits in DB:', updateError);
      throw new Error('Database credit update failed');
    }

    // 4. Log the transaction ledger
    const { error: txError } = await supabaseAdmin
      .from('credit_transactions')
      .insert({
        user_id: userId,
        amount: pack.credits,
        type: 'PURCHASE',
        description: `Purchased ${pack.name} (${pack.credits} Credits) via Razorpay`,
      });

    if (txError) {
      console.error('Failed to log transaction in DB:', txError);
      // Non-blocking for the user, but log it
    }

    revalidatePath('/dashboard');
    return { success: true, data: { newBalance } };
  } catch (err: any) {
    console.error('Payment verification action failed:', err);
    return { success: false, error: err.message || 'Payment verification failed' };
  }
}
