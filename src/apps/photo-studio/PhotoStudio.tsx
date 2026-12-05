import { useCallback, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  Sliders,
  Palette,
  Square,
  Contrast,
  Droplets,
  Layers,
  Type,
  X,
  Download,
  Share2,
  RotateCcw,
  Check,
} from 'lucide-react';
import { usePhotoStudio, type ProcessingTool } from '@/hooks/usePhotoStudio';
import { useI18n } from '@/core/i18n';
import { useAppState } from '@/core/store';
import { cn, downloadImage } from '@/lib/utils';

const TOOLS: { id: ProcessingTool; icon: typeof Sparkles; label: string }[] = [
  { id: 'enhance', icon: Sparkles, label: 'تحسين' },
  { id: 'color-adjust', icon: Palette, label: 'ألوان' },
  { id: 'license-blur', icon: Square, label: 'اللوحة' },
  { id: 'shadow', icon: Contrast, label: 'ظل' },
  { id: 'glass-tint', icon: Droplets, label: 'زجاج' },
  { id: 'background', icon: Layers, label: 'خلفية' },
  { id: 'remove-background', icon: ImageIcon, label: 'عزل' },
  { id: 'watermark', icon: Type, label: 'علامة' },
];

const SLIDERS = [
  { key: 'brightness' as const, label: 'السطوع' },
  { key: 'contrast' as const, label: 'التباين' },
  { key: 'saturation' as const, label: 'التشبع' },
];

