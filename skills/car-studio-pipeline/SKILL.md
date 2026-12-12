# car-studio-pipeline

مهارة تشغيلية في المتصفح: `src/mshkurImageEngine.ts` → `runCarStudioPipeline`.

## المكدس المفتوح
- إزالة الخلفية: `@bg0/browser` + BiRefNet lite (تنزيل مرة عند أول استخدام)
- WASM: تُنسخ ملفات ONNX إلى `public/onnx/` بواسطة `scripts/copy-onnx-wasm.mjs` (postinstall محلياً، وتشغيل صريح في CI). الـlockfile يحوي Transformers.js 4.3.0 كاعتماد مباشر اختياري و3.8.1 متداخلاً تحت BG0، مع نسختين من ONNX Runtime Web؛ يجب إثبات المطابقة في اختبار متصفح حقيقي.
- `scripts/apply-bg0-patch.mjs` لا يُستدعى في package scripts أو CI الحالي؛ لا تفترض أن patch مفعّل.
- ظل + خلفية + إضاءة + طمس: Canvas 2D (بدون ترخيص مدفوع)

## لا يُستخدم
- Remove.bg / Clipdrop / أي API مدفوع

## الاستدعاء
من `CarAdWorkflow` عبر `processCarAdImage`.
