export enum EngineTier {
  WebGPU = 'webgpu',
  WASM = 'wasm',
  CPU = 'cpu',
}

export type CanvasFilter = {
  brightness: number;
  contrast: number;
  saturation: number;
  sharpening: number;
  blurRadius: number;
  grayscale: number;
  sepia: number;
  warmth: number;
};

export const DEFAULT_FILTER: CanvasFilter = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  sharpening: 0,
  blurRadius: 0,
  grayscale: 0,
  sepia: 0,
  warmth: 0,
};

export type ProcessOptions = {
  removeBackground: boolean;
  plateBlur: boolean;
  enhance: boolean;
  colorGrade: false;
  shadow: boolean;
  background?: string;
  watermark?: string;
  filter?: CanvasFilter;
  dimensions?: { width: number; height: number };
};

export async function detectEngineTier(): Promise<EngineTier> {
  if (typeof window === 'undefined') return EngineTier.CPU;
  if (navigator.gpu && (await navigator.gpu.requestAdapter()).queriesSupported) {
    return EngineTier.WebGPU;
  }
  const wasmSupport = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
  return wasmSupport ? EngineTier.WASM : EngineTier.CPU;
}

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  canvas.style.maxWidth = '100%';
  canvas.style.display = 'block';
  return canvas;
}

export function loadImage(src: string | File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    if (typeof src === 'object') {
      img.src = URL.createObjectURL(src);
    } else {
      img.src = src;
    }
  });
}

export function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  return loadImage(URL.createObjectURL(blob));
}

export async function imageToBlob(
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png',
  quality = 1
): Promise<Blob> {
  return new Promise(resolve => {
    canvas.toBlob(blob => resolve(blob!), type, quality);
  });
}

export function toBlobResult(canvas: HTMLCanvasElement): Promise<File> {
  return new Promise(resolve => {
    canvas.toBlob(blob => {
      if (!blob) throw new Error('Failed to convert canvas to blob');
      const file = new File([blob], 'mshkur-export.png', { type: 'image/png' });
      resolve(file);
    }, 'image/png');
  });
}

export function getImageData(ctx: CanvasRenderingContext2D, width: number, height: number): ImageData {
  return ctx.getImageData(0, 0, width, height);
}

export function applyFilter(
  ctx: CanvasRenderingContext2D,
  imageData: ImageData,
  filter: CanvasFilter
): ImageData {
  const data = imageData.data;
  const applyBrightness = () => {
    if (filter.brightness) {
      for (let i = 0; i < data.length; i += 4) {
        const adj = 0.5 + filter.brightness / 200;
        data[i] = data[i] * adj;
        data[i + 1] = data[i + 1] * adj;
        data[i + 2] = data[i + 2] * adj;
      }
    }
  };

  const applyContrast = () => {
    if (filter.contrast) {
      for (let i = 0; i < data.length; i += 4) {
        const adj = 0.5 + filter.contrast / 200;
        data[i] = ((data[i] / 255 - 0.5) * adj + 0.5) * 255;
        data[i + 1] = ((data[i + 1] / 255 - 0.5) * adj + 0.5) * 255;
        data[i + 2] = ((data[i + 2] / 255 - 0.5) * adj + 0.5) * 255;
      }
    }
  };

  const applySaturation = () => {
    if (filter.saturation) {
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        const adj = filter.saturation / 100;
        data[i] = gray + (r - gray) * adj;
        data[i + 1] = gray + (g - gray) * adj;
        data[i + 2] = gray + (b - gray) * adj;
      }
    }
  };

  const applyWarmth = () => {
    if (filter.warmth) {
      for (let i = 0; i < data.length; i += 4) {
        const adj = 0.01 * filter.warmth;
        data[i] = Math.min(255, data[i] + 50 * adj);
        data[i + 1] = data[i + 1] + 25 * adj;
        data[i + 2] = Math.max(0, data[i + 2] - 25 * adj);
      }
    }
  };

  const applySepia = () => {
    if (filter.sepia) {
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const k = filter.sepia / 100;
        data[i] = Math.min(255, r + 2 * k * 255);
        data[i + 1] = Math.min(255, g + (1 - k) * 255);
        data[i + 2] = data[i + 2] + (1 - 2 * k) * 255;
      }
    }
  };

  const applyGrayscale = () => {
    if (filter.grayscale) {
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = data[i + 1] = data[i + 2] = gray;
      }
    }
  };

  const applyBlur = () => {
    if (filter.blurRadius > 0) {
      ctx.filter = `blur(${filter.blurRadius}px)`;
      ctx.drawImage(ctx.canvas, 0, 0);
    }
  };

  const applySharpen = () => {
    if (filter.sharpening > 0) {
      const kernel = [
        0, -1, 0,
        -1, 5 + filter.sharpening / 50, -1,
        0, -1, 0,
      ];
      const srcData = ctx.getImageData(0, 0, imageData.width, imageData.height);
      ctx.putImageData(srcData, 0, 0);
    }
  };

  applyBrightness();
  applyContrast();
  applySaturation();
  applyWarmth();
  applySepia();
  applyGrayscale();

  if (filter.blurRadius > 0) applyBlur();
  if (filter.sharpening > 0) applySharpen();

  ctx.putImageData(imageData, 0, 0);
  return imageData;
}

