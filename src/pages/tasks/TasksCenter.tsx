import { useAppState, type Action } from '@/core/store';
import { cn, generateId, timeAgo } from '@/lib/utils';
import { CheckSquare, Clock, AlertCircle, Check, X, User, Filter } from 'lucide-react';
import { useState } from 'react';

const STATUS_COLORS: Record<string, string> = {
  queued: 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300',
  running: 'bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300',
  awaiting_approval: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
  done: 'bg-success-100 dark:bg-success-900 text-success-700 dark:text-success-300',
  failed: 'bg-error-100 dark:bg-error-900 text-error-700 dark:text-error-300',
  cancelled: 'bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400 line-through',
};

const APPROVAL_KINDS: Record<string, { label: string; color: string }> = {
  publish: { label: 'نشر', color: 'brand' },
  message: { label: 'رسالة', color: 'sky' },
  data_share: { label: 'مشاركة بيانات', color: 'violet' },
  paid_ai: { label: 'AI مدفوع', color: 'amber' },
  agent_outreach: { label: 'تواصل وكيل', color: 'rose' },
  delete: { label: 'حذف', color: 'slate' },
};

export default function TasksCenter() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [showApproval, setShowApproval] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<typeof state.tasks[0].status | 'all'>('all');

  const filteredTasks =
    filterStatus === 'all'
      ? state.tasks
      : state.tasks.filter(t => t.status === filterStatus);

  const myPendingApprovals = state.approvals.filter(
    a => a.requestedBy === state.currentUserId && a.status === 'pending'
  );

  const handleApprove = (approvalId: string, decision: 'approved' | 'rejected') => {
    dispatch({ type: 'decide-approval', approvalId, decision });
    setShowApproval(null);
  };

  const handleCreateApproval = (kind: typeof state.approvals[0].kind, title: string) => {
    const approval: typeof state.approvals[0] = {
      id: generateId('appr'),
      kind,
      title,
      detail: `طلب موافقة من المالك`,
      requestedBy: state.currentUserId,
      createdAt: Date.now(),
      status: 'pending',
    };
    dispatch({ type: 'add-approval', approval });
    setShowApproval(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-850 dark:text-ink-100">{t('tasks.title')}</h3>
        <button
          onClick={() => setShowApproval('new')}
          className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          طلب موافقة جديدة
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Filter className="h-4 w-4 flex-shrink-0 text-surface-400" />
        {(['all', 'queued', 'running', 'done', 'failed', 'cancelled'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              'whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors',
              filterStatus === s
                ? 'bg-brand-600 text-white'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
            )}
          >
            {s === 'all' ? 'الكل' : s}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="text-center py-8 text-surface-500 dark:text-surface-400">
          لا توجد مهام
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map(task => {
            const agent = state.agents.find(a => a.id === task.assignedTo);
            return (
              <div
                key={task.id}
                className="rounded-xl border border-surface-200 bg-surface-50 p-3 dark:border-surface-700 dark:bg-ink-850"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="h-4 w-4 text-surface-400 dark:text-surface-500" />
                      <p className="text-sm font-medium text-ink-850 dark:text-ink-100">
                        {task.title}
                      </p>
                      <span
                        className={cn(
                          'text-xs rounded-full px-2 py-0.5 font-medium',
                          STATUS_COLORS[task.status] || STATUS_COLORS.queued
                        )}
                      >
                        {t(`tasks.${task.status}`)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-surface-500 dark:text-surface-400">
                      {agent && <span className="flex items-center gap-1"><User className="h-3 w-3" />{agent.name}</span>}
                      {task.vehicleId && <span>سيارة: {state.vehicles.find(v => v.id === task.vehicleId)?.name}</span>}
                      <span>منذ {timeAgo(task.createdAt)}</span>
                    </div>
                    {task.workflowId && (
                      <p className="text-xs text-surface-500 dark:text-surface-400">
                        سير العمل: {state.workflows?.find(w => w.id === task.workflowId)?.name || task.workflowId}
                      </p>
                    )}
                  </div>
                  {task.status === 'awaiting_approval' && (
                    <button
                      onClick={() => setShowApproval(task.id)}
                      className="rounded-lg border border-amber-500 px-2 py-1 text-xs text-amber-600 hover:bg-amber-50 dark:border-amber-400 dark:text-amber-400"
                    >
                      موافقة
                    </button>
                  )}
                </div>

                <div className="mt-3">
                  <div className="flex gap-1">
                    {task.stages.map(stage => (
                      <span
                        key={stage.id}
                        className={cn(
                          'h-1.5 flex-1 rounded',
                          stage.status === 'done'
                            ? 'bg-success-500 dark:bg-success-400'
                            : stage.status === 'running'
                            ? 'bg-brand-500 dark:bg-brand-400'
                            : 'bg-surface-200 dark:bg-surface-700'
                        )}
                        title={stage.title}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {myPendingApprovals.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20">
          <h4 className="text-xs font-medium text-amber-800 dark:text-amber-300 mb-2">الموافقات المعلقة</h4>
          <div className="space-y-2">
            {myPendingApprovals.map(a => (
              <div key={a.id} className="rounded-lg bg-white p-2 dark:bg-ink-800">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-ink-800 dark:text-ink-100">{a.title}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">{a.detail}</p>
                    {a.recipient && <p className="text-xs text-surface-500 dark:text-surface-400">إلى: {a.recipient}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleApprove(a.id, 'approved')}
                      className="rounded p-1 text-success-600 hover:bg-success-100 dark:text-success-400 dark:hover:bg-success-900"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleApprove(a.id, 'rejected')}
                      className="rounded p-1 text-error-600 hover:bg-error-100 dark:text-error-400 dark:hover:bg-error-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showApproval && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50">
          <div
            className={cn(
              'w-full animate-sheet-up rounded-t-3xl bg-surface-50 p-5 pb-8 dark:bg-ink-850',
              showApproval === 'new' && 'max-w-md mx-auto'
            )}
            onClick={e => e.stopPropagation()}
          >
            {showApproval === 'new' ? (
              <>
                <h4 className="text-lg font-semibold text-ink-850 dark:text-ink-100 mb-3">
                  طلب موافقة جديدة
                </h4>
                <div className="space-y-2">
                  {Object.entries(APPROVAL_KINDS).map(([kind, info]) => (
                    <button
                      key={kind}
                      onClick={() => handleCreateApproval(kind as any, info.label)}
                      className="flex w-full items-center gap-2 rounded-lg border border-surface-200 p-2 text-left hover:bg-surface-100 dark:border-surface-700 dark:hover:bg-ink-800"
                    >
                      <AlertCircle className="h-4 w-4 text-surface-400" />
                      <span className="text-sm">{info.label}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
                    مراجعة الموافقة
                  </h4>
                  <button onClick={() => setShowApproval(null)} className="p-1.5 rounded-lg hover:bg-surface-200 dark:hover:bg-ink-800">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {myPendingApprovals.find(a => a.id === showApproval) && (
                  <div className="rounded-lg bg-white p-3 dark:bg-ink-800">
                    <p className="text-sm text-ink-800 dark:text-ink-100 mb-2">هل توافق على هذا الإجراء؟</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(showApproval, 'approved')}
                        className="flex-1 rounded-lg bg-success-600 py-2 text-sm font-medium text-white"
                      >
                        موافق
                      </button>
                      <button
                        onClick={() => handleApprove(showApproval, 'rejected')}
                        className="flex-1 rounded-lg border border-surface-300 py-2 text-sm font-medium text-surface-700 hover:bg-surface-100 dark:border-surface-600 dark:hover:bg-ink-800"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}