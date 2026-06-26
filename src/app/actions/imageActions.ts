'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { uploadImageToStorage, deleteImageFromStorage } from '@/lib/storage/supabaseStorage';
import { removeBackground } from '@/lib/ai/removeBg';
import { revalidatePath } from 'next/cache';

export interface ActionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Server Action: Fetches the current user's credit balance.
 */
export async function getUserCreditsAction(): Promise<ActionResponse<{ balance: number }>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    const { data, error } = await supabaseAdmin
      .from('credits')
      .select('balance')
      .eq('user_id', userId)
      .single();

    if (error) {
      // Auto-provision user if they exist in Clerk but not in Supabase
      const clerkUser = await currentUser();
      if (clerkUser) {
        const email = clerkUser.emailAddresses[0]?.emailAddress;
        const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || 'User';

        if (email) {
          try {
            // 1. Insert user
            await supabaseAdmin.from('users').upsert({
              id: userId,
              email,
              name,
            });

            // 2. Insert credits (5 free credits)
            await supabaseAdmin.from('credits').upsert(
              {
                user_id: userId,
                balance: 5,
              },
              { onConflict: 'user_id' }
            );

            // 3. Log transaction
            await supabaseAdmin.from('credit_transactions').insert({
              user_id: userId,
              amount: 5,
              type: 'SIGNUP_BONUS',
              description: 'Sign-up bonus free credits (Auto-provisioned)',
            });

            return { success: true, data: { balance: 5 } };
          } catch (dbError) {
            console.error('Failed to auto-provision user in Supabase:', dbError);
          }
        }
      }

      console.log('Credits row not found, returning 0', error);
      return { success: true, data: { balance: 0 } };
    }

    return { success: true, data: { balance: data.balance } };
  } catch (err: any) {
    console.error('Failed to get user credits:', err);
    return { success: false, error: err.message || 'Internal server error' };
  }
}

/**
 * Server Action: Fetches the authenticated user's past background removal jobs.
 * Supports searching and sorting.
 */
export async function getUserJobsAction(
  page: number = 1,
  limit: number = 10,
  searchQuery?: string,
  sortBy: 'date_desc' | 'date_asc' | 'duration_fast' | 'duration_slow' = 'date_desc'
): Promise<ActionResponse<{ jobs: any[]; totalCount: number }>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // 1. Build Count Query
    let queryCount = supabaseAdmin
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (searchQuery) {
      queryCount = queryCount.ilike('original_image_url', `%${searchQuery}%`);
    }

    const { count, error: countError } = await queryCount;
    if (countError) throw countError;

    // 2. Build Data Query
    let queryJobs = supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('user_id', userId);

    if (searchQuery) {
      queryJobs = queryJobs.ilike('original_image_url', `%${searchQuery}%`);
    }

    // Apply Sorting
    if (sortBy === 'date_desc') {
      queryJobs = queryJobs.order('created_at', { ascending: false });
    } else if (sortBy === 'date_asc') {
      queryJobs = queryJobs.order('created_at', { ascending: true });
    } else if (sortBy === 'duration_fast') {
      // Sort nulls last so failed/pending jobs don't clutter fastest results
      queryJobs = queryJobs.order('duration_ms', { ascending: true, nullsFirst: false });
    } else if (sortBy === 'duration_slow') {
      queryJobs = queryJobs.order('duration_ms', { ascending: false, nullsFirst: false });
    }

    const { data: jobs, error: jobsError } = await queryJobs.range(from, to);
    if (jobsError) throw jobsError;

    return {
      success: true,
      data: {
        jobs: jobs || [],
        totalCount: count || 0,
      },
    };
  } catch (err: any) {
    console.error('Failed to get user jobs:', err);
    return { success: false, error: err.message || 'Internal server error' };
  }
}

/**
 * Server Action: Processes background removal for an uploaded image.
 * 1. Checks credentials & permissions
 * 2. Deducts a credit
 * 3. Uploads original image to storage
 * 4. Invokes remove.bg API
 * 5. Uploads processed image to storage
 * 6. Updates job state and records transaction
 */
