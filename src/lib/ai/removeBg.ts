/**
 * Utility to interact with the remove.bg API.
 * Handles background removal for images.
 */
export async function removeBackground(
  imageBuffer: Buffer,
  contentType: string
): Promise<Buffer> {
  const apiKey = process.env.REMOVE_BG_API_KEY;

  // Mocking behavior for development/testing if API key is mock or missing
  if (!apiKey || apiKey === 'mock_remove_bg_api_key') {
    console.log('Using MOCK Background Removal (no valid API key found)');
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // In mock mode, we just return the original image buffer
    return imageBuffer;
  }

  const formData = new FormData();
  // Create a Blob from the Buffer for FormData (wrapping in Uint8Array for TS compatibility)
  const blob = new Blob([new Uint8Array(imageBuffer)], { type: contentType });
  formData.append('image_file', blob, 'image.png');

  formData.append('size', 'auto');

  try {
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to remove background';
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.errors && errorJson.errors[0]) {
          errorMessage = errorJson.errors[0].title || errorMessage;
        }
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(`remove.bg API Error: ${errorMessage}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error('remove.bg API request failed:', error);
    throw error;
  }
}
