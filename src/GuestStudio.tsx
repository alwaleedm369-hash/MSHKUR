import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ArrowDownToLine, Camera, Check, ImagePlus, LoaderCircle, RefreshCw, ShieldCheck, UploadCloud, WandSparkles } from 'lucide-react';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import { runCarStudioPipeline } from './mshkurImageEngine';
import { applyFreeWatermark, isFreeWatermarkEnabled } from './mshkurWatermark';
import { compressImageFile } from './compressImage';

type OutputBackground = 'white' | 'transparent';
type Locale = 'ar' | 'en';
const copy = {
  ar: {
    title:'إزالة خلفية السيارة', subtitle:'ارفع صورة سيارتك، عاين النتيجة، ثم نزّلها.',
    uploadTitle:'أضف صورة السيارة', uploadHint:'اسحب الصورة إلى هنا أو اخترها من جهازك',
    choose:'اختيار صورة', camera:'التقاط صورة', formats:'JPG أو PNG أو WebP · حتى 12 ميجابايت',
    output:'الخلفية', white:'أبيض', transparent:'شفافة',
    process:'إزالة الخلفية', reprocess:'إعادة المعالجة', processing:'جارٍ إزالة الخلفية…',
    result:'معاينة النتيجة', download:'تنزيل PNG', change:'تغيير الصورة', reset:'البدء من جديد',
    remaining:'محاولات اليوم', local:'المعالجة تتم على جهازك', noAccount:'لا يلزم إنشاء حساب',
    ready:'اكتملت المعالجة', stale:'تغيّر اختيار الخلفية. أعد المعالجة لتحديث النتيجة.',
    errorType:'اختر صورة بصيغة JPG أو PNG أو WebP.', errorSize:'حجم الصورة يجب ألا يتجاوز 12 ميجابايت.',
    errorLimit:'انتهت محاولات اليوم على هذا المتصفح. حاول غداً.',
    errorGeneric:'تعذرت معالجة الصورة على هذا الجهاز. جرّب صورة أخرى.',
    quota:'من 3', guide:'صورة واحدة في كل مرة. تبقى الصورة الأصلية دون تعديل.',
    language:'English', downloadNotice:'راجع النتيجة قبل التنزيل.'
  },
  en: {
    title:'Remove car background', subtitle:'Upload a car photo, review the result, and download it.',
    uploadTitle:'Add a car photo', uploadHint:'Drop an image here or choose it from your device',
    choose:'Choose image', camera:'Use camera', formats:'JPG, PNG or WebP · Up to 12 MB',
    output:'Background', white:'White', transparent:'Transparent',
    process:'Remove background', reprocess:'Process again', processing:'Removing background…',
    result:'Preview result', download:'Download PNG', change:'Change image', reset:'Start over',
    remaining:'Today’s uses', local:'Processed on your device', noAccount:'No account required',
    ready:'Processing complete', stale:'The background choice changed. Process again to refresh the result.',
    errorType:'Choose a JPG, PNG or WebP image.', errorSize:'The image must be 12 MB or smaller.',
    errorLimit:'You have used today’s allowance in this browser. Try again tomorrow.',
    errorGeneric:'This image could not be processed on this device. Try another photo.',
    quota:'of 3', guide:'One photo at a time. Your original image stays unchanged.',
    language:'العربية', downloadNotice:'Review the result before downloading.'
  }
} as const;
const DAILY_LIMIT=3, MAX_FILE_SIZE=12*1024*1024;
function dayKey(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function readUsage(key:string){try{const n=Number(localStorage.getItem(key)||0);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0}catch{return 0}}
function formatSize(bytes:number){return bytes<1048576?`${Math.max(1,Math.round(bytes/1024))} KB`:`${(bytes/1048576).toFixed(1)} MB`}

export default function GuestStudio(){
  const [locale,setLocale]=useState<Locale>('ar');
  const usageKey=`mshkur_guest_${dayKey()}`;
  const [remaining,setRemaining]=useState(()=>Math.max(0,DAILY_LIMIT-readUsage(usageKey)));
  const [file,setFile]=useState<File|null>(null);
  const [sourceUrl,setSourceUrl]=useState<string|null>(null);
  const [resultUrl,setResultUrl]=useState<string|null>(null);
  const [resultBackground,setResultBackground]=useState<OutputBackground|null>(null);
  const [outputBackground,setOutputBackground]=useState<OutputBackground>('white');
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [dragging,setDragging]=useState(false);
  const sourceRef=useRef<string|null>(null), resultRef=useRef<string|null>(null);
  const galleryRef=useRef<HTMLInputElement>(null), cameraRef=useRef<HTMLInputElement>(null);
  const isArabic=locale==='ar', t=copy[locale];
  const resultIsCurrent=Boolean(resultUrl&&resultBackground===outputBackground);

  useEffect(()=>()=>{if(sourceRef.current)URL.revokeObjectURL(sourceRef.current);if(resultRef.current)URL.revokeObjectURL(resultRef.current)},[]);
  function clearResult(){if(resultRef.current)URL.revokeObjectURL(resultRef.current);resultRef.current=null;setResultUrl(null);setResultBackground(null)}
  function selectFile(next?:File){
    if(!next)return;
    setError('');setNotice('');
    if(!['image/jpeg','image/png','image/webp'].includes(next.type)){setError(t.errorType);return}
    if(next.size>MAX_FILE_SIZE){setError(t.errorSize);return}
    if(sourceRef.current)URL.revokeObjectURL(sourceRef.current);
    clearResult();
    const url=URL.createObjectURL(next);sourceRef.current=url;setSourceUrl(url);setFile(next);setProgress('');
  }
  function handleFileChange(event:ChangeEvent<HTMLInputElement>){selectFile(event.target.files?.[0]);event.target.value=''}
  function handleDrop(event:DragEvent<HTMLDivElement>){event.preventDefault();setDragging(false);selectFile(event.dataTransfer.files?.[0])}
  function reset(){
    if(busy)return;
    if(sourceRef.current)URL.revokeObjectURL(sourceRef.current);
    sourceRef.current=null;setSourceUrl(null);setFile(null);clearResult();setError('');setNotice('');setProgress('');
    if(galleryRef.current)galleryRef.current.value='';
    if(cameraRef.current)cameraRef.current.value='';
  }
  async function process(){
    if(!file||busy)return;
    if(remaining<=0){setError(t.errorLimit);return}
    setBusy(true);setError('');setNotice('');setProgress(isArabic?'تجهيز الصورة…':'Preparing image…');clearResult();
    try{
      const optimized=await compressImageFile(file,{maxEdge:1600,quality:0.88});
      const output=await runCarStudioPipeline(optimized,{
        model:'lite',quality:'quality',studioBg:outputBackground,
        contactShadow:outputBackground==='white',enhanceLight:true,refineMatte:true,
        onProgress:message=>setProgress(message)
      });
      resultRef.current=output.url;setResultUrl(output.url);setResultBackground(outputBackground);
      const used=readUsage(usageKey)+1;
      try{localStorage.setItem(usageKey,String(used))}catch{/* local quota is optional */}
      setRemaining(Math.max(0,DAILY_LIMIT-used));setProgress(t.ready);setNotice(t.downloadNotice);
    }catch(cause){setError(cause instanceof Error?cause.message:t.errorGeneric);setProgress('')}
    finally{setBusy(false)}
  }
  async function download(){
    if(!resultUrl||!resultIsCurrent)return;
    try{
      const blob=isFreeWatermarkEnabled()
        ?await applyFreeWatermark(resultUrl,{mode:'signature',position:'bottom-right',opacity:.7})
        :await(await fetch(resultUrl)).blob();
      const href=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=href;a.download=`mshkur-car-${outputBackground}.png`;document.body.appendChild(a);a.click();a.remove();
      window.setTimeout(()=>URL.revokeObjectURL(href),1500);
    }catch(cause){setError(cause instanceof Error?cause.message:t.errorGeneric)}
  }

  return <main className={`tool-home ${isArabic?'is-rtl':'is-ltr'}`} dir={isArabic?'rtl':'ltr'}>
    <header className="tool-topbar">
      <span className="tool-local-status"><i/>{t.local}</span>
      <button type="button" className="tool-language" onClick={()=>setLocale(v=>v==='ar'?'en':'ar')}>{t.language}</button>
    </header>
    <section className="tool-heading"><h1>{t.title}</h1><p>{t.subtitle}</p></section>
    <section className="tool-workspace">
      <div className="tool-canvas-column">
        <div className={`tool-canvas ${dragging?'is-dragging':''} ${outputBackground==='transparent'?'is-transparent':''}`}
          onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setDragging(false)}} onDrop={handleDrop}>
          {resultUrl&&sourceUrl?
            <div className="tool-result-area">
              <div className="tool-result-header"><strong>{t.result}</strong><span>{resultIsCurrent?t.ready:t.stale}</span></div>
              <BeforeAfterSlider before={sourceUrl} after={resultUrl} label={t.result}/>
            </div>:
            sourceUrl?
              <div className="tool-source-preview"><img src={sourceUrl} alt={isArabic?'الصورة الأصلية للسيارة':'Original car photo'}/><span>{file?.name} · {file?formatSize(file.size):''}</span></div>:
              <div className="tool-empty">
                <span className="tool-upload-icon"><UploadCloud size={30} strokeWidth={1.7}/></span>
                <strong>{t.uploadTitle}</strong><p>{t.uploadHint}</p>
                <div className="tool-upload-actions">
                  <button type="button" className="tool-primary" onClick={()=>galleryRef.current?.click()}><ImagePlus size={18}/>{t.choose}</button>
                  <button type="button" className="tool-secondary" onClick={()=>cameraRef.current?.click()}><Camera size={18}/>{t.camera}</button>
                </div>
                <small>{t.formats}</small>
              </div>}
          {dragging&&<div className="tool-drop-overlay">{t.choose}</div>}
        </div>
        {file&&<div className="tool-file-row"><span><Check size={15}/>{file.name}</span><button type="button" onClick={()=>galleryRef.current?.click()} disabled={busy}>{t.change}</button></div>}
        {notice&&<p className="tool-notice" role="status">{notice}</p>}
        {error&&<p className="tool-error" role="alert">{error}</p>}
      </div>
      <aside className="tool-controls">
        <section className="tool-control-card">
          <div className="tool-card-heading"><strong>{t.output}</strong><span>{t.remaining}: {remaining} {t.quota}</span></div>
          <div className="tool-background-options">
            <button type="button" className={outputBackground==='white'?'selected':''} onClick={()=>setOutputBackground('white')} aria-pressed={outputBackground==='white'}><span className="tool-swatch tool-swatch-white"/><span>{t.white}</span>{outputBackground==='white'&&<Check size={16}/>}</button>
            <button type="button" className={outputBackground==='transparent'?'selected':''} onClick={()=>setOutputBackground('transparent')} aria-pressed={outputBackground==='transparent'}><span className="tool-swatch tool-swatch-transparent"/><span>{t.transparent}</span>{outputBackground==='transparent'&&<Check size={16}/>}</button>
          </div>
          <button type="button" className="tool-primary tool-process" onClick={process} disabled={!file||busy||remaining<=0}>
            {busy?<LoaderCircle size={18} className="tool-spin"/>:<WandSparkles size={18}/>}
            {busy?t.processing:resultUrl?t.reprocess:t.process}
          </button>
          {progress&&<p className="tool-progress" role="status">{progress}</p>}
          {resultUrl&&<button type="button" className="tool-download" onClick={download} disabled={!resultIsCurrent}><ArrowDownToLine size={18}/>{t.download}</button>}
          {file&&<button type="button" className="tool-reset" onClick={reset} disabled={busy}><RefreshCw size={15}/>{t.reset}</button>}
        </section>
        <p className="tool-privacy"><ShieldCheck size={16}/>{t.noAccount}. {t.guide}</p>
      </aside>
    </section>
    <footer className="tool-footer">{t.local} · {t.remaining}: {remaining} {t.quota}</footer>
    <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFileChange}/>
    <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden onChange={handleFileChange}/>
  </main>;
}
