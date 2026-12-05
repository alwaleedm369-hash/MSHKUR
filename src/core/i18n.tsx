import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Locale } from './types';

type Dict = Record<string, string>;

const en: Dict = {
  'app.name': 'MSHKUR',
  'app.tagline': 'Your AI Automotive Workspace',
  'nav.home': 'Home',
  'nav.photos': 'Photo Studio',
  'nav.video': 'Video Studio',
  'nav.showroom': 'Showroom',
  'nav.ads': 'Ad Studio',
  'nav.agents': 'Agents',
  'nav.chat': 'Chat Center',
  'nav.tasks': 'Tasks',
  'nav.connect': 'Connect',
  'nav.maps': 'Maps',
  'nav.admin': 'Admin',

  'home.greeting': 'What do you want to accomplish today?',
  'home.placeholder': 'Write your request or talk to Mshkur',
  'home.quickImages': 'Photo Studio',
  'home.quickVideo': 'Video Production',
  'home.quickAd': 'Create Advertisement',
  'home.quickShowroom': 'Showrooms',
  'home.workspace': 'Your workspace',
  'home.viewAll': 'View all',
  'home.activeTasks': 'Active tasks',
  'home.assistant': 'Mshkur Assistant',
  'home.assistantHint': 'Open the chat and request any work',

  'common.process': 'Process',
  'common.processing': 'Processing',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.download': 'Download',
  'common.share': 'Share',
  'common.customize': 'Customize',
  'common.reset': 'Reset',
  'common.delete': 'Delete',
  'common.approve': 'Approve',
  'common.reject': 'Reject',
  'common.close': 'Close',
  'common.send': 'Send',
  'common.search': 'Search',
  'common.loading': 'Loading',
  'common.empty': 'Nothing here yet',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.done': 'Done',
  'common.original': 'Original',
  'common.result': 'Result',
  'common.compare': 'Compare',

  'chat.title': 'Chat Center',
  'chat.placeholder': 'Write a message',
  'chat.empty': 'Choose a conversation',
  'chat.newTask': 'New task',

  'agents.title': 'Agent Network',
  'agents.available': 'Available',
  'agents.working': 'Working',
  'agents.idle': 'Idle',

  'tasks.title': 'Tasks & Workflows',
  'tasks.approvals': 'Approvals',
  'tasks.pending': 'Pending',
  'tasks.approveTitle': 'Approval requested',
  'tasks.rejectTitle': 'Rejected',

  'studio.upload': 'Upload or capture a car photo',
  'studio.processing': 'Processing image',
  'studio.beforeAfter': 'Before / After',
  'studio.tools.enhance': 'Enhance',
  'studio.tools.color': 'Color',
  'studio.tools.plate': 'Plate',
  'studio.tools.shadow': 'Shadow',
  'studio.tools.tint': 'Glass',
  'studio.tools.background': 'Background',
  'studio.tools.watermark': 'Watermark',
  'studio.results': 'Results',
  'studio.saveAccount': 'Save to account',

  'showroom.title': 'Showroom',
  'showroom.inventory': 'Inventory',
  'showroom.customers': 'Customers',
  'showroom.profile': 'Profile',
  'showroom.reports': 'Reports',

  'ads.title': 'Ad & Marketing Studio',
  'ads.create': 'Create advertisement',
  'ads.generate': 'Generate',
  'ads.copy': 'Copy',
  'ads.format': 'Format',

  'connect.title': 'Mshkur Connect',
  'connect.connect': 'Connect',
  'connect.disconnect': 'Disconnect',
  'connect.permissions': 'Permissions',
  'connect.connected': 'Connected',
  'connect.notConnected': 'Not connected',
  'connect.pendingSetup': 'Awaiting setup',
  'connect.requiresCredentials': 'Requires your own credentials',

  'maps.title': 'Maps & Discovery',
  'maps.nearby': 'Nearby showrooms',

  'admin.title': 'Admin Console',
  'admin.tabs.overview': 'Overview',
  'admin.tabs.quota': 'Quota',
  'admin.tabs.audit': 'Audit',
  'admin.tabs.errors': 'Errors',
  'admin.stats.vehicles': 'Vehicles',
  'admin.stats.customers': 'Customers',
  'admin.stats.tasks': 'Tasks',
  'admin.stats.pending_approvals': 'Pending Approvals',
  'admin.quotas.ai_requests': 'AI Requests',
  'admin.quotas.images_generated': 'Images Generated',
  'admin.quotas.campaigns': 'Campaigns',
  'admin.quotas.approvals': 'Approvals',
  'admin.users': 'Users',
  'admin.agents': 'Agents',
  'admin.integrations': 'Integrations',
  'admin.usage': 'AI usage & costs',
  'admin.audit': 'Audit log',
  'admin.workflows': 'Workflows',
  'admin.templates': 'Templates',
};