export async function removeImageBackgroundAction(
  formData: FormData
): Promise<ActionResponse<{ jobId: string; originalUrl: string; processedUrl: string }>> {
  const startTime = Date.now();

  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'You must be logged in to remove backgrounds.' };
    }

    // Rate limit check: max 5 requests per minute per user
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: recentJobsCount, error: rateLimitError } = await supabaseAdmin
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gt('created_at', oneMinuteAgo);

    if (!rateLimitError && recentJobsCount !== null && recentJobsCount >= 5) {
      return { success: false, error: 'Rate limit exceeded. Please wait a minute before processing another image.' };
    }

    const file = formData.get('image') as File;
    if (!file || file.size === 0) {
      return { success: false, error: 'No image file provided.' };
    }

    // Validate image format
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file format. Only JPG, PNG, and WEBP are allowed.' };
    }

    // Validate image size (limit to 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return { success: false, error: 'File size exceeds 5MB limit.' };
    }

    // 1. Retrieve credits row
    const { data: creditsData, error: creditsError } = await supabaseAdmin
      .from('credits')
      .select('balance')
      .eq('user_id', userId)
      .single();

    if (creditsError || !creditsData) {
      return { success: false, error: 'No credits record found for this user.' };
    }

    if (creditsData.balance < 1) {
      return { success: false, error: 'Insufficient credits. Please purchase more credits.' };
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const originalBuffer = Buffer.from(arrayBuffer);

    // 2. Upload Original to Storage
    const timestamp = Date.now();
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const originalPath = `original/${userId}/${timestamp}_${safeFileName}`;
    
    let originalUrl: string;
    try {
      originalUrl = await uploadImageToStorage(originalBuffer, originalPath, file.type);
    } catch (uploadErr) {
      return { success: false, error: 'Failed to upload original image to storage.' };
    }

    // 3. Create initial Job entry in DB (PENDING)
    const { data: jobData, error: jobCreateError } = await supabaseAdmin
      .from('jobs')
      .insert({
        user_id: userId,
        status: 'PROCESSING',
        original_image_url: originalUrl,
      })
      .select('id')
      .single();

    if (jobCreateError || !jobData) {
      console.error('Job creation failed:', jobCreateError);
      return { success: false, error: 'Failed to create background removal job.' };
    }

    const jobId = jobData.id;

    // 4. Process image using remove.bg API wrapper
    let processedBuffer: Buffer;
    try {
      processedBuffer = await removeBackground(originalBuffer, file.type);
    } catch (aiErr: any) {
      console.error('AI background removal failed:', aiErr);
      
      // Update job to FAILED
      await supabaseAdmin
        .from('jobs')
        .update({
          status: 'FAILED',
          error_details: aiErr.message || 'AI processing failed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId);

      return { success: false, error: aiErr.message || 'AI engine failed to remove background.' };
    }

    // 5. Upload processed image (PNG) to storage
    const processedPath = `processed/${userId}/${timestamp}_processed.png`;
    let processedUrl: string;
    try {
      processedUrl = await uploadImageToStorage(processedBuffer, processedPath, 'image/png');
    } catch (uploadErr) {
      // Update job to FAILED
      await supabaseAdmin
        .from('jobs')
        .update({
          status: 'FAILED',
          error_details: 'Failed to upload processed image to storage',
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId);

      return { success: false, error: 'Failed to upload background-removed image.' };
    }

    // 6. Deduct 1 credit & create transaction ledger record
    const newBalance = creditsData.balance - 1;
    const { error: deductError } = await supabaseAdmin
      .from('credits')
      .update({ balance: newBalance })
      .eq('user_id', userId);

    if (deductError) {
      console.error('Credit deduction failed:', deductError);
      // We don't fail the whole user experience if credit save fails, but we log it
    }

    // Log the transaction
    await supabaseAdmin
      .from('credit_transactions')
      .insert({
        user_id: userId,
        amount: -1,
        type: 'USAGE',
        description: `Removed background from image: ${file.name}`,
      });

    // 7. Update Job status to COMPLETED
    const durationMs = Date.now() - startTime;
    await supabaseAdmin
      .from('jobs')
      .update({
        status: 'COMPLETED',
        processed_image_url: processedUrl,
        duration_ms: durationMs,
        completed_at: new Date().toISOString(),
      })
      .eq('id', jobId);

    revalidatePath('/dashboard');
    return {
      success: true,
      data: {
        jobId,
        originalUrl,
        processedUrl,
      },
    };
  } catch (err: any) {
    console.error('Failed to remove background action:', err);
    return { success: false, error: err.message || 'Internal server error' };
  }
}

/**
 * Server Action: Deletes a background removal job and its associated files in storage.
 */
export async function deleteJobAction(jobId: string): Promise<ActionResponse> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    // Fetch the job to verify ownership and get URLs
    const { data: job, error: fetchError } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !job) {
      return { success: false, error: 'Job not found or unauthorized' };
    }

    // Extract storage paths from URLs
    // e.g. URL is https://project.supabase.co/storage/v1/object/public/bgremover-images/original/user_123/img.jpg
    const getPathFromUrl = (url: string) => {
      const parts = url.split('/bgremover-images/');
      return parts.length > 1 ? parts[1] : '';
    };

    if (job.original_image_url) {
      const origPath = getPathFromUrl(job.original_image_url);
      if (origPath) await deleteImageFromStorage(origPath);
    }

    if (job.processed_image_url) {
      const procPath = getPathFromUrl(job.processed_image_url);
      if (procPath) await deleteImageFromStorage(procPath);
    }

    // Delete job record from database
    const { error: deleteError } = await supabaseAdmin
      .from('jobs')
      .delete()
      .eq('id', jobId);

    if (deleteError) throw deleteError;

    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Failed to delete job:', err);
    return { success: false, error: err.message || 'Failed to delete record' };
  }
}

