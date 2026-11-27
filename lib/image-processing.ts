/**
 * Resize & compress photos in the browser before saving them:
 * a centered square crop (product photos are always square), max 1200 px,
 * plus a 480 px thumbnail. WebP when the browser can encode it, else JPEG.
 */

const FULL_SIZE = 1200;
const THUMB_SIZE = 480;

async function decode(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // fall through to <img> decoding (older Safari)
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function renderSquare(
  source: CanvasImageSource,
  crop: { x: number; y: number; size: number },
  target: number,
): Promise<Blob> {
  const size = Math.min(target, crop.size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas niet beschikbaar');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, crop.x, crop.y, crop.size, crop.size, 0, 0, size, size);

  const webp = await toBlob(canvas, 'image/webp', 0.82);
  if (webp && webp.type === 'image/webp') return webp;
  const jpeg = await toBlob(canvas, 'image/jpeg', 0.85);
  if (!jpeg) throw new Error('Foto kon niet verwerkt worden');
  return jpeg;
}

export async function processProductPhoto(file: Blob): Promise<{ full: Blob; thumb: Blob }> {
  const image = await decode(file);
  try {
    const size = Math.min(image.width, image.height);
    if (!size) throw new Error('Lege afbeelding');
    const crop = { x: (image.width - size) / 2, y: (image.height - size) / 2, size };
    const full = await renderSquare(image.source, crop, FULL_SIZE);
    const thumb = await renderSquare(image.source, crop, THUMB_SIZE);
    return { full, thumb };
  } finally {
    image.close();
  }
}