const ar: Dict = {
  'app.name': 'مشكور',
  'app.tagline': 'مساحة عملك الذكية للسيارات',
  'nav.home': 'الرئيسية',
  'nav.photos': 'استوديو الصور',
  'nav.video': 'استوديو الفيديو',
  'nav.showroom': 'المعارض',
  'nav.ads': 'استوديو الإعلانات',
  'nav.agents': 'الوكلاء',
  'nav.chat': 'مركز المحادثات',
  'nav.tasks': 'المهام',
  'nav.connect': 'التكاملات',
  'nav.maps': 'الخرائط',
  'nav.admin': 'الإدارة',

  'home.greeting': 'ماذا تريد أن تنجز اليوم؟',
  'home.placeholder': 'اكتب طلبك أو تحدث مع مشكور',
  'home.quickImages': 'استوديو الصور',
  'home.quickVideo': 'إنتاج فيديو',
  'home.quickAd': 'إنشاء إعلان',
  'home.quickShowroom': 'المعارض',
  'home.workspace': 'مساحة عملك',
  'home.viewAll': 'عرض الكل',
  'home.activeTasks': 'المهام الجارية',
  'home.assistant': 'مساعد مشكور',
  'home.assistantHint': 'افتح الدردشة واطلب أي عمل',

  'common.process': 'معالجة',
  'common.processing': 'جارٍ المعالجة',
  'common.save': 'حفظ',
  'common.cancel': 'إلغاء',
  'common.download': 'تحميل',
  'common.share': 'مشاركة',
  'common.customize': 'تخصيص',
  'common.reset': 'إعادة تعيين',
  'common.delete': 'حذف',
  'common.approve': 'موافقة',
  'common.reject': 'رفض',
  'common.close': 'إغلاق',
  'common.send': 'إرسال',
  'common.search': 'بحث',
  'common.loading': 'جارٍ التحميل',
  'common.empty': 'لا يوجد شيء بعد',
  'common.back': 'رجوع',
  'common.next': 'التالي',
  'common.done': 'تم',
  'common.original': 'الأصلية',
  'common.result': 'النتيجة',
  'common.compare': 'مقارنة',

  'chat.title': 'مركز المحادثات',
  'chat.placeholder': 'اكتب رسالة',
  'chat.empty': 'اختر محادثة',
  'chat.newTask': 'مهمة جديدة',

  'agents.title': 'شبكة الوكلاء',
  'agents.available': 'متاح',
  'agents.working': 'يعمل',
  'agents.idle': 'خامل',

  'tasks.title': 'المهام وسير العمل',
  'tasks.approvals': 'الموافقات',
  'tasks.pending': 'قيد الانتظار',
  'tasks.approveTitle': 'طلب موافقة',
  'tasks.rejectTitle': 'مرفوض',

  'studio.upload': 'ارفع أو التقط صورة سيارة',
  'studio.processing': 'جارٍ معالجة الصورة',
  'studio.beforeAfter': 'قبل / بعد',
  'studio.tools.enhance': 'تحسين',
  'studio.tools.color': 'ألوان',
  'studio.tools.plate': 'اللوحة',
  'studio.tools.shadow': 'الظل',
  'studio.tools.tint': 'الزجاج',
  'studio.tools.background': 'الخلفية',
  'studio.tools.watermark': 'علامة',
  'studio.results': 'النتائج',
  'studio.saveAccount': 'حفظ في الحساب',

  'showroom.title': 'المعارض',
  'showroom.inventory': 'المخزون',
  'showroom.customers': 'العملاء',
  'showroom.profile': 'الملف',
  'showroom.reports': 'التقارير',

  'ads.title': 'استوديو التسويق',
  'ads.create': 'إنشاء إعلان',
  'ads.generate': 'توليد',
  'ads.copy': 'النص',
  'ads.format': 'الصيغة',

  'connect.title': 'تكاملات مشكور',
  'connect.connect': 'ربط',
  'connect.disconnect': 'إلغاء الربط',
  'connect.permissions': 'الصلاحيات',
  'connect.connected': 'مربوط',
  'connect.notConnected': 'غير مربوط',
  'connect.pendingSetup': 'بانتظار الإعداد',
  'connect.requiresCredentials': 'يتطلب بيانات اعتماد خاصة بك',

  'maps.title': 'الخرائط والاستكشاف',
  'maps.nearby': 'المعارض القريبة',

  'admin.title': 'لوحة الإدارة',
  'admin.users': 'المستخدمون',
  'admin.agents': 'الوكلاء',
  'admin.integrations': 'التكاملات',
  'admin.usage': 'استهلاك الذكاء الاصطناعي',
  'admin.audit': 'سجل الإجراءات',
  'admin.workflows': 'سير العمل',
  'admin.templates': 'القوالب',
};

