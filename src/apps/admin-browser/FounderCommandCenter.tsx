import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Bot, CheckCircle2, Clock3, ShieldCheck, Sparkles, Users, XCircle } from 'lucide-react';
import { taskRuntime, AssistantTask } from '@shared/runtime/taskRuntime';
import { projectTaskToSmartGraph } from '@shared/graph/taskGraphProjection';

const statusLabel: Record<string,string> = {
  intake:'استلام', needs_clarification:'يحتاج توضيح', planned:'مخطط', awaiting_approval:'بانتظار موافقتك',
  running:'قيد التنفيذ', completed:'مكتمل', failed:'متعثر', cancelled:'ملغي', rejected:'مرفوض'
};
const assistantLabel: Record<string,string> = { photo:'مساعد الصور', ad:'مساعد الإعلانات', dealer:'مساعد المعرض', general:'مساعد العمليات' };

export function FounderCommandCenter({ isAr = true }: { isAr?: boolean }) {
  const [tasks,setTasks] = useState<AssistantTask[]>([]);
  const [prompt,setPrompt] = useState('');
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const refresh = useCallback(async()=>{ await taskRuntime.initialize(); setTasks(taskRuntime.listTasks().slice(0,30)); },[]);
  useEffect(()=>{ void refresh(); },[refresh]);
  useEffect(()=>{ for (const task of tasks) { try { projectTaskToSmartGraph(task); } catch { /* graph projection never blocks task control */ } } },[tasks]);
  const pending = useMemo(()=>tasks.filter(t=>t.status==='awaiting_approval'),[tasks]);
  const running = useMemo(()=>tasks.filter(t=>['running','planned','intake'].includes(t.status)),[tasks]);
  const submit = async()=> {
    if(!prompt.trim()||busy)return;
    setBusy(true); setNotice('');
    try {
      const task=await taskRuntime.intake({sessionId:'founder-command-center',appId:'admin-browser',prompt:prompt.trim(),grantedPermissions:['read:input','write:derived-output']});
      const result=task.status==='planned'?await taskRuntime.dispatch(task.taskId):task;
      setNotice(result.status==='completed'?'تم تسجيل المهمة وإكمال خطوة التنسيق.':result.status==='awaiting_approval'?'المهمة تنتظر موافقتك قبل أي إجراء خارجي.':result.status==='needs_clarification'?'المهمة تحتاج تفاصيل إضافية.':'تم تسجيل المهمة في قائمة التشغيل.');
      setPrompt(''); await refresh();
    } catch(e) { setNotice(e instanceof Error?e.message:'تعذر تسجيل المهمة'); }
    finally { setBusy(false); }
  };
  const decide=async(taskId:string,decision:'approved'|'denied')=>{ 
    const task=tasks.find(t=>t.taskId===taskId);
    if(!task?.pendingApproval)return;
    // Approval authorizes only the runtime's recorded step; no external connector is dispatched here.
    await taskRuntime.resolveApproval(taskId,decision,'workspace-owner');
    await refresh();
  };
  const agents=[['general','مساعد العمليات','تنسيق الطلبات وتوزيعها'],['photo','مساعد استوديو الصور','معالجة الصور ومراجعة النتائج'],['ad','مساعد استوديو الإعلانات','صياغة الإعلانات والقوالب'],['dealer','مساعد المعرض','بيانات المخزون والعملاء']];
  return <div className="space-y-5" dir={isAr?'rtl':'ltr'}>
    <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-5 text-white shadow-lg">
      <div className="flex items-center gap-2 text-sky-200"><Sparkles className="h-5 w-5"/><span className="text-sm font-semibold">MSHKUR • مركز قيادة المالك</span></div>
      <h2 className="mt-3 text-2xl font-black">أنت تحدد الهدف، ومساعد العمليات يتولى التنسيق</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">اكتب ما تريد إنجازه بلغة طبيعية. ستظهر المهام والموافقات والنتائج هنا.</p>
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={3} placeholder="مثال: ابحث عن فرص دخل مناسبة لمشكور، وقارن المنافسين، ثم قدم تقريراً مختصراً..." className="mt-4 w-full rounded-2xl border border-white/15 bg-white/10 p-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"/>
      <button type="button" disabled={busy||!prompt.trim()} onClick={()=>void submit()} className="mt-3 min-h-12 w-full rounded-xl bg-sky-400 px-4 font-bold text-slate-950 disabled:opacity-50">{busy?'جارٍ تسجيل المهمة…':'إرسال إلى مساعد العمليات'}</button>
      {notice&&<p className="mt-3 rounded-xl bg-white/10 p-3 text-sm">{notice}</p>}
    </section>
    <div className="grid grid-cols-3 gap-2">
      {[{n:tasks.length,l:'المهام المسجلة',i:Activity},{n:running.length,l:'قيد العمل',i:Clock3},{n:pending.length,l:'موافقتك مطلوبة',i:ShieldCheck}].map(x=><div key={x.l} className="rounded-2xl border border-surface-200 bg-white p-3 dark:border-surface-800 dark:bg-surface-900"><x.i className="h-4 w-4 text-brand-600"/><div className="mt-2 text-2xl font-black tabular-nums">{x.n}</div><div className="text-[11px] text-surface-500">{x.l}</div></div>)}
    </div>
    <section className="space-y-3">
      <div className="flex items-center justify-between"><h3 className="font-bold">فرق المساعدين</h3><span className="text-xs text-surface-500">أدوار تشغيلية أولية</span></div>
      <div className="grid grid-cols-2 gap-2">{agents.map(([id,name,desc])=><div key={id} className="rounded-2xl border border-surface-200 bg-white p-3 dark:border-surface-800 dark:bg-surface-900"><div className="flex items-center gap-2"><Bot className="h-4 w-4 text-brand-600"/><span className="text-sm font-bold">{name}</span></div><p className="mt-1 text-xs leading-5 text-surface-500">{desc}</p></div>)}</div>
    </section>
    <section className="space-y-3">
      <h3 className="font-bold">الموافقات والمهام الأخيرة</h3>
      {tasks.length===0?<div className="rounded-2xl border border-dashed border-surface-300 p-6 text-center text-sm text-surface-500">لا توجد مهام بعد. اكتب أول هدف في الأعلى.</div>:tasks.map(t=><article key={t.taskId} className="rounded-2xl border border-surface-200 bg-white p-4 dark:border-surface-800 dark:bg-surface-900">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="font-semibold">{t.normalizedGoal}</div><div className="mt-1 text-xs text-surface-500">{assistantLabel[t.assignedAssistantId]||t.assignedAssistantId} • {new Date(t.updatedAt).toLocaleString(isAr?'ar-SA':'en')}</div></div><span className="shrink-0 rounded-full bg-surface-100 px-2 py-1 text-[10px] font-semibold dark:bg-surface-800">{statusLabel[t.status]||t.status}</span></div>
        {t.status==='awaiting_approval'&&<div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30"><p className="text-sm font-semibold">طلب موافقة: {t.pendingApproval?.actionDescriptionAr}</p><p className="mt-1 text-xs text-amber-800 dark:text-amber-200">الموافقة تسجل قرارك في محرك المهام فقط؛ لا يوجد هنا موصل نشر خارجي مؤكد.</p><div className="mt-3 flex gap-2"><button onClick={()=>void decide(t.taskId,'denied')} className="min-h-10 flex-1 rounded-lg border border-surface-300 text-sm">رفض</button><button onClick={()=>void decide(t.taskId,'approved')} className="min-h-10 flex-1 rounded-lg bg-brand-600 text-sm font-bold text-white">موافقة</button></div></div>}
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-surface-500"><span>{t.steps.length} خطوات</span><span>•</span><span>{t.evidence.length} أدلة</span><span>•</span><span>{t.auditLog.length} أحداث تدقيق</span></div>
        {t.resultSummaryAr&&<p className="mt-2 rounded-lg bg-surface-50 p-2 text-xs leading-5 dark:bg-surface-800">{t.resultSummaryAr}</p>}
      </article>)}
    </section>
    <p className="text-xs leading-5 text-surface-500">تنبيه الشفافية: البيانات المعروضة من محرك المهام المحلي الحالي. ربطها الدائم بخادم Smart Graph، وتشغيل مساعدين متخصصين فعلياً، وربط موصلات خارجية ما زالت مراحل تنفيذ منفصلة.</p>
  </div>;
}
