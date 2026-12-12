import { useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent, type CSSProperties } from 'react';
import { Download, ImagePlus, CarFront, X, Scan, Sun, Layers3, RefreshCw, Check } from 'lucide-react';
import { removeBackgroundOnly, refineCutoutMatte } from './mshkurImageEngine';

type Region = { x: number; y: number; w: number; h: number };
type PhotoItem = {
  id: string; file: File; originalUrl: string; outputBlob?: Blob; outputUrl?: string;
  status: 'queued' | 'processing' | 'ready' | 'failed'; error?: string;
  plateRegion?: Region; glassRegion?: Region;
  outputSettingsKey?: string; approved?: boolean;
};
type BackgroundMode = 'white' | 'transparent' | 'custom';
type SelectionMode = 'plate' | 'glass' | null;

const CANVAS = { width: 1600, height: 1200 };
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_PHOTOS = 12;

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('تعذرت قراءة الصورة الناتجة.')); };
    image.src = url;
  });
}

function findAlphaBounds(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('تعذر تهيئة مساحة معالجة الصورة.');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 16) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX < minX || maxY < minY) throw new Error('لم يتم العثور على جسم واضح في الصورة. جرّب صورة أخرى.');
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function blurRegion(ctx: CanvasRenderingContext2D, rect: { x: number; y: number; w: number; h: number }, strength: number) {
  const x = Math.max(0, Math.floor(rect.x)), y = Math.max(0, Math.floor(rect.y));
  const w = Math.min(ctx.canvas.width - x, Math.ceil(rect.w)), h = Math.min(ctx.canvas.height - y, Math.ceil(rect.h));
  if (w < 2 || h < 2) return;
  const pad = Math.max(4, Math.ceil(strength * 2));
  const sx = Math.max(0, x - pad), sy = Math.max(0, y - pad);
  const sw = Math.min(ctx.canvas.width - sx, w + (x - sx) + pad);
  const sh = Math.min(ctx.canvas.height - sy, h + (y - sy) + pad);
  const patch = document.createElement('canvas');
  patch.width = sw; patch.height = sh;
  const pctx = patch.getContext('2d');
  if (!pctx) return;
  pctx.drawImage(ctx.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.filter = `blur(${Math.max(2, strength)}px)`;
  ctx.drawImage(patch, sx, sy, sw, sh);
  ctx.restore();
}

async function composeVehicle(
  cutout: Blob,
  settings: {
    background: BackgroundMode; customBackground?: Blob; shadow: boolean; shadowStrength: number;
    brightness: number; contrast: number; placement: 'grounded' | 'centered';
    plateRegion?: Region; glassRegion?: Region; glassColor: string; glassStrength: number; plateBlur: number;
  }
): Promise<Blob> {
  const car = await loadImage(cutout);
  const bounds = findAlphaBounds(car);
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS.width; canvas.height = CANVAS.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('تعذر إنشاء لوحة الإخراج.');

  if (settings.background === 'white') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (settings.background === 'custom' && settings.customBackground) {
    const bg = await loadImage(settings.customBackground);
    ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  }

  const scale = Math.min((canvas.width * 0.86) / bounds.width, (canvas.height * 0.74) / bounds.height);
  const dw = bounds.width * scale, dh = bounds.height * scale;
  const dx = (canvas.width - dw) / 2;
  const baseline = canvas.height * 0.86;
  const dy = settings.placement === 'grounded' ? baseline - dh : (canvas.height - dh) / 2;
  const mapRegion = (region?: Region) => region ? ({
    x: dx + (region.x * car.naturalWidth - bounds.x) * scale,
    y: dy + (region.y * car.naturalHeight - bounds.y) * scale,
    w: region.w * car.naturalWidth * scale,
    h: region.h * car.naturalHeight * scale,
  }) : null;

  if (settings.shadow) {
    const cx = dx + dw * 0.5, cy = dy + dh * 0.955;
    const gradient = ctx.createRadialGradient(cx, cy, 2, cx, cy, dw * 0.42);
    gradient.addColorStop(0, `rgba(15, 18, 22, ${0.48 * settings.shadowStrength})`);
    gradient.addColorStop(0.58, `rgba(15, 18, 22, ${0.17 * settings.shadowStrength})`);
    gradient.addColorStop(1, 'rgba(15, 18, 22, 0)');
    ctx.save(); ctx.fillStyle = gradient; ctx.beginPath();
    ctx.ellipse(cx, cy, dw * 0.42, Math.max(10, dh * 0.045), 0, 0, Math.PI * 2);
    ctx.fill(); ctx.restore();
  }

  ctx.save();
  ctx.filter = `brightness(${100 + settings.brightness}%) contrast(${settings.contrast}%)`;
  ctx.drawImage(car, bounds.x, bounds.y, bounds.width, bounds.height, dx, dy, dw, dh);
  ctx.restore();

  const glass = mapRegion(settings.glassRegion);
  if (glass && settings.glassStrength > 0) {
    ctx.save(); ctx.globalAlpha = settings.glassStrength / 100;
    ctx.fillStyle = settings.glassColor; ctx.fillRect(glass.x, glass.y, glass.w, glass.h); ctx.restore();
  }
  const plate = mapRegion(settings.plateRegion);
  if (plate) blurRegion(ctx, plate, settings.plateBlur);

  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('تعذر تصدير الصورة.')), 'image/png'));
}

