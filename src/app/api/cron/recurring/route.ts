/**
 * CRON Route for Processing Recurring Transactions
 * 
 * This endpoint should be called daily by a CRON scheduler.
 * Per Phase 4 Implementation Plan - Section 8.2
 */

import { NextResponse } from 'next/server';
import { processRecurringTransactions } from '@/modules/finance/actions';

// CRON Secret for security
const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(request: Request) {
  // Verify CRON secret
  const authHeader = request.headers.get('authorization');
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const result = await processRecurringTransactions();
    
    console.log(`[CRON] Recurring transactions processed: ${result.processed} success, ${result.errors} errors`);
    
    return NextResponse.json({
      success: true,
      processed: result.processed,
      errors: result.errors,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[CRON] Error processing recurring transactions:', error);
    
    return NextResponse.json(
      { error: 'Failed to process recurring transactions' },
      { status: 500 }
    );
  }
}
