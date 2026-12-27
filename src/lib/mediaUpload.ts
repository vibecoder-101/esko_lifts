export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (fits safely below Vercel serverless limit)

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
}

function replaceExtension(name: string, nextExt: string): string {
  const base = name.replace(/\.[^.]+$/, '') || 'upload';
  return `${base}.${nextExt}`;
}

/**
 * Compresses large camera/phone photos client-side via canvas so uploads stay
 * fast and safely below the 4 MB serverless limit. Falls back to the original
 * file for SVGs, GIFs, or already-compact images.
 */
export async function compressImageFile(
  file: File,
  maxDim = 1600,
  quality = 0.84
): Promise<File> {
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif'
  ) {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  let objectUrl: string | null = null;

  try {
    let source: CanvasImageSource;
    let srcW = 0;
    let srcH = 0;

    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file);
        source = bitmap;
        srcW = bitmap.width;
        srcH = bitmap.height;
      } catch {
        objectUrl = URL.createObjectURL(file);
        const img = await loadImageElement(objectUrl);
        source = img;
        srcW = img.naturalWidth;
        srcH = img.naturalHeight;
      }
    } else {
      objectUrl = URL.createObjectURL(file);
      const img = await loadImageElement(objectUrl);
      source = img;
      srcW = img.naturalWidth;
      srcH = img.naturalHeight;
    }

    if (srcW <= 0 || srcH <= 0) return file;

    // Leave already small images untouched.
    if (Math.max(srcW, srcH) <= maxDim && file.size <= 700 * 1024) {
      return file;
    }

    const outMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    const outExt = outMime === 'image/webp' ? 'webp' : 'jpg';

    const encodeAt = async (limit: number, q: number): Promise<File | null> => {
      const scale = Math.min(1, limit / Math.max(srcW, srcH));
      const targetW = Math.max(1, Math.round(srcW * scale));
      const targetH = Math.max(1, Math.round(srcH * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      if (outMime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.drawImage(source, 0, 0, targetW, targetH);
      const blob = await canvasToBlob(canvas, outMime, q);
      if (!blob) return null;
      return new File([blob], replaceExtension(file.name, outExt), {
        type: outMime,
        lastModified: Date.now(),
      });
    };

    const first = await encodeAt(maxDim, quality);
    if (!first) return file;

    if (first.size > MAX_UPLOAD_BYTES) {
      const tighter = await encodeAt(1200, 0.72);
      if (tighter && tighter.size < first.size) {
        return tighter.size < file.size ? tighter : file;
      }
    }

    return first.size < file.size ? first : file;
  } catch {
    return file;
  } finally {
    if (bitmap) bitmap.close();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Extracts duration (`m:ss`) and a crisp JPEG poster frame (max 960px) from a
 * local video file using an offscreen muted `<video>` element.
 * Fails gracefully if the browser cannot decode the codec.
 */
export async function extractVideoPosterAndDuration(
  file: File
): Promise<{ duration: string; poster: File | null }> {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';

  const waitEvent = (event: keyof HTMLMediaElementEventMap, timeoutMs = 6000) =>
    new Promise<boolean>((resolve) => {
      const timer = window.setTimeout(() => {
        cleanup();
        resolve(false);
      }, timeoutMs);
      const onOk = () => {
        cleanup();
        resolve(true);
      };
      const onErr = () => {
        cleanup();
        resolve(false);
      };
      const cleanup = () => {
        window.clearTimeout(timer);
        video.removeEventListener(event, onOk);
        video.removeEventListener('error', onErr);
      };
      video.addEventListener(event, onOk, { once: true });
      video.addEventListener('error', onErr, { once: true });
    });

  try {
    video.src = objectUrl;
    const loaded = await waitEvent('loadedmetadata', 6000);
    if (!loaded) return { duration: '', poster: null };

    const duration = formatDuration(video.duration);
    if (video.videoWidth <= 0 || video.videoHeight <= 0) {
      return { duration, poster: null };
    }

    const targetTime =
      Number.isFinite(video.duration) && video.duration > 0.2
        ? Math.min(1, Math.max(0.1, video.duration * 0.15))
        : 0;

    if (targetTime > 0) {
      const seekPromise = waitEvent('seeked', 5000);
      video.currentTime = targetTime;
      const seeked = await seekPromise;
      if (!seeked) return { duration, poster: null };
    }

    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { duration, poster: null };

    ctx.drawImage(video, 0, 0, width, height);
    const blob = await canvasToBlob(canvas, 'image/jpeg', 0.82);
    if (!blob) return { duration, poster: null };

    const poster = new File([blob], replaceExtension(file.name, 'poster.jpg'), {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
    return { duration, poster };
  } catch {
    return { duration: '', poster: null };
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