/**
 * Server Action: Retries a failed background removal job using the stored original image.
 */
export async function retryJobAction(jobId: string): Promise<ActionResponse> {
  const startTime = Date.now();
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized' };
    }

    // Rate limit check: max 5 requests per minute per user
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: recentJobsCount, error: rateLimitError } = await supabaseAdmin
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gt('created_at', oneMinuteAgo);

    if (!rateLimitError && recentJobsCount !== null && recentJobsCount >= 5) {
      return { success: false, error: 'Rate limit exceeded. Please wait a minute before retrying.' };
    }

    // 1. Fetch job to verify status and ownership
    const { data: job, error: fetchError } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !job) {
      return { success: false, error: 'Job not found or unauthorized' };
    }

    if (job.status !== 'FAILED') {
      return { success: false, error: 'Only failed jobs can be retried' };
    }

    // 2. Fetch credits
    const { data: creditsData, error: creditsError } = await supabaseAdmin
      .from('credits')
      .select('balance')
      .eq('user_id', userId)
      .single();

    if (creditsError || !creditsData) {
      return { success: false, error: 'No credits record found' };
    }

    if (creditsData.balance < 1) {
      return { success: false, error: 'Insufficient credits. Please purchase more credits.' };
    }

    // Update job status to PROCESSING to notify UI
    await supabaseAdmin
      .from('jobs')
      .update({
        status: 'PROCESSING',
        error_details: null,
      })
      .eq('id', jobId);

    // 3. Fetch original image binary from the storage URL
    let originalBuffer: Buffer;
    try {
      const response = await fetch(job.original_image_url);
      if (!response.ok) throw new Error('Failed to retrieve original image binary');
      const arrayBuffer = await response.arrayBuffer();
      originalBuffer = Buffer.from(arrayBuffer);
    } catch (fetchErr: any) {
      await supabaseAdmin
        .from('jobs')
        .update({
          status: 'FAILED',
          error_details: `Failed to fetch file: ${fetchErr.message}`,
        })
        .eq('id', jobId);
      return { success: false, error: 'Failed to retrieve original file from storage' };
    }

    // Determine contentType (best effort from URL)
    let contentType = 'image/png';
    if (job.original_image_url.endsWith('.jpg') || job.original_image_url.endsWith('.jpeg')) {
      contentType = 'image/jpeg';
    } else if (job.original_image_url.endsWith('.webp')) {
      contentType = 'image/webp';
    }

    // 4. Run AI background removal
    let processedBuffer: Buffer;
    try {
      processedBuffer = await removeBackground(originalBuffer, contentType);
    } catch (aiErr: any) {
      await supabaseAdmin
        .from('jobs')
        .update({
          status: 'FAILED',
          error_details: aiErr.message || 'AI processing failed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId);
      return { success: false, error: aiErr.message || 'AI background removal failed' };
    }

    // 5. Upload processed image to storage
    const timestamp = Date.now();
    const processedPath = `processed/${userId}/${timestamp}_retried.png`;
    let processedUrl: string;
    try {
      processedUrl = await uploadImageToStorage(processedBuffer, processedPath, 'image/png');
    } catch (uploadErr) {
      await supabaseAdmin
        .from('jobs')
        .update({
          status: 'FAILED',
          error_details: 'Failed to upload transparent image to storage',
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId);
      return { success: false, error: 'Failed to upload transparent cutout.' };
    }

    // 6. Deduct credit & log transaction
    const newBalance = creditsData.balance - 1;
    await supabaseAdmin
      .from('credits')
      .update({ balance: newBalance })
      .eq('user_id', userId);

    await supabaseAdmin
      .from('credit_transactions')
      .insert({
        user_id: userId,
        amount: -1,
        type: 'USAGE',
        description: `Retried background removal job: ${jobId}`,
      });

    // 7. Update Job status to COMPLETED
    const durationMs = Date.now() - startTime;
    await supabaseAdmin
      .from('jobs')
      .update({
        status: 'COMPLETED',
        processed_image_url: processedUrl,
        duration_ms: durationMs,
        completed_at: new Date().toISOString(),
      })
      .eq('id', jobId);

    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Failed to retry job:', err);
    return { success: false, error: err.message || 'Internal server error' };
  }
}
