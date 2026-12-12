import { useState, type FormEvent } from 'react';

type AuthUser = { id: string; name: string; email: string; role: string; tenantId: string };
type Props = { onAuthenticated: (user: AuthUser) => void; offline?: boolean; onRetry?: () => void };

export default function AuthGate({ onAuthenticated, offline = false, onRetry }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [tenantType, setTenantType] = useState<'individual' | 'dealer'>('dealer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (offline || busy) return;
    setBusy(true); setError('');
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login'
        ? { email: email.trim(), password }
        : { name: name.trim(), tenantName: tenantName.trim(), tenantType, email: email.trim(), password };
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.user) throw new Error(result.message || 'تعذر تسجيل الدخول. تحقق من البيانات وحاول مجدداً.');
      onAuthenticated(result.user as AuthUser);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر الاتصال بخدمة الحساب.');
    } finally { setBusy(false); }
  }

  return <main className="auth-gate" dir="rtl">
    <div className="auth-glow auth-glow-one"/><div className="auth-glow auth-glow-two"/>
    <section className="auth-card">
      <div className="auth-brand"><span className="auth-brand-mark">م</span><div><strong>مشكور</strong><small>MSHKUR · VEHICLE STUDIO</small></div></div>
      <div className="auth-heading"><span>مساحة عملك تبدأ هنا</span><h1>{mode === 'login' ? 'مرحباً بعودتك' : 'أنشئ مساحة مشكور'}</h1><p>{mode === 'login' ? 'سجّل الدخول للوصول إلى استديو السيارات وأعمالك.' : 'أنشئ حسابك أولاً. ستبقى أدواتك وملفاتك ضمن مساحة حسابك.'}</p></div>
      {offline ? <div className="auth-error" role="alert">خدمة الحساب غير متصلة حالياً. يلزم تشغيل خادم مشكور وربطه بهذا النطاق قبل تسجيل الدخول.</div> : null}
      <div className="auth-mode" role="tablist" aria-label="نوع الدخول">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>تسجيل الدخول</button>
        <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>حساب جديد</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'register' && <>
          <label>الاسم<input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="اسمك أو اسم المسؤول"/></label>
          <label>اسم المساحة / المعرض<input required minLength={2} maxLength={100} value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="مثلاً: معرض مشكور"/></label>
          <div className="auth-account-type"><button type="button" className={tenantType === 'dealer' ? 'active' : ''} onClick={() => setTenantType('dealer')}>معرض سيارات</button><button type="button" className={tenantType === 'individual' ? 'active' : ''} onClick={() => setTenantType('individual')}>مستخدم فردي</button></div>
        </>}
        <label>البريد الإلكتروني<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"/></label>
        <label>كلمة المرور<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? 1 : 12} maxLength={200} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'register' ? '12 حرفاً على الأقل' : 'كلمة المرور'}/></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={offline || busy}>{busy ? 'جارٍ التحقق…' : mode === 'login' ? 'الدخول إلى مشكور' : 'إنشاء الحساب والمتابعة'}</button>
      </form>
      <div className="auth-divider"><span/> <small>دخول آمن إلى مساحة العمل</small> <span/></div>
      <button className="auth-google" type="button" disabled title="يتطلب إعداد Google OAuth في بيئة الاستضافة">Google <span>سيُفعّل بعد ربط Google OAuth</span></button>
      <p className="auth-privacy">لن تظهر القوائم أو المخزون أو الإعلانات أو أدوات الحساب قبل التحقق من تسجيل الدخول.</p>
      {offline && onRetry && <button className="auth-retry" type="button" onClick={onRetry}>إعادة المحاولة</button>}
    </section>
    <footer className="auth-footer">MSHKUR · استديو صور السيارات</footer>
  </main>;
}
