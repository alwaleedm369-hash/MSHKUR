import { useCallback, useEffect, useState } from 'react';
import App from './App';
import VehicleBatchStudio from './VehicleBatchStudio';
import AuthGate from './AuthGate';

type AuthUser = { id: string; name: string; email: string; role: string; tenantId: string };
type Status = 'checking' | 'signed-out' | 'signed-in' | 'offline';

export default function AuthenticatedRoot() {
  const [status, setStatus] = useState<Status>('checking');
  const [user, setUser] = useState<AuthUser | null>(null);

  const checkSession = useCallback(async () => {
    setStatus('checking');
    try {
      const response = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
      if (response.status === 401) { setUser(null); setStatus('signed-out'); return; }
      if (!response.ok) throw new Error('Account service unavailable');
      const result = await response.json();
      if (!result.user?.id) throw new Error('Invalid account response');
      setUser(result.user); setStatus('signed-in');
    } catch {
      setUser(null); setStatus('offline');
    }
  }, []);

  useEffect(() => { void checkSession(); }, [checkSession]);

  const logout = useCallback(async () => {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' } }); }
    catch { /* Local state still closes the workspace if the server is unreachable. */ }
    finally { setUser(null); setStatus('signed-out'); }
  }, []);

  if (status === 'checking') return <main className="auth-loading" dir="rtl"><span className="auth-loading-mark">م</span><p>جارٍ التحقق من حسابك…</p></main>;
  if (status === 'offline') return <AuthGate offline onRetry={() => { void checkSession(); }} onAuthenticated={next => { setUser(next); setStatus('signed-in'); }}/>;
  if (status === 'signed-out' || !user) return <AuthGate onAuthenticated={next => { setUser(next); setStatus('signed-in'); }}/>;

  const params = new URLSearchParams(window.location.search);
  return params.get('studio') === 'vehicle-batch'
    ? <VehicleBatchStudio onLogout={logout}/>
    : <App onLogout={logout}/>;
}
