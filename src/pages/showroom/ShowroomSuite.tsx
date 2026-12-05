import { useAppState } from '@/core/store';
import { cn, generateId } from '@/lib/utils';
import { Car, MapPin, Users, BarChart3, FileText, Edit3, Trash2, Plus, X } from 'lucide-react';
import { useState } from 'react';

const BODY_TYPES = ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van'];
const FUELS = ['petrol', 'diesel', 'hybrid', 'electric'];
const TRANSMISSIONS = ['automatic', 'manual'];
const STATUSES = ['available', 'reserved', 'sold'];

export default function ShowroomSuite() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [activeTab, setActiveTab] = useState<'inventory' | 'customers' | 'profile' | 'reports'>('inventory');
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [form, setForm] = useState({
    name: '',
    year: new Date().getFullYear(),
    price: '',
    mileage: '',
    transmission: 'automatic' as const,
    fuel: 'petrol' as const,
    bodyType: 'Sedan',
    color: 'White',
    status: 'available' as const,
  });

  const vehicleForForm = (vid: string) => state.vehicles.find(v => v.id === vid);

  const handleAddVehicle = () => {
    if (!form.name || !form.price) return;
    const newVehicle = {
      id: generateId('veh'),
      name: form.name,
      year: form.year,
      price: Number(form.price),
      currency: 'SAR',
      mileage: form.mileage ? Number(form.mileage) : undefined,
      transmission: form.transmission,
      fuel: form.fuel,
      bodyType: form.bodyType,
      color: form.color,
      status: form.status,
      images: [],
      showroomId: 'show-1',
      createdAt: Date.now(),
    };
    dispatch({ type: 'add-vehicle', vehicle: newVehicle });
    dispatch({
      type: 'audit',
      entry: {
        id: generateId('audit'),
        at: Date.now(),
        actor: state.currentUserId,
        action: 'vehicle.create',
        target: newVehicle.id,
        result: 'ok',
      },
    });
    setShowAddVehicle(false);
    setForm({
      name: '',
      year: new Date().getFullYear(),
      price: '',
      mileage: '',
      transmission: 'automatic',
      fuel: 'petrol',
      bodyType: 'Sedan',
      color: 'White',
      status: 'available',
    });
  };

  const renderInventory = () => {
    const [search, setSearch] = useState('');
    const filtered = state.vehicles.filter(
      v => v.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="ابحث عن سيارة..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            onClick={() => setShowAddVehicle(true)}
            className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {filtered.map(v => (
            <div key={v.id} className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-medium text-ink-850 dark:text-ink-100">{v.name}</h4>
                  <p className="text-xs text-surface-500 dark:text-surface-400">
                    {v.year} • {v.mileage?.toLocaleString()} كيلومتر
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <span className="rounded bg-surface-100 px-2 py-0.5 dark:bg-surface-800">
                      {v.transmission === 'automatic' ? 'أوتوماتيك' : 'يدوي'}
                    </span>
                    <span className="rounded bg-surface-100 px-2 py-0.5 dark:bg-surface-800">
                      {v.fuel}
                    </span>
                    <span className="rounded bg-surface-100 px-2 py-0.5 dark:bg-surface-800">
                      {v.bodyType}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    'text-xs rounded-full px-2 py-0.5 font-medium',
                    v.status === 'available'
                      ? 'bg-success-100 dark:bg-success-900 text-success-600'
                      : v.status === 'reserved'
                      ? 'bg-amber-100 dark:bg-amber-900 text-amber-600'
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
    );
  };

  const renderCustomers = () => {
    return (
      <div className="space-y-3">
        {state.customers.map(c => (
          <div key={c.id} className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-medium text-ink-850 dark:text-ink-100">{c.name}</h4>
                <p className="text-xs text-surface-500 dark:text-surface-400">{c.phone}</p>
                {c.email && <p className="text-xs text-surface-500 dark:text-surface-400">{c.email}</p>}
                {c.interestedVehicleId && (
                  <p className="text-xs text-surface-500 dark:text-surface-400">
                    مهتم بـ: {state.vehicles.find(v => v.id === c.interestedVehicleId)?.name}
                  </p>
                )}
              </div>
              <span className="text-xs text-surface-500 dark:text-surface-400">{c.source}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderProfile = () => {
    const s = state.showrooms[0];
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-surface-200 p-4 dark:border-surface-700">
          <h3 className="text-lg font-semibold text-ink-850 dark:text-ink-100 mb-2">{s.name}</h3>
          <div className="text-sm text-surface-600 dark:text-surface-400 space-y-1">
            <p>{s.city} • {s.district}</p>
            <p>هاتف: {s.phone}</p>
            <p>الموقع: ({s.lat}, {s.lng})</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700 text-center">
            <Car className="mx-auto h-6 w-6 text-brand-600 dark:text-brand-400 mb-1" />
            <p className="text-2xl font-bold text-ink-850 dark:text-ink-100">{s.vehicleIds.length}</p>
            <p className="text-xs text-surface-500 dark:text-surface-400">سيارات</p>
          </div>
          <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700 text-center">
            <Users className="mx-auto h-6 w-6 text-brand-600 dark:text-brand-400 mb-1" />
            <p className="text-2xl font-bold text-ink-850 dark:text-ink-100">{s.agentIds.length}</p>
            <p className="text-xs text-surface-500 dark:text-surface-400">وكلاء</p>
          </div>
        </div>
      </div>
    );
  };

  const renderReports = () => {
    const inventory = state.vehicles;
    const totalValue = state.vehicles.reduce((sum, v) => sum + v.price, 0);
    const availableCount = state.vehicles.filter(v => v.status === 'available').length;
    const reservedCount = state.vehicles.filter(v => v.status === 'reserved').length;
    const soldCount = state.vehicles.filter(v => v.status === 'sold').length;

    const byBodyType: Record<string, number> = {};
    state.vehicles.forEach(v => {
      byBodyType[v.bodyType] = (byBodyType[v.bodyType] || 0) + 1;
    });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <StatCard value={inventory.length} label="الإجمالي" />
          <StatCard value={totalValue.toLocaleString()} label="قيمة المخزون (ريال)" />
          <StatCard value={availableCount} label="متوفر" className="bg-success-50 dark:bg-success-900" />
          <StatCard value={reservedCount} label="محجوز" className="bg-amber-50 dark:bg-amber-900" />
          <StatCard value={soldCount} label="مباع" className="bg-surface-100 dark:bg-surface-800" />
          <StatCard value={state.customers.length} label="العملاء" />
        </div>

        <div className="rounded-xl border border-surface-200 p-4 dark:border-surface-700">
          <h4 className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">توزيع المخزون حسب النوع</h4>
          <div className="space-y-2">
            {Object.entries(byBodyType).map(([type, count]) => (
              <div key={type} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-surface-600 dark:text-surface-400">{type}</span>
                  <span className="text-surface-500 dark:text-surface-400">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-surface-200 dark:bg-surface-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${(count / inventory.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const StatCard = ({ value, label, className }: { value: string | number; label: string; className?: string }) => (
    <div className={cn('rounded-xl border p-3 text-center', className ?? 'border-surface-200 dark:border-surface-700')}>
      <p className="text-2xl font-bold text-ink-850 dark:text-ink-100">{value}</p>
      <p className="text-xs text-surface-500 dark:text-surface-400">{label}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['inventory', 'customers', 'profile', 'reports'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              'whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              activeTab === tab
                ? 'bg-brand-600 text-white'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
            )}
          >
            {t(`showroom.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' && renderInventory()}
      {activeTab === 'customers' && renderCustomers()}
      {activeTab === 'profile' && renderProfile()}
      {activeTab === 'reports' && renderReports()}

      {showAddVehicle && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50">
          <div className="w-full animate-sheet-up rounded-t-3xl bg-surface-50 max-h-[80vh] p-5 pb-8 dark:bg-ink-850 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-ink-850 dark:text-ink-100">إضافة سيارة</h4>
              <button onClick={() => setShowAddVehicle(false)} className="p-1.5 rounded-lg hover:bg-surface-200 dark:hover:bg-ink-800">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="اسم السيارة"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="السنة"
                  value={form.year}
                  onChange={e => setForm({ ...form, year: Number(e.target.value) })}
                  className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="السعر"
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
                />
              </div>
              <input
                type="number"
                placeholder="الكيلومترات"
                value={form.mileage}
                onChange={e => setForm({ ...form, mileage: e.target.value || undefined })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              />
              <select
                value={form.transmission}
                onChange={e => setForm({ ...form, transmission: e.target.value as any })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              >
                <option value="automatic">أوتوماتيك</option>
                <option value="manual">يدوي</option>
              </select>
              <select
                value={form.fuel}
                onChange={e => setForm({ ...form, fuel: e.target.value as any })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              >
                <option value="petrol">بنزين</option>
                <option value="diesel">ديزل</option>
                <option value="hybrid">هجين</option>
                <option value="electric">كهربائي</option>
              </select>
              <select
                value={form.bodyType}
                onChange={e => setForm({ ...form, bodyType: e.target.value })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              >
                {BODY_TYPES.map(bt => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
              <select
                value={form.color}
                onChange={e => setForm({ ...form, color: e.target.value })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              >
                <option value="White">أبيض</option>
                <option value="Black">أسود</option>
                <option value="Silver">فضي</option>
                <option value="Blue">أزرق</option>
                <option value="Red">أحمر</option>
              </select>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as any })}
                className="w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm"
              >
                <option value="available">متوفر</option>
                <option value="reserved">محجوز</option>
                <option value="sold">مباع</option>
              </select>
            </div>

            <button
              onClick={handleAddVehicle}
              className="mt-4 w-full rounded-xl bg-brand-600 py-3 text-sm font-medium text-white"
            >
              حفظ السيارة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}