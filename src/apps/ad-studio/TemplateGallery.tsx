import { useState } from 'react';
import { Check, X, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';

type TemplateId = 'modern' | 'classic' | 'minimal';
type Props = {
  imageUrl?: string;
  title: string;
  description: string;
  selectedTemplate: TemplateId;
  onSelect: (template: TemplateId) => void;
  isAr: boolean;
};

const templates: { id: TemplateId; ar: string; en: string; mood: string }[] = [
  { id: 'modern', ar: 'عصري', en: 'Modern', mood: 'from-sky-100 via-white to-indigo-100' },
  { id: 'classic', ar: 'كلاسيكي', en: 'Classic', mood: 'from-amber-100 via-stone-50 to-orange-100' },
  { id: 'minimal', ar: 'بسيط', en: 'Minimal', mood: 'from-slate-100 via-white to-slate-200' },
];

export function TemplateGallery({ imageUrl, title, description, selectedTemplate, onSelect, isAr }: Props) {
  const [size, setSize] = useState<1 | 2 | 3>(2);
  const [opened, setOpened] = useState<TemplateId | null>(null);
  const active = templates.find(item => item.id === (opened || selectedTemplate)) || templates[0];
  const label = (item: typeof templates[number]) => isAr ? item.ar : item.en;
  const choose = (id: TemplateId) => { onSelect(id); setOpened(null); };

  const sample = (item: typeof templates[number], large = false) => (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${item.mood} ${large ? 'min-h-[360px]' : 'min-h-[190px]'}`}>
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 text-[10px] font-semibold tracking-wide text-slate-500">
        <span>MSHKUR • AUTO</span><span>01 / 03</span>
      </div>
      {imageUrl ? <img src={imageUrl} alt={isAr ? 'صورة السيارة في القالب' : 'Vehicle in ad template'} className={`absolute inset-x-0 top-9 w-full object-cover ${large ? 'h-52' : 'h-24'}`} /> : (
        <div className={`absolute inset-x-0 top-9 flex items-center justify-center bg-slate-200/70 ${large ? 'h-52' : 'h-24'}`}>
          <span className="text-xs text-slate-500">{isAr ? 'صورة السيارة' : 'Vehicle photo'}</span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3 text-slate-900">
        <div className="mb-1 inline-flex rounded-full bg-slate-900 px-2 py-1 text-[9px] font-bold text-white">{label(item)}</div>
        <div className="line-clamp-1 text-sm font-black">{title || (isAr ? 'عنوان إعلان السيارة' : 'Vehicle listing headline')}</div>
        <div className="mt-1 line-clamp-2 text-[10px] text-slate-600">{description || (isAr ? 'تفاصيل السيارة تظهر هنا بعد إدخال البيانات' : 'Vehicle details appear here after entering data')}</div>
        <div className="mt-2 flex items-center justify-between border-t border-slate-300/70 pt-2 text-[10px] font-bold"><span>{isAr ? 'تواصل الآن' : 'CONTACT NOW'}</span><span>•••</span></div>
      </div>
    </div>
  );

  return (
    <section className="space-y-4" aria-label={isAr ? 'مكتبة قوالب الإعلان' : 'Ad template library'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-surface-900 dark:text-white">{isAr ? 'اختر قالب إعلان' : 'Choose an ad template'}</h3>
          <p className="text-xs text-surface-500">{isAr ? 'افتح المثال لمعاينته بالحجم الكامل ثم اختره' : 'Open a sample to preview it full size, then choose it'}</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-surface-100 p-1 dark:bg-surface-800" role="group" aria-label={isAr ? 'حجم عرض القوالب' : 'Template display size'}>
          {([1, 2, 3] as const).map(value => (
            <button key={value} type="button" onClick={() => setSize(value)} aria-pressed={size === value}
              className={`min-h-9 min-w-9 rounded-lg text-sm font-bold ${size === value ? 'bg-white text-brand-700 shadow-sm dark:bg-surface-700 dark:text-white' : 'text-surface-500'}`}>{value}</button>
          ))}
        </div>
      </div>

      <div className={`grid gap-3 ${size === 1 ? 'grid-cols-1' : size === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {templates.map(item => (
          <button key={item.id} type="button" onClick={() => setOpened(item.id)}
            aria-label={isAr ? `معاينة قالب ${item.ar}` : `Preview ${item.en} template`}
            className={`group min-w-0 rounded-2xl text-start transition duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${selectedTemplate === item.id ? 'ring-2 ring-brand-500 ring-offset-2' : ''}`}>
            {sample(item)}
            <span className="mt-2 flex items-center justify-between gap-2 px-1 text-xs font-semibold text-surface-800 dark:text-surface-100">
              <span>{label(item)}</span>{selectedTemplate === item.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Maximize2 className="h-4 w-4 text-surface-400" />}
            </span>
          </button>
        ))}
      </div>

      {opened && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={isAr ? 'معاينة القالب' : 'Template preview'} onClick={() => setOpened(null)}>
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white p-4 shadow-2xl dark:bg-surface-900" onClick={event => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div><h3 className="font-bold text-surface-900 dark:text-white">{isAr ? 'معاينة القالب' : 'Template preview'}</h3><p className="text-xs text-surface-500">{label(active)}</p></div>
              <button type="button" onClick={() => setOpened(null)} className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-white" aria-label={isAr ? 'إغلاق' : 'Close'}><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-2xl">{sample(active, true)}</div>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setOpened(null)} className="min-h-12 flex-1 rounded-xl border border-surface-200 font-semibold text-surface-700 dark:border-surface-700 dark:text-white">{isAr ? 'إغلاق' : 'Close'}</button>
              <button type="button" onClick={() => choose(active.id)} className="min-h-12 flex-1 rounded-xl bg-brand-600 font-semibold text-white">{isAr ? 'اختيار القالب' : 'Choose template'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
