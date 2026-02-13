
export interface ImageEntry {
  id: string;
  image_path: string; // From MySQL
  dataUrl?: string; // Used for local preview
  timestamp: number;
  faceDescriptors?: number[][]; // Array of face vectors from DB
}

export type AppView = 'HOME' | 'GALLERY' | 'SEARCH_RESULTS' | 'ADMIN_LOGIN';

export interface MLStatus {
  loaded: boolean;
  message: string;
}
