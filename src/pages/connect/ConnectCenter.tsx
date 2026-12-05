import { useState, useCallback } from 'react';
import { useI18n } from '@/core/i18n';
import { useAppState } from '@/core/store';
import { cn } from '@/lib/utils';
import type { AuditEntry } from '@/core/types';
import { X, User, Shield } from 'lucide-react';

export default function ConnectCenter() {
  const { t } = useI18n();
  const { state, dispatch } = useAppState();
  const [showWhatsAppSheet, setShowWhatsAppSheet] = useState(false);
  const [showGoogleSheet, setShowGoogleSheet] = useState(false);

  const handleToggleIntegration = useCallback((integrationId: string) => {
    dispatch({ type: 'toggle-integration', integrationId });
  }, [dispatch]);

  const handleConnectSheet = useCallback((id: string) => {
    if (id === 'whatsapp') setShowWhatsAppSheet(true);
    else if (id === 'google') setShowGoogleSheet(true);
  }, []);

  const handleCloseSheets = useCallback(() => {
    setShowWhatsAppSheet(false);
    setShowGoogleSheet(false);
  }, []);

  const getStatusBadge = (integration: typeof state.integrations[0]) => {
    const statusConfigs = {
      connected: {
        text: 'مربوط',
        classes: 'bg-success-100 dark:bg-success-900 text-success-600 dark:text-success-400',
      },
      not_connected: {
        text: 'غير مربوط',
        classes: 'bg-error-100 dark:bg-error-900 text-error-600 dark:text-error-400',
      },
      pending_setup: {
        text: 'بانتظار الإعداد',
        classes: 'bg-surface-200 dark:bg-surface-800 text-surface-600 dark:text-surface-400',
      },
    };

    const config = statusConfigs[integration.status] || statusConfigs.not_connected;
    return (
      <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', config.classes)}>
        {config.text}
      </span>
    );
  };

  const integrationIcons: Record<string, React.ElementType> = {
    whatsapp: User,
    google: Shield,
    browser: User,
    maps: User,
    instagram: User,
    snapchat: User,
    tiktok: User,
    x: User,
  };

  // Filter audit to integration actions
  const integrationAudit = state.audit.filter(
    entry => entry.action.startsWith('integration.')
  );

  // Check if integration needs credentials
  const needsCredentials = (id: string) => id === 'whatsapp' || id === 'google';

  const renderBottomSheet = (integrationId: string, isOpen: boolean, onClose: () => void) => {
    if (!isOpen) return null;

    const integration = state.integrations.find(i => i.id === integrationId);
    const isWhatsApp = integrationId === 'whatsapp';

    return (
      <div
        className="fixed inset-0 z-50 flex items-end bg-black/50"
        onClick={onClose}
      >
        <div
          className="w-full animate-sheet-up rounded-t-3xl bg-surface-50 p-5 pb-8 dark:bg-ink-850"
          onClick={e => e.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink-850 dark:text-ink-100">
              {isWhatsApp ? 'WhatsApp Business' : 'Google'}
            </h3>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
              aria-label="إغلاق"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 p-4">
              <p className="text-sm text-ink-850 dark:text-ink-100 mb-2">
                {t('connect.requiresCredentials')}
              </p>
              <p className="text-xs text-surface-600 dark:text-surface-400 mb-3">
                يرجى إدخال بيانات الاعتماد الخاصة بك في إعدادات التكامل.
              </p>

              {/* Credential fields - disabled/hint only */}
              <div className="space-y-2">
                <div>
                  <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                    معرف التطبيق (App ID)
                  </label>
                  <input
                    type="text"
                    disabled
                    placeholder="لم يتم الربط"
                    className={cn(
                      'mt-1 w-full rounded-md border',
                      'border-surface-200 dark:border-surface-700',
                      'bg-surface-100 dark:bg-ink-800',
                      'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                      'cursor-not-allowed'
                    )}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                    مفتاح السري (API Secret)
                  </label>
                  <input
                    type="password"
                    disabled
                    placeholder="لم يتم الربط"
                    className={cn(
                      'mt-1 w-full rounded-md border',
                      'border-surface-200 dark:border-surface-700',
                      'bg-surface-100 dark:bg-ink-800',
                      'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                      'cursor-not-allowed'
                    )}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                    المفتاحات المُمنوعة من التخزين
                  </label>
                  <p className="mt-1 text-xs text-surface-500 dark:text-surface-400">
                    هذه القنوات لا تدعم التخزين الآمن لبيانات الاعتماد في الوكيل.
                    يرجى استخدام واجهة التحكم الخاصة بالشركة المقدمة.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-3">
              <p className="text-xs text-surface-600 dark:text-surface-400">
                <strong>ملاحظة:</strong> بيانات الاعتماد لا تُخزن في كود العميل.
                التكامل مع قنوات خارجية يتطلب موافقة صراحية من المالك قبل النشر.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-24 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-ink-850 dark:text-ink-100">
          {t('connect.title')}
        </h1>
      </div>

      {/* Integrations List */}
      <div className="space-y-3">
        {state.integrations.map(integration => {
          const Icon = integrationIcons[integration.id] || User;
          const requiresCredentials = needsCredentials(integration.id);

          return (
            <div
              key={integration.id}
              className={cn(
                'rounded-xl border p-4',
                'border-surface-200 dark:border-surface-700',
                'bg-white dark:bg-ink-850'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-lg',
                      integration.connected
                        ? 'bg-success-100 dark:bg-success-900'
                        : 'bg-surface-100 dark:bg-surface-800'
                    )}
                  >
                    <Icon className={cn(
                      'h-5 w-5',
                      integration.connected
                        ? 'text-success-600 dark:text-success-400'
                        : 'text-surface-600 dark:text-surface-400'
                    )}
                  />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-ink-850 dark:text-ink-100">
                        {integration.name}
                      </h3>
                      {getStatusBadge(integration)}
                    </div>

                    {/* Permissions */}
                    {integration.permissions.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-surface-500 dark:text-surface-400 mb-1">
                          الصلاحيات:
                        </p>
                        <p className="text-xs text-ink-700 dark:text-ink-200">
                          {integration.permissions.join(', ')}
                        </p>
                      </div>
                    )}

                    {/* OAuth Scopes */}
                    {integration.scopes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        <span className="text-xs text-surface-500 dark:text-surface-400">
                          النطاقات:
                        </span>
                        {integration.scopes.map(scope => (
                          <span
                            key={scope}
                            className={cn(
                              'text-xs rounded px-2 py-0.5',
                              'bg-surface-100 dark:bg-surface-800',
                              'text-surface-600 dark:text-surface-400',
                              'font-mono'
                            )}
                          >
                            {scope}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Connect/Disconnect Button */}
              <div className="mt-3 pt-3 border-t border-surface-100 dark:border-surface-800">
                {requiresCredentials ? (
                  <button
                    onClick={() => handleConnectSheet(integration.id)}
                    className={cn(
                      'w-full rounded-md px-3 py-1.5 text-sm font-medium',
                      'border border-surface-200 dark:border-surface-700',
                      'bg-white dark:bg-ink-800',
                      'text-ink-850 dark:text-ink-100',
                      'hover:bg-surface-100 dark:hover:bg-ink-800'
                    )}
                  >
                    {integration.connected ? 'إلغاء الربط' : t('connect.connect')}
                  </button>
                ) : (
                  <button
                    onClick={() => handleToggleIntegration(integration.id)}
                    className={cn(
                      'w-full rounded-md px-3 py-1.5 text-sm font-medium',
                      integration.connected
                        ? 'border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 text-ink-850 dark:text-ink-100 hover:bg-surface-100 dark:hover:bg-ink-800'
                        : 'bg-brand-600 hover:bg-brand-700 text-white'
                    )}
                  >
                    {integration.connected ? t('connect.disconnect') : t('connect.connect')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Permission Log Section */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-surface-700 dark:text-surface-300">
          سجل الأذونات
        </h2>
        {integrationAudit.length === 0 ? (
          <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-4 text-center">
            <p className="text-sm text-surface-600 dark:text-surface-400">
              لا توجد سجلات أذونات مسجلة.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {integrationAudit.slice(0, 10).map(entry => (
              <div
                key={entry.id}
                className={cn(
                  'rounded-lg border p-3 text-xs',
                  'border-surface-200 dark:border-surface-700',
                  'bg-white dark:bg-ink-800'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-ink-850 dark:text-ink-100">
                    {entry.actor}
                  </span>
                  <span className="text-surface-500 dark:text-surface-400">
                    {new Date(entry.at).toLocaleString('ar-SA')}
                  </span>
                </div>
                <p className="mt-1 text-surface-600 dark:text-surface-400">
                  {entry.action.replace('integration.', '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* API Keys Note Section */}
      <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-3">
        <div className="flex items-start gap-2">
          <Shield className="h-4 w-4 text-brand-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-surface-600 dark:text-surface-400">
            <strong className="text-ink-850 dark:text-ink-100">ملاحظة مهمة:</strong>
            <p className="mt-1">
              تُمنى تخزين مفاتيح API وبيانات الاعتماد في كود العميل. جميع التكاملات مع
              القنوات الخارجية تتطلب موافقة صراحية من المالك قبل النشر.
            </p>
          </div>
        </div>
      </div>

      {/* WhatsApp Bottom Sheet */}
      {showWhatsAppSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50"
          onClick={() => setShowWhatsAppSheet(false)}
        >
          <div
            className="w-full animate-sheet-up rounded-t-3xl bg-surface-50 p-5 pb-8 dark:bg-ink-850"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink-850 dark:text-ink-100">
                WhatsApp Business
              </h3>
              <button
                onClick={() => setShowWhatsAppSheet(false)}
                className="rounded-lg p-1.5 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 p-4">
                <p className="text-sm text-ink-850 dark:text-ink-100 mb-2">
                  {t('connect.requiresCredentials')}
                </p>
                <p className="text-xs text-surface-600 dark:text-surface-400 mb-3">
                  يرجى إدخال بيانات الاعتماد الخاصة بك في إعدادات التكامل.
                </p>

                <div className="space-y-2">
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      WhatsApp Business ID
                    </label>
                    <input
                      type="text"
                      disabled
                      placeholder="لم يتم الربط"
                      className={cn(
                        'mt-1 w-full rounded-md border',
                        'border-surface-200 dark:border-surface-700',
                        'bg-surface-100 dark:bg-ink-800',
                        'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                        'cursor-not-allowed'
                      )}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      WhatsApp Cloud API Token
                    </label>
                    <input
                      type="password"
                      disabled
                      placeholder="لم يتم الربط"
                      className={cn(
                        'mt-1 w-full rounded-md border',
                        'border-surface-200 dark:border-surface-700',
                        'bg-surface-100 dark:bg-ink-800',
                        'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                        'cursor-not-allowed'
                      )}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      المفتاحات المُمنوعة من التخزين
                    </label>
                    <p className="mt-1 text-xs text-surface-500 dark:text-surface-400">
                      هذه القناة لا تدعم التخزين الآمن لبيانات الاعتماد في الوكيل.
                      يرجى استخدام واجهة التحكم الخاصة بواتساب.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-3">
                <p className="text-xs text-surface-600 dark:text-surface-400">
                  <strong>ملاحظة:</strong> بيانات الاعتماد لا تُخزن في كود العميل.
                  التكامل مع قنوات خارجية يتطلب موافقة من المالك.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Google Bottom Sheet */}
      {showGoogleSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50"
          onClick={() => setShowGoogleSheet(false)}
        >
          <div
            className="w-full animate-sheet-up rounded-t-3xl bg-surface-50 p-5 pb-8 dark:bg-ink-850"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink-850 dark:text-ink-100">
                Google
              </h3>
              <button
                onClick={() => setShowGoogleSheet(false)}
                className="rounded-lg p-1.5 text-surface-500 hover:bg-surface-200 dark:hover:bg-ink-800"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-ink-800 p-4">
                <p className="text-sm text-ink-850 dark:text-ink-100 mb-2">
                  {t('connect.requiresCredentials')}
                </p>
                <p className="text-xs text-surface-600 dark:text-surface-400 mb-3">
                  يرجى إدخال بيانات الاعتماد الخاصة بك في إعدادات التكامل.
                </p>

                <div className="space-y-2">
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      Google Cloud API Key
                    </label>
                    <input
                      type="text"
                      disabled
                      placeholder="لم يتم الربط"
                      className={cn(
                        'mt-1 w-full rounded-md border',
                        'border-surface-200 dark:border-surface-700',
                        'bg-surface-100 dark:bg-ink-800',
                        'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                        'cursor-not-allowed'
                      )}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      Google OAuth Client ID
                    </label>
                    <input
                      type="text"
                      disabled
                      placeholder="لم يتم الربط"
                      className={cn(
                        'mt-1 w-full rounded-md border',
                        'border-surface-200 dark:border-surface-700',
                        'bg-surface-100 dark:bg-ink-800',
                        'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                        'cursor-not-allowed'
                      )}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      Google OAuth Client Secret
                    </label>
                    <input
                      type="password"
                      disabled
                      placeholder="لم يتم الربط"
                      className={cn(
                        'mt-1 w-full rounded-md border',
                        'border-surface-200 dark:border-surface-700',
                        'bg-surface-100 dark:bg-ink-800',
                        'px-3 py-2 text-sm text-surface-500 dark:text-surface-400',
                        'cursor-not-allowed'
                      )}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-surface-600 dark:text-surface-400">
                      المفتاحات المُمنوعة من التخزين
                    </label>
                    <p className="mt-1 text-xs text-surface-500 dark:text-surface-400">
                      هذه القناة لا تدعم التخزين الآمن لبيانات الاعتماد في الوكيل.
                      يرجى استخدام واجهة التحكم الخاةة بجوجل.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-ink-850 p-3">
                <p className="text-xs text-surface-600 dark:text-surface-400">
                  <strong>ملاحظة:</strong> بيانات الاعتماد لا تُخزن في كود العميل.
                  التكامل مع قنوات خارجية يتطلب موافقة من المالك.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}