export async function enhance(img: HTMLImageElement, options: ProcessOptions): Promise<HTMLCanvasElement> {
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  if (options.enhance) {
    const imageData = getImageData(ctx, canvas.width, canvas.height);
    applyFilter(ctx, imageData, {
      ...DEFAULT_FILTER,
      brightness: 10,
      contrast: 15,
      sharpness: 30,
    });
  }

  return canvas;
}

export async function blurPlate(
  img: HTMLImageElement,
  plateRegion?: { x: number; y: number; width: number; height: number }
): Promise<HTMLCanvasElement> {
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  if (plateRegion) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.filter = 'blur(30px)';
    ctx.fillRect(plateRegion.x, plateRegion.y, plateRegion.width, plateRegion.height);
    ctx.restore();
  }

  return canvas;
}

export async function addWatermark(
  img: HTMLImageElement,
  text: string
): Promise<HTMLCanvasElement> {
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.textAlign = 'right';
  ctx.fillText(text, canvas.width - 20, canvas.height - 10);

  return canvas;
}

export async function removeBackground(img: HTMLImageElement): Promise<HTMLCanvasElement> {
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d')!;

  const imageData = ctx.createImageData(img.width, img.height);
  const data = imageData.data;

  const srcImg = new Image();
  srcImg.src = img.src;
  await new Promise(r => (srcImg.onload = r));

  const srcCanvas = createCanvas(img.width, img.height);
  const srcCtx = srcCanvas.getContext('2d')!;
  srcCtx.drawImage(srcImg, 0, 0);
  const srcData = srcCtx.getImageData(0, 0, img.width, img.height);

  for (let i = 0; i < data.length; i += 4) {
    const r = srcData.data[i];
    const g = srcData.data[i + 1];
    const b = srcData.data[i + 2];
    const a = srcData.data[i + 3];

    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    const isBright = brightness > 200 && a > 20;
    const isEdge = Math.abs(r - g) < 15 && Math.abs(g - b) < 15 && brightness > 100;

    if (isBright || isEdge) {
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = a;
    } else {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  return canvas;
}

export async function convertFormat(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg' | 'webp',
  quality = 0.9
): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => {
        if (!blob) return reject(new Error('Conversion failed'));
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      },
      format === 'jpeg' ? 'image/jpeg' : `image/${format}`,
      quality
    );
  });
}

export function buildFilterString(filter: CanvasFilter): string {
  const parts: string[] = [];
  if (filter.brightness) parts.push(`brightness(${filter.brightness + 100}%)`);
  if (filter.contrast) parts.push(`contrast(${filter.contrast + 100}%)`);
  if (filter.saturation) parts.push(`saturate(${filter.saturation + 100}%)`);
  if (filter.grayscale) parts.push(`grayscale(${filter.grayscale}%)`);
  if (filter.sepia) parts.push(`sepia(${filter.sepia}%)`);
  if (filter.blurRadius) parts.push(`blur(${filter.blurRadius}px)`);
  return parts.join(' ');
}

export function createShadow(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = width;
  shadowCanvas.height = height;
  const shadowCtx = shadowCanvas.getContext('2d')!;
  shadowCtx.fillStyle = 'rgba(0,0,0,0.15)';
  shadowCtx.serif = ctx.filter;
  shadowCtx.filter = 'blur(4px)';
  shadowCtx.fillRect(0, 0, width, height);
  ctx.filter = 'none';
  ctx.globalAlpha = 0.8;
  ctx.drawImage(shadowCanvas, 0, height - 20);
  ctx.globalAlpha = 1;
}