const panel: CSSProperties = { background: '#fff', border: '1px solid #e7e9ec', borderRadius: 18, padding: 16 };
const button: CSSProperties = { border: '1px solid #d9dde3', borderRadius: 12, padding: '10px 14px', background: '#fff', color: '#20242b', fontWeight: 650, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const primary: CSSProperties = { ...button, background: '#171a20', color: '#fff', borderColor: '#171a20' };

export default function VehicleBatchStudio({ onLogout }: { onLogout: () => void }) {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [background, setBackground] = useState<BackgroundMode>('white');
  const [customBackground, setCustomBackground] = useState<Blob>();
  const [customBackgroundUrl, setCustomBackgroundUrl] = useState('');
  const [shadow, setShadow] = useState(true);
  const [shadowStrength, setShadowStrength] = useState(0.55);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(100);
  const [placement, setPlacement] = useState<'grounded' | 'centered'>('grounded');
  const [glassColor, setGlassColor] = useState('#172638');
  const [glassStrength, setGlassStrength] = useState(18);
  const [plateBlur, setPlateBlur] = useState(14);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>(null);
  const [showOutput, setShowOutput] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragRect, setDragRect] = useState<Region | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, label: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const imageRef = useRef<HTMLImageElement>(null);
  const photosRef = useRef<PhotoItem[]>([]);
  const customBackgroundUrlRef = useRef('');
  const activePhoto = photos.find(photo => photo.id === activeId) ?? photos[0] ?? null;

  function getSettingsKey(photo: PhotoItem): string {
    return JSON.stringify({
      background, customBackgroundUrl, shadow, shadowStrength, brightness, contrast, placement,
      plateRegion: photo.plateRegion ?? null, glassRegion: photo.glassRegion ?? null,
      glassColor, glassStrength, plateBlur,
    });
  }
  function isOutputCurrent(photo: PhotoItem): boolean {
    return photo.status === 'ready' && Boolean(photo.outputUrl) && photo.outputSettingsKey === getSettingsKey(photo);
  }
  const readyCount = photos.filter(photo => isOutputCurrent(photo)).length;
  const approvedCount = photos.filter(photo => isOutputCurrent(photo) && photo.approved === true).length;

  photosRef.current = photos;
  customBackgroundUrlRef.current = customBackgroundUrl;

  useEffect(() => () => {
    photosRef.current.forEach(photo => {
      URL.revokeObjectURL(photo.originalUrl);
      if (photo.outputUrl) URL.revokeObjectURL(photo.outputUrl);
    });
    if (customBackgroundUrlRef.current) URL.revokeObjectURL(customBackgroundUrlRef.current);
  }, []);

  const settingsSummary = useMemo(() => `${CANVAS.width} × ${CANVAS.height} · ${background === 'white' ? 'أبيض' : background === 'transparent' ? 'شفاف' : 'خلفية مخصصة'} · ${placement === 'grounded' ? 'محاذاة أرضية' : 'توسيط'}`, [background, placement]);

  function importFiles(event: ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files ?? []);
    const valid = incoming.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= MAX_FILE_SIZE);
    const room = Math.max(0, MAX_PHOTOS - photos.length);
    const accepted = valid.slice(0, room);
    const added = accepted.map(file => ({ id: crypto.randomUUID(), file, originalUrl: URL.createObjectURL(file), status: 'queued' as const }));
    setPhotos(current => [...current, ...added]);
    if (added.length) setActiveId(added[0].id); setShowOutput(false);
    if (incoming.length !== accepted.length) setNotice(`تمت إضافة ${added.length} صورة. الحد الأقصى 12 صورة، و20 ميجابايت للصورة بصيغ JPG وPNG وWebP.`);
    event.target.value = '';
  }

  function removePhoto(id: string) {
    const target = photos.find(photo => photo.id === id);
    if (target) { URL.revokeObjectURL(target.originalUrl); if (target.outputUrl) URL.revokeObjectURL(target.outputUrl); }
    setPhotos(current => current.filter(photo => photo.id !== id));
    if (activeId === id) setActiveId(photos.find(photo => photo.id !== id)?.id ?? null); setShowOutput(false);
  }

  function pointerPosition(event: PointerEvent<HTMLImageElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)), y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) };
  }

  function beginRegion(event: PointerEvent<HTMLImageElement>) {
    if (!selectionMode) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointerPosition(event);
    setDragStart(point); setDragRect({ x: point.x, y: point.y, w: 0, h: 0 });
  }

  function moveRegion(event: PointerEvent<HTMLImageElement>) {
    if (!selectionMode || !dragStart) return;
    const end = pointerPosition(event);
    setDragRect({ x: Math.min(dragStart.x, end.x), y: Math.min(dragStart.y, end.y), w: Math.abs(end.x - dragStart.x), h: Math.abs(end.y - dragStart.y) });
  }

  function finishRegion(event: PointerEvent<HTMLImageElement>) {
    if (!selectionMode || !dragStart || !activePhoto) return;
    const end = pointerPosition(event);
    const region = { x: Math.min(dragStart.x, end.x), y: Math.min(dragStart.y, end.y), w: Math.abs(end.x - dragStart.x), h: Math.abs(end.y - dragStart.y) };
    if (region.w > 0.004 && region.h > 0.004) {
      setPhotos(current => current.map(photo => photo.id !== activePhoto.id ? photo : selectionMode === 'plate' ? { ...photo, plateRegion: region } : { ...photo, glassRegion: region }));
      setNotice(selectionMode === 'plate' ? 'تم تحديد منطقة اللوحة لهذه الصورة.' : 'تم تحديد منطقة الزجاج لهذه الصورة.');
    }
    setDragStart(null); setDragRect(null); setSelectionMode(null);
  }

  async function processBatch() {
    if (!photos.length || busy) return;
    setBusy(true); setError(''); setNotice('');
    const queue = [...photos];
    setProgress({ done: 0, total: queue.length, label: 'تحميل محرك إزالة الخلفية المحلي…' });
    let done = 0;
    for (const photo of queue) {
      setProgress({ done, total: queue.length, label: `معالجة ${photo.file.name}` });
      setPhotos(current => current.map(item => { if (item.id !== photo.id) return item; if (item.outputUrl) URL.revokeObjectURL(item.outputUrl); return { ...item, outputBlob: undefined, outputUrl: undefined, status: 'processing', error: undefined }; }));
      try {
        const outputSettingsKey = getSettingsKey(photo);
        const cutout = await removeBackgroundOnly(photo.file, { model: 'lite', quality: 'quality' });
        const refined = await refineCutoutMatte(cutout);
        const outputBlob = await composeVehicle(refined, {
          background, customBackground, shadow, shadowStrength, brightness, contrast, placement,
          plateRegion: photo.plateRegion, glassRegion: photo.glassRegion, glassColor, glassStrength, plateBlur,
        });
        const outputUrl = URL.createObjectURL(outputBlob);
        setPhotos(current => current.map(item => {
          if (item.id !== photo.id) return item;
          if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
          return { ...item, outputBlob, outputUrl, status: 'ready', outputSettingsKey, approved: false };
        }));
        if (photo.id === activeId) setShowOutput(true);
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : 'تعذرت معالجة الصورة.';
        setPhotos(current => current.map(item => item.id === photo.id ? { ...item, status: 'failed', error: message } : item));
      }
      done += 1; setProgress({ done, total: queue.length, label: `اكتملت معالجة ${done} من ${queue.length}` });
    }
    setBusy(false);
    setNotice('انتهت المعالجة. راجع كل صورة قبل التنزيل، خصوصاً اللوحات والزجاج والحواف.');
  }

  function approveActivePhoto() {
    if (!activePhoto || !isOutputCurrent(activePhoto)) return;
    if (!showOutput) {
      setNotice('اعرض النتيجة أولاً، وقارنها بالأصل قبل اعتمادها.');
      return;
    }
    setPhotos(current => current.map(photo => photo.id === activePhoto.id ? { ...photo, approved: true } : photo));
    setNotice('تم اعتماد النتيجة الحالية للتنزيل.');
  }

  function download(photo: PhotoItem) {
    const outputUrl = photo.outputUrl;
    if (!outputUrl || !isOutputCurrent(photo) || !photo.approved) {
      setNotice('لا يمكن التنزيل قبل مراجعة النتيجة واعتمادها، أو بعد تغيير إعداداتها.');
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = outputUrl;
    anchor.download = photo.file.name.replace(/\.[^.]+$/, '') + (background === 'transparent' ? '-transparent.png' : '-studio.png');
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
  }

  function downloadAll() {
    const approved = photos.filter(photo => isOutputCurrent(photo) && photo.approved);
    if (!approved.length) {
      setNotice('لا توجد نتائج معتمدة للتنزيل. راجع كل صورة واعتمدها أولاً.');
      return;
    }
    approved.forEach((photo, index) => window.setTimeout(() => download(photo), index * 350));
  }

  function handleCustomBackground(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('اختر ملف صورة صالحاً للخلفية.'); return; }
    if (customBackgroundUrl) URL.revokeObjectURL(customBackgroundUrl);
    setCustomBackground(file); setCustomBackgroundUrl(URL.createObjectURL(file)); setBackground('custom');
  }

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#f4f5f6', color: '#171a20', padding: 'clamp(12px, 3vw, 28px)', fontFamily: 'inherit' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', display: 'grid', gap: 18 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div><div style={{ color: '#68717d', fontSize: 12, letterSpacing: 1 }}>PHOTO STUDIO · BATCH WORKFLOW</div><h1 style={{ fontSize: 'clamp(24px, 4vw, 38px)', margin: '5px 0' }}>استوديو صور السيارات</h1><p style={{ color: '#69717b', margin: 0 }}>معالجة محلية للصور، توحيد المقاس، ومراجعة كل نتيجة قبل التنزيل.</p></div>
          <label style={primary}><ImagePlus size={18}/> إضافة صور<input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={importFiles}/></label>
          <button type="button" style={button} onClick={onLogout}>تسجيل الخروج</button>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 18, alignItems: 'start' }}>
          <section style={{ display: 'grid', gap: 14 }}>
            <div style={{ ...panel, minHeight: 360 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}><strong>معاينة الصورة</strong><span style={{ color: '#75808c', fontSize: 12 }}>{activePhoto ? activePhoto.file.name : 'لم تختر صورة بعد'}</span></div>
              {activePhoto ? <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto', background: '#eef0f2', borderRadius: 12, overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 8, background: '#fff' }}><strong>{showOutput && activePhoto.outputUrl ? 'النتيجة' : 'الأصل'}</strong><button style={button} disabled={!activePhoto.outputUrl} onClick={() => setShowOutput(value => !value)}>{showOutput ? 'عرض الأصل' : 'عرض النتيجة'}</button></div><div style={{ position: 'relative' }}><img ref={imageRef} src={showOutput && activePhoto.outputUrl ? activePhoto.outputUrl : activePhoto.originalUrl} alt="معاينة صورة السيارة" onPointerDown={beginRegion} onPointerMove={moveRegion} onPointerUp={finishRegion} style={{ width: '100%', height: 'auto', display: 'block', cursor: selectionMode ? 'crosshair' : 'default', touchAction: 'none' }}/>
                {activePhoto.plateRegion && <div style={{ position: 'absolute', left: `${activePhoto.plateRegion.x * 100}%`, top: `${activePhoto.plateRegion.y * 100}%`, width: `${activePhoto.plateRegion.w * 100}%`, height: `${activePhoto.plateRegion.h * 100}%`, border: '2px solid #ef4444', background: '#ef444422', pointerEvents: 'none' }}/>}
                {activePhoto.glassRegion && <div style={{ position: 'absolute', left: `${activePhoto.glassRegion.x * 100}%`, top: `${activePhoto.glassRegion.y * 100}%`, width: `${activePhoto.glassRegion.w * 100}%`, height: `${activePhoto.glassRegion.h * 100}%`, border: '2px solid #0ea5e9', background: '#0ea5e922', pointerEvents: 'none' }}/>}
                {dragRect && <div style={{ position: 'absolute', left: `${dragRect.x * 100}%`, top: `${dragRect.y * 100}%`, width: `${dragRect.w * 100}%`, height: `${dragRect.h * 100}%`, border: '2px dashed #111827', pointerEvents: 'none' }}/>}</div>
              </div> : <div style={{ padding: 60, textAlign: 'center', color: '#7b8490' }}><CarFront size={42}/><p>أضف صور السيارات للبدء.</p></div>}
              {activePhoto?.outputUrl && !isOutputCurrent(activePhoto) && <p role="status" style={{ color: '#a16207', fontSize: 13 }}>تغيّرت الإعدادات بعد إنشاء هذه النتيجة. أعد المعالجة قبل اعتمادها أو تنزيلها.</p>}
              {activePhoto?.outputUrl && isOutputCurrent(activePhoto) && !activePhoto.approved && <p role="status" style={{ color: '#58616c', fontSize: 13 }}>راجع الأصل والنتيجة، ثم اعتمد الصورة قبل تنزيلها.</p>}
              {activePhoto && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {activePhoto.outputUrl && <button style={button} onClick={approveActivePhoto} disabled={!isOutputCurrent(activePhoto) || !showOutput || activePhoto.approved === true}><Check size={16}/> {activePhoto.approved && isOutputCurrent(activePhoto) ? 'معتمدة' : 'اعتماد للتنزيل'}</button>}
                <button style={button} onClick={() => { setShowOutput(false); setSelectionMode('plate'); }}><Scan size={16}/> تحديد اللوحة</button>
                <button style={button} onClick={() => { setShowOutput(false); setSelectionMode('glass'); }}><Layers3 size={16}/> تحديد الزجاج</button>
                <button style={button} onClick={() => setPhotos(current => current.map(p => p.id === activePhoto.id ? { ...p, plateRegion: undefined, glassRegion: undefined } : p))}><X size={16}/> مسح التحديدات</button>
                {selectionMode && <span style={{ alignSelf: 'center', color: '#a16207', fontSize: 13 }}>ارسم مستطيلاً فوق {selectionMode === 'plate' ? 'اللوحة' : 'منطقة الزجاج'} ثم ارفع إصبعك.</span>}
              </div>}
            </div>

            {photos.length > 0 && <div style={{ ...panel, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong>مجموعة الصور</strong><span style={{ color: '#6b7280', fontSize: 12 }}>{photos.length} / {MAX_PHOTOS} · {readyCount} جاهزة · {approvedCount} معتمدة</span></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(104px,1fr))', gap: 10 }}>
                {photos.map(photo => <div key={photo.id} style={{ border: activePhoto?.id === photo.id ? '2px solid #20252d' : '1px solid #e1e5e9', borderRadius: 12, padding: 6, background: '#fff' }}>
                  <button onClick={() => { setActiveId(photo.id); setShowOutput(Boolean(photo.outputUrl)); }} style={{ display: 'block', border: 0, background: 'transparent', padding: 0, width: '100%', cursor: 'pointer' }}><img src={photo.outputUrl || photo.originalUrl} alt="" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', borderRadius: 8, background: '#f1f2f4' }}/><small style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 5 }}>{photo.file.name}</small><small style={{ color: photo.status === 'failed' ? '#b91c1c' : photo.approved && isOutputCurrent(photo) ? '#15803d' : '#707986' }}>{photo.status === 'failed' ? 'فشلت' : !isOutputCurrent(photo) ? (photo.outputUrl ? 'إعادة معالجة' : photo.status === 'processing' ? 'تعالج…' : 'بانتظار المعالجة') : photo.approved ? 'معتمدة' : 'تحتاج مراجعة'}</small></button>
                  <button onClick={() => download(photo)} disabled={!isOutputCurrent(photo) || !photo.approved} style={{ ...button, width: '100%', marginTop: 6, padding: 6, fontSize: 12 }}><Download size={13}/> تنزيل</button>
                  <button onClick={() => removePhoto(photo.id)} disabled={busy} aria-label="حذف الصورة" style={{ border: 0, background: 'transparent', color: '#9ca3af', cursor: 'pointer', padding: 5 }}><X size={14}/></button>
                </div>)}
              </div>
            </div>}
          </section>

          <aside style={{ display: 'grid', gap: 14 }}>
            <section style={{ ...panel, display: 'grid', gap: 13 }}>
              <div><strong>إعدادات الإخراج الموحدة</strong><p style={{ color: '#7b8490', fontSize: 12, margin: '5px 0 0' }}>{settingsSummary}</p></div>
              <div><label style={{ display: 'block', fontSize: 13, fontWeight: 650, marginBottom: 7 }}>الخلفية</label><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
                {(['white','transparent','custom'] as BackgroundMode[]).map(mode => <button key={mode} onClick={() => setBackground(mode)} style={{ ...button, padding: 8, borderColor: background === mode ? '#171a20' : '#d9dde3', background: background === mode ? '#f1f2f4' : '#fff', fontSize: 12 }}>{mode === 'white' ? 'أبيض' : mode === 'transparent' ? 'شفاف' : 'مخصصة'}</button>)}
              </div>{background === 'custom' && <label style={{ ...button, marginTop: 8, width: '100%' }}>اختيار خلفية<input hidden type="file" accept="image/*" onChange={handleCustomBackground}/></label>}</div>
              <div><label style={{ display: 'block', fontSize: 13, fontWeight: 650 }}>محاذاة السيارة</label><div style={{ display: 'flex', gap: 7, marginTop: 7 }}><button style={{ ...button, flex: 1, borderColor: placement === 'grounded' ? '#171a20' : '#d9dde3' }} onClick={() => setPlacement('grounded')}>على الأرض</button><button style={{ ...button, flex: 1, borderColor: placement === 'centered' ? '#171a20' : '#d9dde3' }} onClick={() => setPlacement('centered')}>توسيط</button></div></div>
              <div><label style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>الظل <input type="checkbox" checked={shadow} onChange={e => setShadow(e.target.checked)}/></label><input aria-label="قوة الظل" type="range" min="0" max="1" step=".05" value={shadowStrength} onChange={e => setShadowStrength(Number(e.target.value))} style={{ width: '100%' }}/></div>
              <div><label style={{ display: 'block', fontSize: 13 }}>السطوع {brightness}</label><input type="range" min="-25" max="25" value={brightness} onChange={e => setBrightness(Number(e.target.value))} style={{ width: '100%' }}/></div>
              <div><label style={{ display: 'block', fontSize: 13 }}>التباين {contrast}%</label><input type="range" min="80" max="125" value={contrast} onChange={e => setContrast(Number(e.target.value))} style={{ width: '100%' }}/></div>
              <div style={{ borderTop: '1px solid #edf0f2', paddingTop: 12 }}><strong style={{ fontSize: 13 }}>تظليل الزجاج المحدد</strong><div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}><input type="color" value={glassColor} onChange={e => setGlassColor(e.target.value)}/><input type="range" min="0" max="65" value={glassStrength} onChange={e => setGlassStrength(Number(e.target.value))} style={{ flex: 1 }}/><span style={{ fontSize: 12 }}>{glassStrength}%</span></div></div>
              <div><label style={{ display: 'block', fontSize: 13 }}>قوة طمس اللوحة {plateBlur}</label><input type="range" min="5" max="24" value={plateBlur} onChange={e => setPlateBlur(Number(e.target.value))} style={{ width: '100%' }}/></div>
              <button disabled={!photos.length || busy || (background === 'custom' && !customBackground)} onClick={processBatch} style={{ ...primary, opacity: !photos.length || busy || (background === 'custom' && !customBackground) ? .5 : 1 }}><WandSparklesIcon/> {busy ? 'جارٍ المعالجة…' : 'معالجة كل الصور'}</button>
              {busy && <div><div style={{ height: 7, borderRadius: 9, background: '#eceff2', overflow: 'hidden' }}><div style={{ width: progress.total ? `${(progress.done / progress.total) * 100}%` : '4%', height: '100%', background: '#303843' }}/></div><small style={{ color: '#68717d' }}>{progress.label}</small></div>}
              {error && <p role="alert" style={{ color: '#b91c1c', fontSize: 13 }}>{error}</p>}
              {notice && <p role="status" style={{ color: '#58616c', fontSize: 13 }}>{notice}</p>}
            </section>
            <section style={{ ...panel, display: 'grid', gap: 10 }}><strong>التصدير</strong><p style={{ margin: 0, color: '#737c87', fontSize: 12 }}>PNG يحافظ على الشفافية عند اختيار الخلفية الشفافة. كل الصور تستخدم لوحة موحدة 1600 × 1200.</p><button style={button} disabled={!approvedCount} onClick={downloadAll}><Download size={16}/> تنزيل النتائج المعتمدة ({approvedCount})</button><button style={button} disabled={busy} onClick={() => { setPhotos(current => current.map(p => ({ ...p, status: 'queued' }))); setNotice('تم تحديد المجموعة لإعادة المعالجة بالإعدادات الحالية.'); }}><RefreshCw size={15}/> إعادة معالجة المجموعة</button></section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function WandSparklesIcon() { return <Sun size={18}/>; }
