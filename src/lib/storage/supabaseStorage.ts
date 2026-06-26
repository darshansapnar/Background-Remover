import { supabaseAdmin } from '../db/supabase';

const BUCKET_NAME = 'bgremover-images';

/**
 * Uploads a file buffer directly to Supabase storage.
 * @param fileBuffer The image file as a Buffer
 * @param filePath The relative path inside the bucket (e.g., 'original/user_123/filename.jpg')
 * @param contentType The MIME content type of the file (e.g., 'image/png')
 * @returns The public URL of the uploaded image
 */
export async function uploadImageToStorage(
  fileBuffer: Buffer,
  filePath: string,
  contentType: string
): Promise<string> {
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET_NAME)
    .upload(filePath, fileBuffer, {
      contentType,
      upsert: true,
    });

  if (error) {
    console.error('Error uploading file to Supabase Storage:', error);
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabaseAdmin.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path);

  if (!urlData || !urlData.publicUrl) {
    throw new Error('Failed to retrieve public URL for uploaded asset');
  }

  return urlData.publicUrl;
}

/**
 * Deletes a file from Supabase storage.
 * @param filePath The path of the file to delete
 */
export async function deleteImageFromStorage(filePath: string): Promise<void> {
  const { error } = await supabaseAdmin.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    console.error('Error deleting file from Supabase Storage:', error);
  }
}
