import { Platform } from 'react-native';

export interface PickedDeviceImage {
  uri: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return `"${file.name}" is not supported. Choose JPG, PNG, or WEBP.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `"${file.name}" exceeds the 10 MB upload limit.`;
  }
  return null;
}

/**
 * Opens the real device file picker on Web (using <input type="file"> + FileReader)
 * so uploaded clothing and post photos come directly from the user's device.
 */
export async function pickImagesFromDevice(options?: {
  multiple?: boolean;
}): Promise<{ images: PickedDeviceImage[]; error?: string }> {
  const multiple = options?.multiple ?? false;

  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return {
      images: [],
      error:
        'Native camera/gallery picker requires building with expo-image-picker. On web browser, real device file upload is active.',
    };
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.multiple = multiple;

    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      if (files.length === 0) {
        resolve({ images: [] });
        return;
      }

      for (const file of files) {
        const validationError = validateImageFile(file);
        if (validationError) {
          resolve({ images: [], error: validationError });
          return;
        }
      }

      try {
        const loaded = await Promise.all(
          files.map(async (file) => ({
            uri: await readFileAsDataUrl(file),
            fileName: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
          })),
        );
        resolve({ images: loaded });
      } catch (err) {
        resolve({
          images: [],
          error:
            err instanceof Error
              ? err.message
              : 'Could not read selected image.',
        });
      }
    };

    input.oncancel = () => resolve({ images: [] });
    input.click();
  });
}

/**
 * Processes dropped File objects on Web drag-and-drop surfaces.
 */
export async function processDroppedFiles(
  fileList: FileList | File[],
): Promise<{ images: PickedDeviceImage[]; error?: string }> {
  const files = Array.from(fileList);
  if (files.length === 0) {
    return { images: [] };
  }

  for (const file of files) {
    const validationError = validateImageFile(file);
    if (validationError) {
      return { images: [], error: validationError };
    }
  }

  try {
    const loaded = await Promise.all(
      files.map(async (file) => ({
        uri: await readFileAsDataUrl(file),
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      })),
    );
    return { images: loaded };
  } catch (err) {
    return {
      images: [],
      error:
        err instanceof Error ? err.message : 'Failed to process dropped files.',
    };
  }
}

export interface PickedDevicePdf {
  uri: string;
  fileName: string;
  sizeBytes: number;
}

/**
 * Opens a device file picker for PDF files (<= 10 MB) on Web.
 */
export async function pickPdfFromDevice(): Promise<{
  pdf: PickedDevicePdf | null;
  error?: string;
}> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return {
      pdf: null,
      error: 'PDF attachment picker is currently supported on Web browser.',
    };
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,.pdf';

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve({ pdf: null });
        return;
      }
      if (
        file.type !== 'application/pdf' &&
        !file.name.toLowerCase().endsWith('.pdf')
      ) {
        resolve({ pdf: null, error: 'Please select a valid .pdf file.' });
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        resolve({ pdf: null, error: 'PDF file exceeds the 10 MB limit.' });
        return;
      }

      try {
        const uri = await readFileAsDataUrl(file);
        resolve({
          pdf: {
            uri,
            fileName: file.name,
            sizeBytes: file.size,
          },
        });
      } catch (err) {
        resolve({
          pdf: null,
          error: err instanceof Error ? err.message : 'Failed to read PDF file.',
        });
      }
    };

    input.oncancel = () => resolve({ pdf: null });
    input.click();
  });
}
