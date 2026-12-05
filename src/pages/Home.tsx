import { useI18n } from '@/core/i18n';
import { useAppState } from '@/core/store';
import { cn } from '@/lib/utils';
import { Sparkles, Camera, Video, Megaphone, MapPin, MessageSquare, Settings, CheckSquare } from 'lucide-react';
import { useState } from 'react';

const quickActions = [
  { id: 'photos', icon: Camera, labelKey: 'home.quickImages' },
  { id: 'video', icon: Video, labelKey: 'home.quickVideo' },
  { id: 'ads', icon: Megaphone, labelKey: 'home.quickAd' },
  { id: 'maps', icon: MapPin, labelKey: 'maps.title' },
  { id: 'chat', icon: MessageSquare, labelKey: 'nav.chat' },
  { id: 'tasks', icon: CheckSquare, labelKey: 'nav.tasks' },
];

export default function Home() {
  const { t } = useI18n();
  const { state } = useAppState();
  const [showTasks, setShowTasks] = useState(false);

  const activeTasks = state.tasks.filter(t => t.status === 'running' || t.status === 'queued');

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-ink-850 dark:text-ink-100">
          {t('home.greeting')}
        </h1>
        <p className="text-surface-600 dark:text-surface-400">
          {t('home.assistantHint')}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {quickActions.map(({ id, icon: Icon, labelKey }) => (
          <a
            key={id}
            href={`#/${id}`}
            className="flex flex-col items-center gap-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-ink-800 p-4 text-center transition-all hover:shadow-md"
          >
            <Icon className="h-8 w-8 text-brand-600 dark:text-brand-400" />
            <span className="text-xs font-medium text-surface-700 dark:text-surface-300">
              {t(labelKey)}
            </span>
          </a>
        ))}
      </div>

      {activeTasks.length > 0 && (
        <section className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-4">
          <h2 className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
            {t('home.activeTasks')}
          </h2>
          <ul className="space-y-2">
            {activeTasks.slice(0, 3).map(task => (
              <li key={task.id} className="flex items-center justify-between rounded-lg bg-white dark:bg-ink-900 p-3">
                <div>
                  <p className="text-sm font-medium text-ink-800 dark:text-ink-100">{task.title}</p>
                  <p className="text-xs text-surface-500 dark:text-surface-400">{task.description}</p>
                </div>
                <div className="text-xs text-surface-500 dark:text-surface-400">
                  {task.stages.filter(s => s.status === 'done').length}/{task.stages.length}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-4">
        <h2 className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
          مركز المحادثات
        </h2>
        <button
          onClick={() => (window.location.hash = '#/chat')}
          className="flex w-full items-center gap-3 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 p-3 text-left transition-all hover:bg-surface-100 dark:hover:bg-ink-800"
        >
          <Sparkles className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <div>
            <p className="text-sm font-medium text-ink-800 dark:text-ink-100">
              {state.participants.find(p => p.id === 'agent-personal')?.name}
            </p>
            <p className="text-xs text-surface-500 dark:text-surface-400">
              {state.conversations.find(c => c.participantIds.includes('agent-personal'))?.messages.slice(-1)[0]?.body || 'مرحباً، كيف يمكنني مساعدتك؟'}
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}