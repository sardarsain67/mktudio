
import { ImageEntry } from '../types';

/** 
 * SERVER CONFIGURATION
 * Uncomment the URL you want to use.
 */

// --- 1. LOCALHOST (For VS Code / XAMPP testing) ---
export const SERVER_URL = `http://localhost/mk_studio`.replace(/\/$/, '');

// --- 2. PRODUCTION (For the live website) ---
// export const SERVER_URL = `https://mkphotography.cloud/mksbackend`.replace(/\/$/, '');

export const API_BASE = `${SERVER_URL}/api`;

export const storageService = {
  getImages: async (): Promise<ImageEntry[]> => {
    try {
      const response = await fetch(`${API_BASE}/get_images.php`);
      
      if (!response.ok) {
        // If server returns 500, it's likely a DB connection error in db.php
        console.error(`SERVER ERROR (${response.status}): Check your server db.php credentials and paths.`);
        return [];
      }

      const data = await response.json();
      if (!Array.isArray(data)) return [];
      
      return data.map((item: any) => {
        // Handle path logic carefully:
        // 1. Remove leading slash if present
        let cleanPath = item.image_path || "";
        if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
        
        // 2. Based on your screenshot, the folder structure might be different on server.
        // We try to resolve to the /public/ folder within the backend.
        const finalUrl = `${SERVER_URL}/public/${cleanPath}`;
        
        return {
          id: item.id,
          image_path: finalUrl,
          timestamp: new Date(item.timestamp).getTime(),
          // Use the mapped field from get_images.php
          faceDescriptors: Array.isArray(item.faceDescriptors) ? item.faceDescriptors : []
        };
      });
    } catch (e) {
      console.error("Network Error: Could not reach the API. Ensure SERVER_URL is correct.", e);
      return [];
    }
  },

  getStorageUsage: async (): Promise<{ total_bytes: number }> => {
    try {
      const response = await fetch(`${API_BASE}/get_storage.php`);
      if (!response.ok) return { total_bytes: 0 };
      return await response.json();
    } catch (e) {
      return { total_bytes: 0 };
    }
  },

  login: async (username: string, password: string): Promise<{success: boolean, message: string}> => {
    try {
      const response = await fetch(`${API_BASE}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      return await response.json();
    } catch (e) {
      return { success: false, message: "Server connection failed" };
    }
  },

  saveImage: async (dataUrl: string, descriptors: number[][] | null): Promise<any> => {
    try {
      const response = await fetch(`${API_BASE}/upload.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: dataUrl,
          descriptors: descriptors || []
        })
      });
      return await response.json();
    } catch (e) {
      return { success: false, error: "Upload failed" };
    }
  },

  deleteImage: async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/delete_image.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      return await response.json();
    } catch (e) {
      return { success: false };
    }
  }
};
