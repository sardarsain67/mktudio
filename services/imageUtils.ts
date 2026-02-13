
import { API_BASE } from './storageService';

/**
 * Processes an image data URL:
 * 1. Converts to High-Quality JPEG (matches .jpg server extension).
 * 2. Downscales to max 1024px for efficiency.
 * 3. 0.95 quality ensures professional wedding photography standards.
 */
export const processImage = (dataUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 1024;
      const MAX_HEIGHT = 1024;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas failure'));

      // Fill with white background (standard for JPEG)
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
      
      ctx.drawImage(img, 0, 0, width, height);
      // OUTPUT AS JPEG to match server-side .jpg files
      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = dataUrl;
  });
};

export const getMimeType = (dataUrl: string): string => {
  const match = dataUrl.match(/^data:(image\/[a-z]+);base64,/);
  return match ? match[1] : 'image/jpeg';
};

export const downloadImage = async (url: string, filename: string) => {
  try {
    const response = await fetch(url, { mode: 'cors' });
    if (response.ok) {
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      return;
    }
  } catch (error) {
    const fileNameOnly = url.split('/').pop();
    const downloadHelperUrl = `${API_BASE}/download.php?file=${fileNameOnly}`;
    window.location.href = downloadHelperUrl;
  }
};
