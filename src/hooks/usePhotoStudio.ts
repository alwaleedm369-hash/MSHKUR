import { useState, useCallback, useRef } from 'react';
import {
  loadImage,
  createCanvas,
  imageToBlob,
  DEFAULT_FILTER,
  type CanvasFilter,
} from '@/lib/imageEngine';
import { readFileAsDataURL } from '@/lib/utils';

export type ImageFile = {
  id: string;
  file: File;
  preview: string;
  name: string;
  size: number;
  type: string;
};

export type ProcessedImage = {
  id: string;
  parentId: string;
  version: number;
  blob: Blob;
  preview: string;
  label: string;
  tool: ProcessingTool;
};

export type ProcessingTool =
  | 'remove-background'
  | 'license-blur'
  | 'enhance'
  | 'color-adjust'
  | 'watermark'
  | 'shadow'
  | 'glass-tint'
  | 'background';

export type PhotoStudioState = {
  original: ImageFile | null;
  processed: ProcessedImage[];
  activeTool: ProcessingTool | null;
  isProcessing: boolean;
  filter: CanvasFilter;
  history: ProcessedImage[][];
};

const TOOL_LABELS: Record<ProcessingTool, string> = {
  'remove-background': 'إزالة الخلفية',
  'license-blur': 'طمس اللوحة',
  enhance: 'تحسين',
  'color-adjust': 'تعديل الألوان',
  watermark: 'علامة مائية',
  shadow: 'ظل أرضي',
  'glass-tint': 'تعTint الزجاج',
  background: 'تغيير الخلفية',
};

export function usePhotoStudio() {
  const [state, setState] = useState<PhotoStudioState>({
    original: null,
    processed: [],
    activeTool: null,
    isProcessing: false,
    filter: { ...DEFAULT_FILTER },
    history: [],
  });

  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadImage = useCallback(async (file: File) => {
    const id = `img-${Date.now()}`;
    const preview = await readFileAsDataURL(file);
    const img = await loadImage(file);
    const canvas = createCanvas(img.width, img.height);
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    sourceCanvasRef.current = canvas;

    setState(prev => ({
      ...prev,
      original: { id, file, preview, name: file.name, size: file.size, type: file.type },
      processed: [],
      history: [],
      filter: { ...DEFAULT_FILTER },
    }));
  }, []);

  const setFilter = useCallback((patch: Partial<CanvasFilter>) => {
    setState(prev => ({ ...prev, filter: { ...prev.filter, ...patch } }));
  }, []);

  const processImage = useCallback(
    async (tool: ProcessingTool) => {
      const src = sourceCanvasRef.current;
      if (!src || !state.original) return;

      setState(prev => ({ ...prev, activeTool: tool, isProcessing: true }));
      await new Promise(r => setTimeout(r, 60));

      const out = createCanvas(src.width, src.height);
      const ctx = out.getContext('2d')!;
      ctx.drawImage(src, 0, 0);

      const filter = state.filter;

      switch (tool) {
        case 'enhance': {
          ctx.filter = `brightness(${filter.brightness + 105}%) contrast(${filter.contrast + 112}%) saturate(${filter.saturation + 108}%)`;
          ctx.drawImage(src, 0, 0);
          ctx.filter = 'none';
          break;
        }
        case 'color-adjust': {
          ctx.filter = `saturate(${filter.saturation + 100}%) sepia(${filter.sepia}%)`;
          ctx.drawImage(src, 0, 0);
          ctx.filter = 'none';
          break;
        }
        case 'remove-background': {
          const img = await loadImage(state.original.file);
          const data = ctx.getImageData(0, 0, out.width, out.height);
          const px = data.data;
          for (let i = 0; i < px.length; i += 4) {
            const r = px[i];
            const g = px[i + 1];
            const b = px[i + 2];
            const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
            const isBackground =
              brightness > 195 ||
              (Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && brightness > 95);
            if (isBackground) px[i + 3] = 0;
          }
          ctx.putImageData(data, 0, 0);
          void img;
          break;
        }
        case 'license-blur': {
          const w = out.width;
          const h = out.height;
          const region = { x: w * 0.36, y: h * 0.72, width: w * 0.28, height: h * 0.1 };
          const regionData = ctx.getImageData(
            region.x,
            region.y,
            region.width,
            region.height
          );
          const tmp = createCanvas(region.width, region.height);
          tmp.getContext('2d')!.putImageData(regionData, 0, 0);
          ctx.save();
          ctx.filter = 'blur(6px)';
          ctx.drawImage(tmp, region.x, region.y);
          ctx.restore();
          break;
        }
        case 'shadow': {
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.filter = 'blur(18px)';
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.ellipse(
            out.width / 2,
            out.height * 0.86,
            out.width * 0.34,
            out.height * 0.045,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
          break;
        }
        case 'glass-tint': {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = 'rgba(30, 45, 70, 0.22)';
          ctx.fillRect(0, out.height * 0.3, out.width, out.height * 0.3);
          ctx.restore();
          break;
        }
        case 'background': {
          const bg = createCanvas(out.width, out.height);
          const bctx = bg.getContext('2d')!;
          const grad = bctx.createLinearGradient(0, 0, 0, bg.height);
          grad.addColorStop(0, '#f8fafc');
          grad.addColorStop(1, '#cbd5e1');
          bctx.fillStyle = grad;
          bctx.fillRect(0, 0, bg.width, bg.height);
          bctx.drawImage(out, 0, 0);
          ctx.clearRect(0, 0, out.width, out.height);
          ctx.drawImage(bg, 0, 0);
          break;
        }
        case 'watermark': {
          ctx.save();
          ctx.globalAlpha = 0.6;
          ctx.font = `${Math.round(out.width * 0.045)}px sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'right';
          ctx.shadowColor = 'rgba(0,0,0,0.6)';
          ctx.shadowBlur = 6;
          ctx.fillText('MSHKUR', out.width - out.width * 0.04, out.height - out.height * 0.04);
          ctx.restore();
          break;
        }
      }

      const blob = await imageToBlob(out, 'image/png');
      const preview = URL.createObjectURL(blob);
      const newProcessed: ProcessedImage = {
        id: `proc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        parentId: state.original.id,
        version: state.processed.length + 1,
        blob,
        preview,
        label: TOOL_LABELS[tool],
        tool,
      };

      setState(prev => ({
        ...prev,
        processed: [...prev.processed, newProcessed],
        history: [...prev.history, prev.processed],
        activeTool: null,
        isProcessing: false,
      }));
    },
    [state.original, state.filter, state.processed.length]
  );

  const reset = useCallback(() => {
    state.processed.forEach(p => URL.revokeObjectURL(p.preview));
    sourceCanvasRef.current = null;
    setState({
      original: null,
      processed: [],
      activeTool: null,
      isProcessing: false,
      filter: { ...DEFAULT_FILTER },
      history: [],
    });
  }, [state.processed]);

  return { state, loadImage, processImage, reset, setFilter };
}
