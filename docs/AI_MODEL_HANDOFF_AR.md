# MSHKUR — تسليم شامل للنماذج والوكلاء والمطورين

> **تحديث الحالة — 12 ديسمبر 2026:** هذا الدليل يحتوي مقاطع تاريخية من 29 نوفمبر 2026. لا تعتمد commits أو حالات نشره القديمة بوصفها الحالية. ارجع إلى [AI_HANDOFF.md](AI_HANDOFF.md) للحالة الحية. أساس الكود الذي اجتاز `verify` ونشر Pages هو `53038add3c12a2663cdbbe3ed21f365c526674ba`. الاستضافة الثابتة لا تشغّل Express/SQLite، لذلك نجاح Pages لا يثبت عمل تسجيل الدخول المحمي. استوديو الدفعات نموذج أولي، واللوحة والزجاج يدويان، والظل اصطناعي، واختبار الأجهزة الفعلية لم يكتمل. تاريخ الفروع محفوظ في `archive/legacy-branches-2026-12-12`؛ لا تحذف فرع الأرشيف أو فرع الأمان أو `main`.

**النسخة التاريخية لهذا الدليل:** 29 نوفمبر 2026 (UTC+3)  
**المستودع المرجعي:** https://github.com/alwaleedm369-hash/MSHKUR  
**الفرع الأساسي:** `main`  
**آخر دمج:** PR #60 — `dcb100d010a85744972cdd1bb2d473768f9a108f`  
**فرع الميزة المدموج:** `feat/g1-home-photo-first-ux`

> هذا الملف نقطة البدء الإلزامية لأي نموذج/وكيل جديد. المستودع هو مصدر الحقيقة؛ لا تعتمد على محادثة سابقة أو ادعاءات غير مدعومة بسجل CI أو كود.

## 1) روابط العمل

- GitHub repository: https://github.com/alwaleedm369-hash/MSHKUR
- GitHub main: https://github.com/alwaleedm369-hash/MSHKUR/tree/main
- Pull request #60 (merged): https://github.com/alwaleedm369-hash/MSHKUR/pull/60
- GitHub Pages preview: https://alwaleedm369-hash.github.io/MSHKUR/
- Vercel project: https://vercel.com/alwaleedm369-5746/mshkur
- Vercel deployment associated with merged PR: https://vercel.com/alwaleedm369-5746/mshkur/41uG4UXMT3p3zdRhNGMVDhNho6io
- Earlier failing Vercel deployment (investigate, do not present as live): https://vercel.com/alwaleedm369-5746/mshkur/66b8oUh2fa6AArM7BSSQofsouboN

## 2) Read first — mandatory intake

1. `docs/constitution/MSHKUR_BUILD_CONSTITUTION.md`
2. `docs/constitution/TEAM_EXECUTION_PROMPT.md`
3. `docs/AI_CONTEXT.md`
4. `docs/AI_HANDOFF.md`
5. `docs/AI_CHANGELOG.md`
6. `docs/AI_PROJECT_CHAT_INSTRUCTIONS.md`
7. `docs/ARCHITECTURE_AR.md`
8. `docs/ROADMAP_AR.md`, `docs/MSHKUR_FINAL_EXECUTION_PLAN_AR.md`
9. `docs/UX_DESIGN_RULES.md`, `docs/SITE_STRUCTURE_AND_HOME_UX_AR.md`
10. `docs/engine/MSHKUR_ENGINE_MASTER_AR.md`, `docs/engine/MSHKUR_AIBG_ENGINE_CONTRACT_AR.md`, `docs/engine/AGENTS_SKILLS_WORKFLOW_AR.md`
11. `docs/skills/SKILL_CONTRACT.md`, `skills/registry.json`, `workflows/registry.json`
12. Inspect current `src/App.tsx`, `src/styles.css`, `src/photoStorage.ts`, `server/`, `src/shared/skills/`, `src/shared/graph/` and tests before changing anything.

## 3) Current product status

