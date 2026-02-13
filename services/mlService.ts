
import * as faceapi from '@vladmandic/face-api';

// Pointing to your local /models folder
const MODEL_URL = '/models/weights';

export const mlService = {
  isLoaded: false,

  async loadModels() {
    if (this.isLoaded) return;
    try {
      // Models will now be loaded from your local 'models' folder
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      this.isLoaded = true;
      console.log("Local ML Models Loaded Successfully");
    } catch (error) {
      console.error("Failed to load local models. Ensure the /models folder exists with weight files.", error);
      throw error;
    }
  },

  // Detect ALL faces in an image (Crucial for gallery group shots)
  async getAllImageDescriptors(dataUrl: string): Promise<number[][] | null> {
    if (!this.isLoaded) await this.loadModels();

    const img = await faceapi.fetchImage(dataUrl);
    const detections = await faceapi.detectAllFaces(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    if (!detections || detections.length === 0) return null;
    return detections.map(d => Array.from(d.descriptor));
  },

  // Detect only ONE face for the search reference (Selfie)
  async getSingleImageDescriptor(dataUrl: string): Promise<number[] | null> {
    if (!this.isLoaded) await this.loadModels();

    const img = await faceapi.fetchImage(dataUrl);
    const detection = await faceapi.detectSingleFace(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.6 }))
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) return null;
    return Array.from(detection.descriptor);
  },

  // Tightened threshold to 0.40 for strict matching to avoid false positives
  isMatch(searchDescriptor: number[], galleryDescriptors: number[][], threshold: number = 0.40): boolean {
    const sD = new Float32Array(searchDescriptor);
    
    // Check search face against every face found in the gallery image
    return galleryDescriptors.some(gDArray => {
      const gD = new Float32Array(gDArray);
      const distance = faceapi.euclideanDistance(sD, gD);
      return distance < threshold;
    });
  }
};
