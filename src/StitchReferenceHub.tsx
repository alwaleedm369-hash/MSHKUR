import { useState } from 'react';
import { ArrowLeft, ExternalLink, Images, LayoutGrid, X } from 'lucide-react';

type Design = { id: string; folder: string; title: string; group: string };
const designs: Design[] = [
 {id:'mshkur_3',folder:'mshkur_3',title:'الرئيسية — الجوال',group:'الجوال أولاً'},
 {id:'mshkur_5',folder:'mshkur_5',title:'النتيجة والتعديل السريع',group:'الجوال أولاً'},
 {id:'mshkur_6',folder:'mshkur_6',title:'استديو الإعلان — الجوال',group:'الجوال أولاً'},
 {id:'mshkur_1',folder:'mshkur_1',title:'تفاصيل السيارة',group:'المعرض والسيارات'},
 {id:'mshkur_2',folder:'mshkur_2',title:'مكتب المالك والمراجعة',group:'المعرض والسيارات'},
 {id:'_1',folder:'_1',title:'المشاريع والاستديو',group:'المعرض والسيارات'},
 {id:'_2',folder:'_2',title:'سجل الإعلانات',group:'المعرض والسيارات'},
 {id:'mshkur_7',folder:'mshkur_7',title:'استكشاف السيارات',group:'المعرض والسيارات'},
 {id:'mshkur_8',folder:'mshkur_8',title:'مساحة عمل المعرض',group:'المعرض والسيارات'},
 {id:'_3',folder:'_3',title:'العملاء والمحادثات',group:'المعرض والسيارات'},
 {id:'_8',folder:'_8',title:'فريق المعرض والصلاحيات',group:'المعرض والسيارات'},
 {id:'_6',folder:'_6',title:'إضافة وتعديل سيارة',group:'المعرض والسيارات'},
 {id:'_7',folder:'_7',title:'القائمة الرئيسية',group:'التنقل والإدارة'},
 {id:'bs_p03_p04',folder:'bs_p03_p04',title:'أدوات النتيجة والتصدير',group:'التنقل والإدارة'},
 {id:'google_bs_p05',folder:'google_bs_p05',title:'تسجيل الدخول Google',group:'التنقل والإدارة'},
 {id:'_4',folder:'_4',title:'مركز المساعدين',group:'المساعد iAI'},
 {id:'mshkur_iai',folder:'mshkur_iai',title:'المساعد الشخصي iAI',group:'المساعد iAI'},
 {id:'iai_1',folder:'iai_1',title:'إعدادات المساعد iAI',group:'المساعد iAI'},
 {id:'iai_2',folder:'iai_2',title:'المهام والذاكرة iAI',group:'المساعد iAI'},
 {id:'m05_m09',folder:'m05_m09',title:'سير العمل والموجه',group:'المساعد iAI'},
 {id:'_5',folder:'_5',title:'المتصفح الذكي والعمليات',group:'المساعد iAI'},
 {id:'whatsapp_google',folder:'whatsapp_google',title:'ربط WhatsApp وGoogle',group:'التكاملات'},
 {id:'mshkur_4',folder:'mshkur_4',title:'الرئيسية — الوضع الداكن',group:'التجارب البصرية'}
];
export default function StitchReferenceHub({onClose}:{onClose:()=>void}) {
 const [active,setActive]=useState<Design>(designs[0]);
 const groups=[...new Set(designs.map(x=>x.group))];
 const base=import.meta.env.BASE_URL || '/';
 const path=base+'stitch/'+active.folder+'/code.html';
 return <section className="stitch-hub" dir="rtl" aria-label="شاشات تصميم مشكور">
  <header className="stitch-hub-head">
   <div className="stitch-hub-brand"><span><Images size={19}/></span><div><b>تصاميم مشكور المعتمدة</b><small>23 شاشة مرجعية · نسخة الجوال أولاً</small></div></div>
   <div className="stitch-hub-head-actions"><a href={path} target="_blank" rel="noreferrer"><ExternalLink size={15}/> فتح منفصل</a><button type="button" onClick={onClose} aria-label="إغلاق التصاميم"><X size={19}/><span>العودة للتطبيق</span></button></div>
  </header>
  <div className="stitch-hub-body">
   <aside className="stitch-hub-nav"><div className="stitch-hub-nav-title"><LayoutGrid size={16}/> جميع الشاشات <span>23</span></div>
    {groups.map(group=><section className="stitch-group" key={group}><h3>{group}</h3>{designs.filter(x=>x.group===group).map(item=><button type="button" key={item.id} className={active.id===item.id?'active':''} onClick={()=>setActive(item)}><span>{item.title}</span><small>{active.id===item.id?'معروضة':'عرض'}</small></button>)}</section>)}
   </aside>
   <main className="stitch-hub-preview"><div className="stitch-preview-title"><div><small>معاينة التصميم</small><b>{active.title}</b></div><span>{designs.findIndex(x=>x.id===active.id)+1} / 23</span></div>
    <iframe key={active.id} title={active.title} src={path} sandbox="allow-scripts allow-forms allow-popups allow-downloads" referrerPolicy="no-referrer" />
    <div className="stitch-mobile-hint"><ArrowLeft size={14}/> استخدم القائمة للتنقل بين الشاشات الـ23. هذه معاينة ملفات Stitch الأصلية.</div>
   </main>
  </div>
 </section>;
}
