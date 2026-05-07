import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo, PermissionStatus } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class CameraService {
  private readonly ASKED_CAMERA_PERMISSION_KEY = 'hasAskedCameraPermission';
  private readonly ASKED_PHOTO_PERMISSION_KEY = 'hasAskedPhotoPermission';

  constructor() {}

  private async hasAskedPermission(key: string): Promise<boolean> {
    const { value } = await Preferences.get({ key });
    return value === 'true';
  }

  private async setAskedPermission(key: string): Promise<void> {
    await Preferences.set({ key, value: 'true' });
  }

  // Ask for both permissions before showing the action sheet
async ensurePermission(): Promise<boolean> {
  const cameraGranted = await this.requestPermissions('camera');
  const photosGranted = await this.requestPermissions('photos');
  return cameraGranted && photosGranted;
}


  private async requestPermissions(type: 'camera' | 'photos'): Promise<boolean> {
    const permissions: PermissionStatus = await Camera.checkPermissions();
    const granted = permissions[type] === 'granted';

    if (granted) return true;

    const alreadyAsked = await this.hasAskedPermission(
      type === 'camera' ? this.ASKED_CAMERA_PERMISSION_KEY : this.ASKED_PHOTO_PERMISSION_KEY
    );

    if (!alreadyAsked) {
      const result = await Camera.requestPermissions();
      await this.setAskedPermission(
        type === 'camera' ? this.ASKED_CAMERA_PERMISSION_KEY : this.ASKED_PHOTO_PERMISSION_KEY
      );
      return result[type] === 'granted';
    }

    // If already asked and not granted
    this.alertPermissionDenied(type);
    return false;
  }

  private alertPermissionDenied(type: 'camera' | 'photos') {
    const platform = Capacitor.getPlatform();
    const resource = type === 'camera' ? 'Camera' : 'Photo Library';
    if (platform === 'ios') {
      alert(`${resource} access denied. Please go to Settings > LittleNest > enable ${resource} access.`);
    } else {
      alert(`${resource} access denied. Please enable ${resource.toLowerCase()} access in the app permissions.`);
    }
  }

  // Open Camera
  async takePhoto(): Promise<string | null> {
    try {
      const permissionGranted = await this.requestPermissions('camera');
      if (!permissionGranted) return null;

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera
      });

      return `data:image/jpeg;base64,${image.base64String}`;
    } catch (error: any) {
      if (error.message?.includes('User cancelled photos app')) {
        console.log('User cancelled the camera.');
      } else {
        console.error('Error taking photo:', error);
      }
      return null;
    }
  }

  // Pick from Gallery
  async pickImage(): Promise<string | null> {
    try {
      const permissionGranted = await this.requestPermissions('photos');
      if (!permissionGranted) return null;

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Photos
      });

      return `data:image/jpeg;base64,${image.base64String}`;
    } catch (error: any) {
      if (error.message?.includes('User cancelled photos app')) {
        console.log('User cancelled the gallery selection.');
      } else {
        console.error('Error selecting image:', error);
      }
      return null;
    }
  }

  // Convert base64 string to File
  base64ToFile(base64: string, fileName: string): File {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new File([u8arr], fileName, { type: mime });
  }

  // Reset permission flags (for testing/debug)
  async resetPermissionFlags(): Promise<void> {
    await Preferences.remove({ key: this.ASKED_CAMERA_PERMISSION_KEY });
    await Preferences.remove({ key: this.ASKED_PHOTO_PERMISSION_KEY });
  }
}
