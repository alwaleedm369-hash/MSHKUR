import {
  CanvasFilter,
  DEFAULT_FILTER,
  createCanvas,
  imageToBlob,
  loadImage,
} from './imageEngine';

export type OperationResult = {
  blob: Blob;
  preview: string;
  width: number;
  height: number;
};

function withCanvas(
  img: HTMLImageElement,
  mutate: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): HTMLCanvasElement {
  const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  mutate(ctx, canvas.width, canvas.height);
  return canvas;
}

export async function toBlobResult(canvas: HTMLCanvasElement): Promise<OperationResult> {
  const blob = await imageToBlob(canvas);
  return {
    blob,
    preview: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}

export function buildFilterString(f: CanvasFilter): string {
  const parts = [
    `brightness(${f.brightness}%)`,
    `contrast(${f.contrast}%)`,
    `saturate(${f.saturation}%)`,
    `grayscale(${f.grayscale}%)`,
    `sepia(${f.sepia}%)`,
  ];
  if (f.blurRadius > 0) parts.push(`blur(${f.blurRadius}px)`);
  return parts.join(' ');
}

export async function applyFilter(
  source: string,
  filter: Partial<CanvasFilter>
): Promise<OperationResult> {
  const merged = { ...DEFAULT_FILTER, ...filter };
  const img = await loadImage(source);
  const canvas = withCanvas(img, ctx => {
    ctx.filter = buildFilterString(merged);
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';
  });
  return toBlobResult(canvas);
}

export async function enhance(
  source: string,
  strength = 35
): Promise<OperationResult> {
  const img = await loadImage(source);
  const canvas = withCanvas(img, ctx => {
    ctx.filter = `contrast(${100 + strength}%) saturate(${100 + strength / 2}%) brightness(${
      100 + strength / 4
    }%)`;
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';
  });
  return toBlobResult(canvas);
}

export async function blurPlate(
  source: string,
  region: { x: number; y: number; width: number; height: number },
  radius = 12
): Promise<OperationResult> {
  const img = await loadImage(source);
  const canvas = withCanvas(img, ctx => {
    ctx.filter = `blur(${radius}px)`;
    ctx.drawImage(
      img,
      region.x,
      region.y,
      region.width,
      region.height,
      region.x,
      region.y,
      region.width,
      region.height
    );
    ctx.filter = 'none';
  });
  return toBlobResult(canvas);
}

export async function addWatermark(
  source: string,
  text: string,
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' = 'bottom-right',
  opacity = 0.7
): Promise<OperationResult> {
  const img = await loadImage(source);
  const canvas = withCanvas(img, (ctx, w, h) => {
    const fontSize = Math.max(14, Math.round(w / 28));
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    const metrics = ctx.measureText(text);
    const padding = Math.round(fontSize * 0.6);
    const boxW = metrics.width + padding * 2;
    const boxH = fontSize + padding;
    const margin = Math.round(w * 0.03);

    let x = margin;
    let y = margin;
    if (position.includes('right')) x = w - boxW - margin;
    if (position.includes('bottom')) y = h - boxH - margin;

    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x + padding, y + boxH / 2);
    ctx.globalAlpha = 1;
  });
  return toBlobResult(canvas);
}

export async function convertFormat(
  source: string,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp'
): Promise<OperationResult> {
  const img = await loadImage(source);
  const canvas = withCanvas(img, ctx => {
    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);
  });
  const blob = await imageToBlob(canvas, mimeType);
  return {
    blob,
    preview: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}
