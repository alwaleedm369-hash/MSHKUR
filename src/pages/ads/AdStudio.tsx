import { useState, useCallback } from 'react';
import { useI18n } from '@/core/i18n';
import { useAppState } from '@/core/store';
import { cn, generateId } from '@/lib/utils';
import type { Vehicle, Project } from '@/core/types';
import { Copy, Save, Share2 } from 'lucide-react';

type AspectRatio = 'square' | 'portrait' | 'landscape';

export default function AdStudio() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('square');
  const [headline, setHeadline] = useState('اكتشف الرائيات الجديدة');
  const [selectedGradients, setSelectedGradients] = useState('gradient-sunset');
  const [generatedCopy, setGeneratedCopy] = useState('');
  const [selectedFormats, setSelectedFormats] = useState<
    ('png' | 'jpeg' | 'webp' | 'mp4')[]
  >([]);

  const aspectRatios: Record<AspectRatio, number> = {
    square: 1,
    portrait: 9 / 16,
    landscape: 16 / 9,
  };

  const gradients = [
    { id: 'gradient-sunset', name: 'شروق الشمس', css: 'linear-gradient(135deg, #ff6b6b 0%, #f7931e 100%)' },
    { id: 'gradient-desert', name: 'الصحراء', css: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { id: 'gradient-ocean', name: 'المحيط', css: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
    { id: 'gradient-dusk', name: 'غسق', css: 'linear-gradient(135deg, #1e293b 0%, #64748b 100%)' },
  ];

  const formatPrice = useCallback((price: number, currency: string) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(price);
  }, []);

  const handleVehicleChange = useCallback((vehicleId: string) => {
    const vehicle = state.vehicles.find(v => v.id === vehicleId) || null;
    setSelectedVehicle(vehicle);
    if (vehicle) {
      setHeadline(`${vehicle.name} - ${formatPrice(vehicle.price, vehicle.currency)}`);
    }
  }, [state.vehicles, formatPrice]);

  const handleGenerateCopy = useCallback(() => {
    if (!selectedVehicle) return;
    const { name, year, price, currency, mileage, transmission, fuel } = selectedVehicle;
    const formattedPrice = formatPrice(price, currency);
    const mileageStr = mileage ? `${mileage} كلم` : 'جديد';
    const transmissionStr = transmission === 'automatic' ? 'أوتوماتيك' : 'يدوي';
    const fuelStr = {
      petrol: 'بترول',
      diesel: 'ديزل',
      hybrid: 'هجين',
      electric: 'كهربائي',
    }[fuel];

    const copy = `(${name} ${year})

${formattedPrice} فقط!

سيارة ${fuelStr} ${transmissionStr} بمسافة ${mileageStr}.

الحالة: ${selectedVehicle.status === 'available' ? 'متوفر' : selectedVehicle.status === 'reserved' ? 'محجوز' : 'مباع'}

${selectedVehicle.bodyType} ${selectedVehicle.color}
اللوحة: ${selectedVehicle.plate || 'غير متوفر'}

للحصول على تفاصيل إضافية أو للفحص، تحدث مع فريقنا.`;

    setGeneratedCopy(copy);
  }, [selectedVehicle, formatPrice]);

  const handleCopy = useCallback(async () => {
    if (generatedCopy) {
      await navigator.clipboard.writeText(generatedCopy);
    }
  }, [generatedCopy]);

  const handleToggleFormat = useCallback((format: 'png' | 'jpeg' | 'webp' | 'mp4') => {
    setSelectedFormats(prev => {
      if (prev.includes(format)) {
        return prev.filter(f => f !== format);
      }
      return [...prev, format];
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedVehicle) return;

    const project: Project = {
      id: generateId('proj'),
      name: `${selectedVehicle.name} - ${t('ads.title')}`,
      kind: 'ad',
      vehicleId: selectedVehicle.id,
      imageIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    dispatch({ type: 'add-project', project });
    dispatch({
      type: 'audit',
      entry: {
        id: generateId('audit'),
        at: Date.now(),
        actor: state.currentUserId,
        action: 'studio.ad.save',
        target: project.id,
        result: 'ok',
        detail: `حفظ مشروع إعلان للسيارة ${selectedVehicle.name}`,
      },
    });
  }, [selectedVehicle, dispatch, state.currentUserId, t]);

  const handlePublish = useCallback(() => {
    if (!selectedVehicle) return;

    const approval = {
      id: generateId('appr'),
      kind: 'publish' as const,
      title: `نشر إعلان: ${selectedVehicle.name}`,
      detail: `إعلان جاهز للنشر على قنوات التواصل`,
      recipient: 'Agent-Marketing',
      channel: 'WhatsApp Business, Instagram, Facebook',
      payload: JSON.stringify({
        vehicleId: selectedVehicle.id,
        vehicleName: selectedVehicle.name,
        price: selectedVehicle.price,
        currency: selectedVehicle.currency,
        headline,
        aspectRatio,
        gradients: selectedGradients,
        formats: selectedFormats,
      }, null, 2),
      purpose: 'نشر إعلان السيارة للعملاء المهتمين',
      requestedBy: state.currentUserId,
      createdAt: Date.now(),
      status: 'pending' as const,
    };

    dispatch({ type: 'add-approval', approval });
    dispatch({
      type: 'audit',
      entry: {
        id: generateId('audit'),
        at: Date.now(),
        actor: state.currentUserId,
        action: 'studio.ad.publish',
        target: approval.id,
        result: 'ok',
        detail: `طلب موافقة على النشر للسيارة ${selectedVehicle.name}`,
      },
    });
  }, [selectedVehicle, headline, aspectRatio, selectedGradients, selectedFormats, dispatch, state.currentUserId]);

  // Initialize selected vehicle if not set
  if (state.vehicles.length > 0 && !selectedVehicle) {
    setSelectedVehicle(state.vehicles[0]);
  }

  const gradientClass = selectedGradients;

  return (
    <div className="space-y-4 pb-24 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
          {t('ads.title')}
        </h1>
      </div>

      {/* Vehicle Selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          اختر السيارة
        </label>
        <select
          value={selectedVehicle?.id || ''}
          onChange={e => handleVehicleChange(e.target.value)}
          className={cn(
            'w-full rounded-xl border bg-white dark:bg-ink-800',
            'border-surface-200 dark:border-surface-700',
            'px-3 py-2 text-sm text-ink-850 dark:text-ink-100',
            'appearance-none',
            'focus:outline-none focus:ring-2 focus:ring-brand-500'
          )}
        >
          {state.vehicles.map(vehicle => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.name}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicle Spec Row */}
      {selectedVehicle && (
        <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-3">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-850 dark:text-ink-100">
                {selectedVehicle.name}
              </p>
              <p className="text-xs text-surface-600 dark:text-surface-400">
                {selectedVehicle.year} | {selectedVehicle.bodyType} | {selectedVehicle.color}
              </p>
            </div>
            <div className="text-xs">
              <span className="font-medium text-ink-850 dark:text-ink-100">
                {formatPrice(selectedVehicle.price, selectedVehicle.currency)}
              </span>
              <br />
              <span className="text-surface-600 dark:text-surface-400">
                {selectedVehicle.mileage ? `${selectedVehicle.mileage.toLocaleString()} كلم` : 'جديد'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Ad Format Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          صيغة الإعلان
        </label>
        <div className="flex gap-2">
          {(['square', 'portrait', 'landscape'] as AspectRatio[]).map(format => (
            <button
              key={format}
              onClick={() => setAspectRatio(format)}
              className={cn(
                'flex-1 rounded-xl px-3 py-2 text-sm font-medium transition-all',
                aspectRatio === format
                  ? 'bg-brand-600 text-white'
                  : 'border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 text-ink-850 dark:text-ink-100'
              )}
            >
              {{
                square: 'مربع',
                portrait: 'عمودي',
                landscape: 'أفقي',
              }[format]}
            </button>
          ))}
        </div>
      </div>

      {/* Preview Stage */}
      <div className="space-y-3">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          معرض الإعلان
        </label>
        <div
          className={cn(
            'relative mx-auto overflow-hidden rounded-2xl border',
            'border-surface-200 dark:border-surface-700',
            'bg-white dark:bg-ink-800'
          )}
          style={{
            aspectRatio: aspectRatios[aspectRatio],
            padding: '16px',
            background: gradients.find(g => g.id === gradientClass)?.css || '',
          }}
        >
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
                {selectedVehicle?.name || 'اختر سيارة'}
              </h3>
              <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">
                {selectedVehicle
                  ? formatPrice(selectedVehicle.price, selectedVehicle.currency)
                  : '-'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Headline */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          العنوان
        </label>
        <input
          type="text"
          value={headline}
          onChange={e => setHeadline(e.target.value)}
          placeholder="اكتب عنوان الإعلان..."
          className={cn(
            'w-full rounded-xl border bg-white dark:bg-ink-800',
            'border-surface-200 dark:border-surface-700',
            'px-3 py-2 text-sm text-ink-850 dark:text-ink-100',
            'focus:outline-none focus:ring-2 focus:ring-brand-500'
          )}
        />
      </div>

      {/* Background Gradient Presets */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          خلفية الإعلان
        </label>
        <div className="grid grid-cols-2 gap-2">
          {gradients.map(grad => (
            <button
              key={grad.id}
              onClick={() => setSelectedGradients(grad.id)}
              className={cn(
                'flex items-center gap-2 rounded-xl border p-2 text-xs transition-all',
                selectedGradients === grad.id
                  ? 'border-brand-500 bg-surface-50 dark:bg-brand-900/30'
                  : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800'
              )}
              style={{ background: grad.css }}
            >
              <div
                className={cn(
                  'h-4 w-4 rounded-full border',
                  selectedGradients === grad.id ? 'border-white' : 'border-surface-300'
                )}
              />
              <span
                className={cn(
                  selectedGradients === grad.id
                    ? 'text-ink-850 dark:text-ink-100'
                    : 'text-surface-600 dark:text-surface-400'
                )}
              >
                {grad.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Copy Generation */}
      <button
        onClick={handleGenerateCopy}
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-xl',
          'border border-surface-200 dark:border-surface-700',
          'bg-white dark:bg-ink-800 px-3 py-2 text-sm text-ink-850 dark:text-ink-100',
          'hover:bg-surface-100 dark:hover:bg-ink-800'
        )}
      >
        <Share2 className="h-4 w-4 text-brand-600" />
        توليد النص
      </button>

      {/* Generated Copy */}
      {generatedCopy && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
            النص المُولد
          </label>
          <div className="relative">
            <textarea
              value={generatedCopy}
              onChange={e => setGeneratedCopy(e.target.value)}
              rows={6}
              className={cn(
                'w-full rounded-xl border bg-white dark:bg-ink-800',
                'border-surface-200 dark:border-surface-700',
                'px-3 py-2 text-xs text-ink-850 dark:text-ink-100',
                'resize-y focus:outline-none focus:ring-2 focus:ring-brand-500',
                'font-mono'
              )}
            />
            <button
              onClick={handleCopy}
              className={cn(
                'absolute inset-y-0 pe-2 flex items-center',
                'text-surface-600 dark:text-surface-400 hover:text-ink-850 dark:hover:text-ink-100'
              )}
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Output Formats */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
          تنسيقات الإخراج
        </label>
        <div className="flex flex-wrap gap-2">
          {(['png', 'jpeg', 'webp', 'mp4'] as const).map(format => (
            <label key={format} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedFormats.includes(format)}
                onChange={() => handleToggleFormat(format)}
                className="h-4 w-4 rounded border border-surface-300 dark:border-surface-600"
              />
              <span className="text-xs text-ink-850 dark:text-ink-100 uppercase">
                {format.toUpperCase()}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={handleSave}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 rounded-xl',
            'bg-brand-600 hover:bg-brand-700',
            'px-4 py-2 text-sm font-medium text-white'
          )}
        >
          <Save className="h-4 w-4" />
          حفظ
        </button>
        <button
          onClick={handlePublish}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 rounded-xl',
            'border border-surface-200 dark:border-surface-700',
            'bg-white dark:bg-ink-800',
            'px-4 py-2 text-sm font-medium text-ink-850 dark:text-ink-100',
            'hover:bg-surface-100 dark:hover:bg-ink-800'
          )}
        >
          <Share2 className="h-4 w-4 text-brand-600" />
          نشر
        </button>
      </div>
    </div>
  );
}