export default function PhotoStudio() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const { state: studio, loadImage, processImage, reset, setFilter } = usePhotoStudio();
  const [activeTab, setActiveTab] = useState<ProcessingTool>('enhance');
  const [showSheet, setShowSheet] = useState(false);
  const [saved, setSaved] = useState(false);
  const [compareMode, setCompareMode] = useState<'split' | 'toggle'>('split');
  const [comparePos, setComparePos] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);

  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (file) loadImage(file);
    },
    [loadImage]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
  });

  const latest = studio.processed[studio.processed.length - 1];
  const displaySrc = latest?.preview ?? studio.original?.preview;

  const handleProcess = async () => {
    await processImage(activeTab);
  };

  const handleDownload = () => {
    if (!latest) return;
    const url = URL.createObjectURL(latest.blob);
    downloadImage(url, `mshkur-${latest.tool}.png`);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!latest) return;
    const url = URL.createObjectURL(latest.blob);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'MSHKUR',
          text: latest.label,
          files: [latest.blob],
        });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard?.writeText(url);
  };

  const handleSave = () => {
    if (!latest || !studio.original) return;
    dispatch({
      type: 'add-project',
      project: {
        id: `proj-${Date.now()}`,
        name: latest.label,
        kind: 'photo',
        imageIds: [latest.id],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    });
    dispatch({
      type: 'audit',
      entry: {
        id: `audit-${Date.now()}`,
        at: Date.now(),
        actor: state.currentUserId,
        action: 'studio.save',
        target: latest.id,
        result: 'ok',
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const handleReset = () => {
    reset();
    setActiveTab('enhance');
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
          {t('nav.photos')}
        </h1>
        {studio.original && (
          <button
            onClick={handleReset}
            className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-ink-800"
            aria-label={t('common.reset')}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      {!studio.original ? (
        <div
          {...getRootProps()}
          className={cn(
            'flex aspect-4-3 w-full max-w-[300px] mx-auto cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed transition-colors',
            isDragActive
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
              : 'border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-850'
          )}
        >
          <input {...getInputProps()} />
          <Upload className="h-10 w-10 text-surface-400 dark:text-surface-500" />
          <p className="text-center text-sm text-surface-600 dark:text-surface-400">
            {t('studio.upload')}
          </p>
        </div>
      ) : (
        <>
          <div
            ref={stageRef}
            className="relative mx-auto aspect-4-3 w-full max-w-[300px] overflow-hidden rounded-2xl bg-white dark:bg-ink-800"
          >
            <img src={displaySrc} alt="stage" className="h-full w-full object-contain" />

            {latest && compareMode === 'split' && (
              <>
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${comparePos}%` }}
                >
                  <img
                    src={studio.original.preview}
                    alt="original"
                    className="absolute inset-0 h-full w-full object-contain"
                    style={{ width: `${(100 / comparePos) * 100}%` }}
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/80"
                  style={{ left: `${comparePos}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comparePos}
                  onChange={e => setComparePos(Number(e.target.value))}
                  className="absolute inset-x-0 bottom-2 mx-auto w-[85%] accent-brand-500"
                  aria-label={t('common.compare')}
                />
              </>
            )}

            {studio.isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white">
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t('common.processing')}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleProcess}
            disabled={studio.isProcessing}
            className={cn(
              'mx-auto flex w-full max-w-[300px] items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium text-white transition-all',
              'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700',
              'disabled:opacity-50'
            )}
          >
            <Sparkles className="h-4 w-4" />
            {studio.isProcessing ? t('common.processing') : t('common.process')}
          </button>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {TOOLS.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'flex shrink-0 flex-col items-center gap-1 rounded-xl border px-3 py-2 text-[11px] transition-colors',
                  activeTab === id
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'border-surface-200 bg-surface-50 text-surface-600 dark:border-surface-700 dark:bg-ink-800 dark:text-surface-400'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'enhance' || activeTab === 'color-adjust' ? (
            <div className="space-y-3 rounded-xl border border-surface-200 p-4 dark:border-surface-700">
              {SLIDERS.map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-surface-600 dark:text-surface-400">{label}</span>
                    <span className="font-mono text-surface-500 dark:text-surface-400">
                      {studio.filter[key]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={studio.filter[key]}
                    onChange={e => setFilter({ [key]: Number(e.target.value) })}
                    className="w-full accent-brand-500"
                    aria-label={label}
                  />
                </div>
              ))}
            </div>
          ) : null}

          {studio.processed.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-surface-700 dark:text-surface-300">
                  {t('studio.results')}
                </h2>
                <button
                  onClick={() => setCompareMode(m => (m === 'split' ? 'toggle' : 'split'))}
                  className="text-xs text-brand-600 dark:text-brand-400"
                >
                  {t('common.compare')}
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {studio.processed.map(p => (
                  <div
                    key={p.id}
                    className="shrink-0 overflow-hidden rounded-lg border border-surface-200 dark:border-surface-700"
                  >
                    <img src={p.preview} alt={p.label} className="h-16 w-20 object-cover" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => setShowSheet(true)}
                  className="flex flex-col items-center gap-1 rounded-xl border border-surface-200 py-2 text-[11px] dark:border-surface-700"
                >
                  <Sliders className="h-4 w-4" />
                  {t('common.customize')}
                </button>
                <button
                  onClick={handleSave}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px]',
                    saved
                      ? 'border-success bg-success-50 text-success-600 dark:bg-success-500/10'
                      : 'border-surface-200 dark:border-surface-700'
                  )}
                >
                  {saved ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  {saved ? 'تم' : t('common.save')}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex flex-col items-center gap-1 rounded-xl border border-surface-200 py-2 text-[11px] dark:border-surface-700"
                >
                  <Download className="h-4 w-4" />
                  {t('common.download')}
                </button>
                <button
                  onClick={handleShare}
                  className="flex flex-col items-center gap-1 rounded-xl border border-surface-200 py-2 text-[11px] dark:border-surface-700"
                >
                  <Share2 className="h-4 w-4" />
                  {t('common.share')}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50"
          onClick={() => setShowSheet(false)}
        >
          <div
            className="w-full animate-sheet-up rounded-t-3xl bg-surface-50 p-5 pb-8 dark:bg-ink-850"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink-850 dark:text-ink-100">
                {t('common.customize')}
              </h3>
              <button
                onClick={() => setShowSheet(false)}
                className="rounded-lg p-1.5 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {SLIDERS.map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-surface-600 dark:text-surface-400">{label}</span>
                    <span className="font-mono text-surface-500 dark:text-surface-400">
                      {studio.filter[key]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={studio.filter[key]}
                    onChange={e => setFilter({ [key]: Number(e.target.value) })}
                    className="w-full accent-brand-500"
                    aria-label={label}
                  />
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setShowSheet(false);
                handleProcess();
              }}
              className="mt-5 w-full rounded-xl bg-brand-600 py-3 text-sm font-medium text-white"
            >
              {t('common.process')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
