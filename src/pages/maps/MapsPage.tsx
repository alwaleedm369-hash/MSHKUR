import { useI18n } from '@/core/i18n';
import { useAppState } from '@/core/store';
import { cn } from '@/lib/utils';
import { MapPin, Filter, Car, Users } from 'lucide-react';
import { useState } from 'react';

export default function MapsPage() {
  const { t } = useI18n();
  const { state } = useAppState();
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [view, setView] = useState<'map' | 'list'>('list');

  const filteredVehicles = state.vehicles.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
    if (selectedDistrict === 'all') return matchesSearch;
    const showroom = state.showrooms.find(s => s.id === v.showroomId);
    return matchesSearch && showroom?.district === selectedDistrict;
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setView('list')}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            view === 'list'
              ? 'bg-brand-600 text-white'
              : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
          )}
        >
          قائمة
        </button>
        <button
          onClick={() => setView('map')}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            view === 'map'
              ? 'bg-brand-600 text-white'
              : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
          )}
        >
          خريطة
        </button>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <input
            type="text"
            placeholder="ابحث عن سيارة أو معرض..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <button className="rounded-lg border border-surface-300 px-3 py-2 hover:bg-surface-100 dark:border-surface-600 dark:hover:bg-ink-800">
          <Filter className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-xl border border-surface-200 dark:border-surface-700">
        <div className="p-3 border-b border-surface-200 dark:border-surface-700">
          <h3 className="text-sm font-medium text-ink-850 dark:text-ink-100">المعارض</h3>
        </div>

        <div className="grid grid-cols-1 gap-3 p-3">
          {state.showrooms.map(sr => {
            const vehicles = state.vehicles.filter(v => v.showroomId === sr.id);
            return (
              <div key={sr.id} className="rounded-lg border border-surface-200 p-3 dark:border-surface-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-ink-850 dark:text-ink-100">{sr.name}</h4>
                    <p className="text-xs text-surface-500 dark:text-surface-400">
                      {sr.city} • {sr.district}
                    </p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">هاتف: {sr.phone}</p>
                  </div>
                  <MapPin className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                </div>
                <div className="mt-3 flex gap-4 text-xs text-surface-500 dark:text-surface-400">
                  <div className="flex items-center gap-1">
                    <Car className="h-3 w-3" />
                    <span>{vehicles.length} سيارات</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>وكلاء</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {filteredVehicles.length > 0 && (
        <div className="rounded-xl border border-surface-200 dark:border-surface-700">
          <div className="p-3 border-b border-surface-200 dark:border-surface-700">
            <h3 className="text-sm font-medium text-ink-850 dark:text-ink-100">السيارات المتوفرة</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 p-3">
            {filteredVehicles.map(v => (
              <div key={v.id} className="rounded-lg border border-surface-200 p-3 dark:border-surface-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-ink-850 dark:text-ink-100">{v.name}</h4>
                    <p className="text-xs text-surface-500 dark:text-surface-400">
                      {v.year} • {v.price.toLocaleString()} ريال
                    </p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">
                      {v.mileage?.toLocaleString()} كيلومتر • {v.transmission === 'automatic' ? 'أوتوماتيك' : 'يدوي'} • {v.fuel}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-xs rounded-full px-2 py-0.5 font-medium',
                      v.status === 'available'
                        ? 'bg-success-100 dark:bg-success-900 text-success-600'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-600'
                    )}
                  >
                    {v.status === 'available' ? 'متوفر' : v.status === 'reserved' ? 'محجوز' : 'مباع'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}