const ur: Dict = {
  'app.name': 'MSHKUR',
  'app.tagline': 'آپ کی گاڑیوں کے لیے AI ورک اسپیس',
  'nav.home': 'ہوم',
  'nav.photos': 'فوٹو اسٹوڈیو',
  'nav.video': 'ویڈیو اسٹوڈیو',
  'nav.showroom': 'شاوروم',
  'nav.ads': 'ایڈ اسٹوڈیو',
  'nav.agents': 'ایجنٹس',
  'nav.chat': 'چیٹ سنٹر',
  'nav.tasks': 'کام',
  'nav.connect': 'کنیکٹ',
  'nav.maps': 'نقشہ',
  'nav.admin': 'ایڈمن',
  'home.greeting': 'آج آپ کیا کرنا چاہتے ہیں؟',
  'home.placeholder': 'اپنا درخواست لکھیں یا مشکور سے بات کریں',
  'common.process': 'پروسیس',
  'common.save': 'محفوظ',
  'common.cancel': 'منسوخ',
  'common.download': 'ڈاؤن لوڈ',
  'common.share': 'شیئر',
  'common.customize': 'کسٹمائز',
  'common.reset': 'ری سیٹ',
  'common.approve': 'منظور',
  'common.reject': 'مسترد',
  'common.send': 'بھیجیں',
  'common.search': 'تلاش',
};

const tr: Dict = {
  'app.name': 'MSHKUR',
  'app.tagline': 'AI Otomotiv Çalışma Alanınız',
  'nav.home': 'Ana Sayfa',
  'nav.photos': 'Fotoğraf Stüdyosu',
  'nav.video': 'Video Stüdyosu',
  'nav.showroom': 'Showroom',
  'nav.ads': 'Reklam Stüdyosu',
  'nav.agents': 'Ajanlar',
  'nav.chat': 'Sohbet Merkezi',
  'nav.tasks': 'Görevler',
  'nav.connect': 'Bağlantılar',
  'nav.maps': 'Haritalar',
  'nav.admin': 'Yönetim',
  'home.greeting': 'Bugün ne yapmak istersiniz?',
  'home.placeholder': 'İsteğinizi yazın veya Mshkur ile konuşun',
  'common.process': 'İşle',
  'common.save': 'Kaydet',
  'common.cancel': 'İptal',
  'common.download': 'İndir',
  'common.share': 'Paylaş',
  'common.customize': 'Özelleştir',
  'common.reset': 'Sıfırla',
  'common.approve': 'Onayla',
  'common.reject': 'Reddet',
  'common.send': 'Gönder',
  'common.search': 'Ara',
};

const DICTS: Record<Locale, Dict> = { en, ar, ur, tr };

export const RTL_LOCALES: Locale[] = ['ar', 'ur'];

export type I18nValue = {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  t: (key: string) => string;
  setLocale: (l: Locale) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('ar');

  const value = useMemo<I18nValue>(() => {
    const dict = DICTS[locale];
    return {
      locale,
      dir: RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr',
      t: (key: string) => dict[key] ?? DICTS.en[key] ?? key,
      setLocale,
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