### Implemented / verified in source
- React 19 + TypeScript + Vite + PWA front end.
- First screen opens Photo Studio (Gate 1, PR #60).
- No public brand lockup and no bottom navigation in the main shell.
- Light workspace surface with quiet dotted texture.
- Service explorer: Vehicle Photo Studio is presented as available; Ad Studio and Dealers/Inventory are explicitly marked not connected.
- Photo import from device/camera, JPEG/PNG/WebP validation, 20 MB per file.
- Browser-local background removal via `@bg0/browser` with Transformers/ONNX runtime dependency; not a proprietary trained MSHKUR model.
- Original file remains distinct from derived output; IndexedDB-backed local photo records.
- Before/after comparison after actual processing, review/approval and download flows.
- Existing skills, manifests, workflow registry, test suite and Smart Graph modules are present; inspect actual handlers before claiming every registry entry is active.

### Not verified / not connected — do not claim otherwise
- Google OAuth, Google Drive/Gmail/Calendar live integration.
- WhatsApp Business API.
- Cloud storage, multi-device sync, team invitations and production multi-tenant operations.
- AI video or voice provider integrations (including names such as Open HeyField / Voice Studio until identity, licence, endpoint and integration are verified).
- Automatic number-plate detection; current plate blur skill is manual region selection.
- Production readiness, load/cost capacity, real mobile-device visual QA.
- Vercel deployment for the latest main commit.

### Visual assets
Project/library assets previously inspected contained UI mockups and unrelated interface images, but no verified same-vehicle original/processed image pair. Do not create a fake before/after hero or substitute stock photos. Add a preloaded sample only after matching source/result images and rights are verified.

## 4) Architecture / stack

- Front end: React + TypeScript + Vite + PWA; Arabic RTL and English locale.
- API/backend: Node.js + Express in `server/`.
- Database direction/current code: SQLite/better-sqlite3; validate persistence and hosting assumptions.
- Image tools: `@bg0/browser`, Transformers.js optional dependency, ONNX/WASM assets, Canvas/Sharp utilities.
- Local photo persistence: IndexedDB in `src/photoStorage.ts`; this is not cloud account storage.
- Skill catalogue: `skills/`, registry `skills/registry.json`, shared runtime `src/shared/skills/`.
- Workflows: `workflows/registry.json`.
- Graph layer: `src/shared/graph/`; see `docs/architecture/MSHKUR_SMART_GRAPH_AND_TRAINING_AR.md`.
- MCP server entry: `server/mcp/index.mjs`; do not assume external identities/servers are connected.
- Build runtime: Node >=22.

## 5) Skills and workflows to inspect/reuse

Skills in registry (verify implementation and handler before invoking):
- `background-remove` — browser BG0 background removal.
- `image-optimize` — image orientation/format/size optimization.
- `license-plate-blur-region` — manual region blur, not auto detection.
- `studio-composite` — local studio background/shadow composition.
- `lighting-enhance` — basic Canvas adjustments.
- `car-studio-pipeline` — combined browser-side image pipeline.
- `vehicle-mask-review` — mask quality checks.
- `vehicle-batch-process` — sequential batch processing.
- `vehicle-validate` — vehicle data validation.
- `vehicle-ad-copy` — factual editable ad draft from supplied fields only.
- `founder` — inspect/research/repair/verify/document.

Workflow registry:
- `vehicle-ad-draft`
- `car-studio-ad`
- `vehicle-photo-batch` (approval required)

Each skill must have schema, real handler, permissions, error policy, tests, version and licence. A markdown prompt alone is not a working skill.

## 6) Local developer commands

```bash
node --version   # >= 22
npm ci
npm test
npm run typecheck
npm run build
npm run dev
npm run preview
```

Backend and integrations:
```bash
npm start
npm run check:env
npm run db:check
npm run mcp:stdio
npm run mcp:identities
```
Do not paste secrets into chat, commits, screenshots or handoff docs. Use the host's encrypted environment-variable settings and least-privilege tokens.

## 7) CI and deployment evidence

PR #60 head SHA `30e8b2a2ec6e8622f568f5912a9b792203ed1c74` passed:
- `verify` (tests, TypeScript, production build)
- `MSHKUR AIBG Verification`
- `Vehicle Studio Production Gate`
- `Smart Graph Runtime Tests`

PR #60 was squash-merged into main at `dcb100d010a85744972cdd1bb2d473768f9a108f`.

GitHub Pages workflow `.github/workflows/deploy-pages.yml` deploys on push to main and runs tests/build before publishing. Check Actions for the run on the merge SHA before claiming that the latest version is live.

Vercel: the GitHub check was pending after merge; the Vercel team access consent is required for this connection to inspect/manage the project. A Vercel bot comment on PR #60 showed a failed deployment for a project configuration with rootDirectory `server`; investigate build configuration and deployment logs. Do not change rootDirectory or build commands without inspecting `vercel.json`, project settings and deployment events.

## 8) Current Gate / next work sequence

- Gate 0 baseline recovery: completed and merged earlier.
- Gate 1 home/photo-first shell: implemented and merged via PR #60; verify current Pages build and do responsive visual QA.
- Gate 2: validate first real background-removal skill on a representative photo set; measure edge quality, glass/wheels/mirrors, time, memory and failure states.
- Gate 3: result editing/gallery, original/derived lifecycle, deletion/export and privacy controls.
- Next: add preloaded sample only when the correct same-car before/after pair is available; do not synthesize evidence.
- Then: Ad Studio integration with approved photo assets and verified vehicle fields.
- Later: Dealer Workspace, iAI, assistants/agents, durable queues, account/cloud storage, WhatsApp/MCP/Google integrations only after credentials, security review and end-to-end tests.

## 9) Non-negotiable engineering and UX rules

- Tool → Input → Execute → Result; mobile-first, Arabic RTL, responsive, accessible.
- Preserve existing working code; inspect before edit.
- KeepOriginal: never overwrite source image; preserve traceable derivatives.
- No fake outputs, fake progress, stock image mislabelled as result, or fake integration status.
- Every control must perform its stated action.
- No external publish/send/delete/payment or other consequential side effect without explicit approval.
- Verify provider identity, API, licence, costs, data handling and deployment before integrating.
- Run relevant tests and update handoff + changelog on every session.
- Report implemented / partially verified / unverified separately.

## 10) Required response format for the next agent

At intake, report: (1) commit/branch, (2) current gate, (3) verified checks, (4) unverified integrations, (5) top blockers. Then continue the next smallest testable task; do not ask the owner to repeat known context. Update `docs/AI_HANDOFF.md` and append `docs/AI_CHANGELOG.md` at the end of each work session.
