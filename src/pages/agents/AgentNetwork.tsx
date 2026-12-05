import { useAppState, type Action } from '@/core/store';
import { cn, generateId } from '@/lib/utils';
import { Shield, Sparkles, Camera, Building, Headset, CheckSquare, Wand, Megaphone, Search, Map, Shield as AdminShield } from 'lucide-react';
import { useState } from 'react';

const ROLE_ICONS: Record<string, React.ElementType> = {
  Personal: Sparkles,
  Studio: Camera,
  Marketing: Megaphone,
  Research: Search,
  Maps: Map,
  Admin: AdminShield,
  'Showroom': Building,
  'Customer Service': Headset,
  Tasks: CheckSquare,
  Generation: Wand,
};

const ROLE_COLORS: Record<string, string> = {
  Personal: 'bg-cyan-100 dark:bg-cyan-900 text-cyan-700 dark:text-cyan-300',
  Studio: 'bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300',
  Marketing: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
  Research: 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300',
  Maps: 'bg-lime-100 dark:bg-lime-900 text-lime-700 dark:text-lime-300',
  Admin: 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300',
  Showroom: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'Customer Service': 'bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300',
  Tasks: 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300',
  Generation: 'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300',
};

export default function AgentNetwork() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [detailAgent, setDetailAgent] = useState<string | null>(null);

  const myAgent = state.agents.find(a => a.ownerId === state.currentUserId);
  const platformAgents = state.agents.filter(a => a.ownerId !== state.currentUserId);
  const customerAgents = state.agents.filter(a => a.ownerId === state.currentUserId && a.id !== 'agent-personal');

  const handleWorkOnTask = (agentId: string, taskId: string) => {
    dispatch({
      type: 'update-task',
      taskId,
      patch: { assignedTo: agentId, status: 'running' as const },
    });
    dispatch({ type: 'set-agent-status', agentId, status: 'working' });
    dispatch({
      type: 'audit',
      entry: {
        id: generateId('audit'),
        at: Date.now(),
        actor: state.currentUserId,
        action: 'task.assign',
        target: taskId,
        result: 'ok',
      },
    });
    setDetailAgent(agentId);
  };

  const handleSetStatus = (agentId: string, status: typeof state.agents[0].status) => {
    dispatch({ type: 'set-agent-status', agentId, status });
  };

  if (detailAgent) {
    const agent = state.agents.find(a => a.id === detailAgent);
    if (!agent) return null;
    return (
      <div className="space-y-4">
        <button
          onClick={() => setDetailAgent(null)}
          className="text-sm text-brand-600 dark:text-brand-400"
          aria-label="back"
        >
          ← العودة
        </button>

        <div className="rounded-xl border border-surface-200 p-4 dark:border-surface-700">
          <h3 className="text-lg font-semibold text-ink-850 dark:text-ink-100 mb-2">
            {agent.name}
          </h3>
          <p className="text-sm text-surface-600 dark:text-surface-400 mb-3">{agent.title}</p>

          <div className="space-y-2">
            <div>
              <p className="text-xs text-surface-500 dark:text-surface-400">القدرات</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {agent.capabilities.map(cap => (
                  <span
                    key={cap}
                    className="text-xs rounded-md bg-surface-100 px-2 py-0.5 dark:bg-surface-800"
                  >
                    {cap.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-surface-500 dark:text-surface-400">الحالة</p>
              <span
                className={cn(
                  'inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium',
                  agent.status === 'idle'
                    ? 'bg-success-100 dark:bg-success-900 text-success-600 dark:text-success-400'
                    : 'bg-brand-100 dark:bg-brand-900 text-brand-600 dark:text-brand-400'
                )}
              >
                {agent.status === 'idle' ? 'جاهز' : 'يعمل'}
              </span>
            </div>

            {agent.currentTaskId && (
              <div>
                <p className="text-xs text-surface-500 dark:text-surface-400">المهمة الجارية</p>
                <p className="text-sm text-ink-700 dark:text-ink-100 mt-0.5">
                  {state.tasks.find(t => t.id === agent.currentTaskId)?.title}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const renderAgent = (agent: typeof state.agents[0], showStatus = false) => {
    const Icon = ROLE_ICONS[agent.role as string] || Shield;
    const color = ROLE_COLORS[agent.role as string] || 'bg-surface-100';
    const task = state.tasks.find(t => t.assignedTo === agent.id);

    return (
      <div
        key={agent.id}
        onClick={() => setDetailAgent(agent.id)}
        className={cn(
          'cursor-pointer rounded-xl border p-3 dark:border-surface-700 transition-colors',
          'hover:shadow-md border-surface-200'
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              color,
              'text-ink-800 dark:text-ink-100'
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink-850 dark:text-ink-100">{agent.name}</p>
              {agent.status !== 'idle' && showStatus && (
                <span className="text-xs text-brand-600 dark:text-brand-400">↗</span>
              )}
            </div>
            <p className="text-xs text-surface-500 dark:text-surface-400">{agent.title}</p>
          </div>
        </div>

        {task && showStatus && (
          <div className="mt-2 border-t border-surface-100 dark:border-surface-800 pt-2">
            <button
              onClick={e => {
                e.stopPropagation();
                handleWorkOnTask(agent.id, task.id);
              }}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline"
            >
              العمل على المهمة
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
        <h3 className="text-xs font-medium text-surface-600 dark:text-surface-400 mb-2">لديك</h3>
        <div className="space-y-2">{myAgent?.id && renderAgent(myAgent, false)}</div>
      </div>

      <div className="rounded-xl border border-surface-200 p-3 dark:border-surface-700">
        <h3 className="text-xs font-medium text-surface-600 dark:text-surface-400 mb-2">وكلاء المنصة</h3>
        <div className="space-y-2">
          {platformAgents.map(a => renderAgent(a, a.status !== 'idle'))}
        </div>
      </div>
    </div>
  );
}