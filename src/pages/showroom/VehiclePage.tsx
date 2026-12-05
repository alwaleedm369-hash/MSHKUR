import { useAppState } from '@/core/store';
import { cn, generateId } from '@/lib/utils';
import type { Vehicle } from '@/core/types';
import { ArrowLeft, Camera, Ruler, Fuel, Settings, Calendar, Share2, FileText } from 'lucide-react';

interface VehiclePageProps {
  vehicle: Vehicle;
}

const STATUS_COLORS: Record<Vehicle['status'], string> = {
  available: 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400',
  reserved: 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400',
  sold: 'bg-error-100 text-error-700 dark:bg-error-900/30 dark:text-error-400',
};

export default function VehiclePage({ vehicle }: VehiclePageProps) {
  const { dispatch } = useAppState();

  const handlePrepareForSale = () => {
    dispatch({
      type: 'audit',
      entry: {
        id: generateId('audit'),
        at: Date.now(),
        actor: 'user',
        action: 'vehicle.prepare_for_sale',
        target: vehicle.id,
        result: 'ok',
        detail: `جاهز للبيع: ${vehicle.name}`,
      },
    });
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <button
          onClick={() => window.history.back()}
          className="rounded-lg p-2 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
          {vehicle.name}
        </h1>
        <button
          onClick={handlePrepareForSale}
          className="rounded-lg p-2 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
          aria-label="Prepare for sale"
        >
          <FileText className="h-5 w-5" />
        </button>
      </div>

      <div className="rounded-xl border p-4 border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="aspect-4-3 w-full rounded-lg bg-surface-100 dark:bg-ink-800 flex items-center justify-center">
              {vehicle.images.length > 0 ? (
                <img
                  src={vehicle.images[0]}
                  alt={vehicle.name}
                  className="h-full w-full object-cover rounded-lg"
                />
              ) : (
                <Camera className="h-8 w-8 text-surface-400 dark:text-surface-500" />
              )}
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div>
              <div className="text-2xl font-bold text-ink-850 dark:text-ink-100">
                {vehicle.price.toLocaleString()} {vehicle.currency}
              </div>
              <span
                className={cn(
                  'mt-1 inline-block px-2 py-0.5 text-xs font-medium rounded-full',
                  STATUS_COLORS[vehicle.status]
                )}
              >
                {vehicle.status === 'available' && 'متوفر'}
                {vehicle.status === 'reserved' && 'محجوز'}
                {vehicle.status === 'sold' && 'مباع'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-surface-400 dark:text-surface-500" />
                <div>
                  <span className="text-surface-600 dark:text-surface-400 block">السنة</span>
                  <span className="text-ink-850 dark:text-ink-100">{vehicle.year}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-surface-400 dark:text-surface-500" />
                <div>
                  <span className="text-surface-600 dark:text-surface-400 block">الكيلومترات</span>
                  <span className="text-ink-850 dark:text-ink-100">
                    {vehicle.mileage?.toLocaleString() || '0'} كم
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Fuel className="h-4 w-4 text-surface-400 dark:text-surface-500" />
                <div>
                  <span className="text-surface-600 dark:text-surface-400 block">الوقود</span>
                  <span className="text-ink-850 dark:text-ink-100">{getFuelLabel(vehicle.fuel)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-surface-400 dark:text-surface-500" />
                <div>
                  <span className="text-surface-600 dark:text-surface-400 block">النقل</span>
                  <span className="text-ink-850 dark:text-ink-100">{vehicle.transmission}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border p-4 border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850">
        <h3 className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">المواصفات</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-xs text-surface-600 dark:text-surface-400">نوع الجسم</span>
            <p className="text-ink-850 dark:text-ink-100">{vehicle.bodyType}</p>
          </div>
          <div>
            <span className="text-xs text-surface-600 dark:text-surface-400">اللون</span>
            <p className="text-ink-850 dark:text-ink-100">{vehicle.color}</p>
          </div>
          {vehicle.plate && (
            <>
              <div>
                <span className="text-xs text-surface-600 dark:text-surface-400">اللوحة</span>
                <p className="text-ink-850 dark:text-ink-100">{vehicle.plate}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border p-4 border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850">
        <h3 className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">الإجراءات</h3>
        <button
          onClick={() => {
            // TODO: Share functionality
          }}
          className="flex w-full items-center gap-2 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-800 py-2 px-3 text-sm text-ink-850 dark:text-ink-100 hover:bg-surface-100 dark:hover:bg-ink-800"
        >
          <Share2 className="h-4 w-4" />
          مشاركة
        </button>
      </div>
    </div>
  );
}

function getFuelLabel(fuel: Vehicle['fuel']): string {
  const labels: Record<Vehicle['fuel'], string> = {
    petrol: 'بنزين',
    diesel: 'ديزل',
    hybrid: 'هجين',
    electric: 'كهربائي',
  };
  return labels[fuel];
}