import { useI18n } from '@/core/i18n';
import { useAppState, type Action } from '@/core/store';
import { cn, generateId } from '@/lib/utils';
import { Send, Check, X, Sparkles, Shield, Share2 } from 'lucide-react';
import { useState, useRef, useEffect, type FormEvent } from 'react';

const AI_BADGE = 'bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300';

export default function ChatCenter() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.conversations]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const conversation = state.conversations.find(c => c.kind === 'owner-agent');
    if (conversation) {
      dispatch({
        type: 'send-message',
        conversationId: conversation.id,
        authorId: state.currentUserId,
        body: input,
      });
    } else {
      const newConv: typeof state.conversations[0] = {
        id: generateId('conv'),
        kind: 'owner-agent',
        title: 'مشكور',
        participantIds: [state.currentUserId, 'agent-personal'],
        messages: [],
        updatedAt: Date.now(),
      };
      dispatch({ type: 'new-conversation', conversation: newConv });
      dispatch({
        type: 'send-message',
        conversationId: newConv.id,
        authorId: state.currentUserId,
        body: input,
      });
    }

    setInput('');
  };

  const conversation = state.conversations.find(c => c.kind === 'owner-agent');
  const messages = conversation?.messages ?? [];

  const isAIMessage = (msg: typeof messages[0]) => msg.authorId !== state.currentUserId;

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col">
      <div className="flex-1 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <Sparkles className="mx-auto h-12 w-12 text-brand-500 dark:text-brand-400 mb-4" />
            <p className="text-surface-600 dark:text-surface-400 mb-2">{t('chat.empty')}</p>
            <p className="text-sm text-surface-500 dark:text-surface-500">
              اكتب طلبك أو اسأل مشكور عن أي شيء
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map(msg => {
              const isAI = isAIMessage(msg);
              const isPendingApproval = !!msg.pendingApprovalId;
              return (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-3',
                    isAI ? 'flex-row' : 'flex-row-reverse',
                    isAI ? 'justify-start' : 'justify-end'
                  )}
                >
                  <div
                    className={cn(
                      'group max-w-[80%] rounded-xl px-4 py-3 text-sm',
                      isAI
                        ? 'bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800'
                        : 'bg-brand-600 text-white dark:bg-brand-500'
                    )}
                  >
                    {isAI && (
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium', AI_BADGE)}>
                        AI
                        <Shield className="h-3 w-3" />
                      </span>
                    )}
                    <p className="mt-1">{msg.body}</p>

                    {isPendingApproval && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs opacity-80">يتطلب موافقة</span>
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-surface-200 dark:border-surface-700 p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('chat.placeholder')}
            rows={1}
            className={cn(
              'flex-1 rounded-lg border border-surface-300 dark:border-surface-600',
              'bg-surface-100 dark:bg-ink-800 px-3 py-2 text-sm',
              'focus:outline-none focus:ring-2 focus:ring-brand-500',
              'resize-none placeholder:text-surface-500 dark:placeholder:text-surface-400'
            )}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend(e as any)}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className={cn(
              'rounded-lg p-2 transition-all',
              input.trim()
                ? 'bg-brand-600 text-white hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600'
                : 'bg-surface-200 dark:bg-surface-700 text-surface-400 dark:text-surface-500 cursor-not-allowed'
            )}
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
}