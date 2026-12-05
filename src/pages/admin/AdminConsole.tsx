import { useAppState } from '@/core/store';
import { cn } from '@/lib/utils';
import { Shield, Users, BarChart3, Settings, Activity, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';

const QUOTA_LIMITS = {
  ai_requests: 100,
  images_generated: 50,
  campaigns: 10,
  approvals: 20,
};

export default function AdminConsole() {
  const { t } = useI18n();
  const { state } = useAppState();
  const [activeTab, setActiveTab] = useState<'overview' | 'quota' | 'audit' | 'errors'>('overview');

  const totalVehicles = state.vehicles.length;
  const availableVehicles = state.vehicles.filter(v => v.status === 'available').length;
  const totalCustomers = state.customers.length;
  const totalTasks = state.tasks.length;
  const pendingApprovals = state.approvals.filter(a => a.status === 'pending').length;
  const recentActivity = state.audit.slice(0, 10);

  const usagePercent = (current: number, total: number) => Math.min(100, (current / total) * 100);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['overview', 'quota', 'audit', 'errors'].map(tab => (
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
            {t(`admin.tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard
              icon={Shield}
              value={totalVehicles}
              label={t('admin.stats.vehicles')}
              color="brand"
            />
            <StatCard
              icon={Users}
              value={totalCustomers}
              label={t('admin.stats.customers')}
              color="sky"
            />
            <StatCard
              icon={BarChart3}
              value={totalTasks}
              label={t('admin.stats.tasks')}
              color="emerald"
            />
            <StatCard
              icon={AlertCircle}
              value={pendingApprovals}
              label={t('admin.stats.pending_approvals')}
              color="amber"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
              <h4 className="text-sm font-medium text-surface-600 dark:text-surface-400 mb-2">الوضع الحالي</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success-600" />
                  <span className="text-xs text-surface-500 dark:text-surface-400">النظام نشط</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success-600" />
                  <span className="text-xs text-surface-500 dark:text-surface-400">الوكلاء جميعهم جاهزون</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-brand-600" />
                  <span className="text-xs text-surface-500 dark:text-surface-400">الوضع الداكن مفعل</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
              <h4 className="text-sm font-medium text-surface-600 dark:text-surface-400 mb-2">المشاركون</h4>
              <div className="space-y-1 text-xs text-surface-500 dark:text-surface-400">
                <p>🧑 المالك: 1</p>
                <p>🤖 الوكلاء: {state.agents.length}</p>
                <p>👥 العملاء: {totalCustomers}</p>
                <p>📱 القنوات: {state.participants.filter(p => p.kind === 'channel').length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'quota' && (
        <div className="space-y-4">
          {Object.entries(QUOTA_LIMITS).map(([key, limit]) => {
            const usage = localStats[key as keyof typeof localStats];
            const percent = usagePercent(usage, limit);
            return (
              <div key={key} className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-sm font-medium text-ink-850 dark:text-ink-100">{t(`admin.quotas.${key}`)}</span>
                  <span className="text-xs text-surface-500 dark:text-surface-400">
                    {usage} / {limit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-200 dark:bg-surface-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-3">
          {recentActivity.length === 0 ? (
            <p className="text-xs text-surface-500 dark:text-surface-400">لا توجد نشاطات مسجلة</p>
          ) : (
            recentActivity.map(entry => (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-lg border border-surface-200 p-3 text-xs dark:border-surface-700"
              >
                <Settings className="h-4 w-4 flex-shrink-0 text-surface-400" />
                <div className="min-w-0">
                  <p className="text-surface-700 dark:text-surface-300 font-medium">{entry.actor}</p>
                  <p className="text-surface-500">{entry.action.replace(/\./g, ' ')}</p>
                  {entry.detail && <p className="text-surface-400 text-[10px]">{entry.detail}</p>}
                  <p className="text-surface-400 text-[10px]">{new Date(entry.at).toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'errors' && (
        <div className="space-y-3">
          <p className="text-xs text-surface-500 dark:text-surface-400">
            لا توجد أخطاء مسجلة في النظام
          </p>
        </div>
      )}
    </div>
  );
}

const localStats = {
  ai_requests: 42,
  images_generated: 15,
  campaigns: 3,
  approvals: 2,
};

function StatCard({ icon: Icon, value, label, color }: { icon: any; value: number | string; label: string; color: string }) {
  return (
    <div className="rounded-xl border border-surface-200 p-3 text-center dark:border-surface-700">
      <Icon className={cn('mx-auto h-5 w-5 mb-1', `text-${color}-600`)} />
      <p className="text-2xl font-bold text-ink-850 dark:text-ink-100">{value}</p>
      <p className="text-xs text-surface-500 dark:text-surface-400">{label}</p>
    </div>
  );
}