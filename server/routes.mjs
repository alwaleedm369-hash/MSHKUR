import { randomUUID } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { registerAuthRoutes, requireAuth } from './auth.mjs';
import { db, nowIso, audit } from './db.mjs';
import { createJob, getJobForTenant, getSkills, listJobsForTenant, runJob, cancelJobForTenant, retryJobForTenant } from './engine/maestro.mjs';
import { classifyIntent } from './engine/intent.mjs';
import { generateWithLocalModel, getLocalModelStatus } from './engine/model-router.mjs';
import { listAgents } from './agents/registry.mjs';
import { createApproval, decideApproval, listApprovals } from './engine/policy.mjs';
import { readImageFile, storeImageDataUrl } from './storage.mjs';
import { executeWorkflow, getWorkflowForTenant, listWorkflows } from './engine/workflow.mjs';
import { registerMediaAndGrowthRoutes, consumeDailyUsage } from './media-growth-routes.mjs';
import { smartGraphRepository } from './graph-store.mjs';

const skillImportLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false });
function parseGithubSkillUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw Object.assign(new Error('رابط GitHub غير صالح'), { code:'invalid_source_url' }); }
  if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.search || url.hash) throw Object.assign(new Error('المصدر المسموح مستودع GitHub عام فقط'), { code:'unsupported_source' });
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 5 || parts[2] !== 'blob') throw Object.assign(new Error('استخدم رابط ملف SKILL.md بصيغة GitHub /blob/branch/path'), { code:'skill_file_required' });
  const [owner, name, , ref, ...fileParts] = parts;
  const filePath = fileParts.join('/');
  if (!/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(name) || !ref || filePath.split('/').pop().toLowerCase() !== 'skill.md') throw Object.assign(new Error('يجب أن ينتهي المسار بملف SKILL.md'), { code:'skill_file_required' });
  return { owner, name, ref, filePath, repository:owner+'/'+name };
}
async function githubJson(url) {
  const response = await fetch(url, { headers:{ Accept:'application/vnd.github+json', 'X-GitHub-Api-Version':'2022-11-28', 'User-Agent':'MSHKUR-Skill-Review' }, signal:AbortSignal.timeout(12000) });
  if (!response.ok) throw Object.assign(new Error(response.status===404?'لم يتم العثور على المستودع أو الملف':response.status===403?'تجاوز GitHub حد الطلبات مؤقتاً':'تعذر قراءة GitHub'), { code:'github_fetch_failed' });
  return response.json();
}
async function importSkillSource({url,tenantId,userId}) {
  const source=parseGithubSkillUrl(url);
  const apiBase='https://api.github.com/repos/'+encodeURIComponent(source.owner)+'/'+encodeURIComponent(source.name);
  const [file,license,commit] = await Promise.all([
    githubJson(apiBase+'/contents/'+source.filePath.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(source.ref)),
    githubJson(apiBase+'/license?ref='+encodeURIComponent(source.ref)),
    githubJson(apiBase+'/commits/'+encodeURIComponent(source.ref))
  ]);
  if (file.type!=='file' || !file.content || file.encoding!=='base64' || file.size>40000) throw Object.assign(new Error('ملف SKILL.md يجب أن يكون نصاً لا يتجاوز 40KB'), { code:'invalid_skill_file' });
  const content=Buffer.from(file.content.replace(/\s/g,''),'base64').toString('utf8');
  if (!content.trim() || /<script\b|javascript:|data:text\/html/i.test(content)) throw Object.assign(new Error('محتوى المهارة فارغ أو يحتوي صيغة غير مقبولة'), { code:'unsafe_skill_content' });
  const licenseSpdx=license.license?.spdx_id;
  if (!licenseSpdx || licenseSpdx==='NOASSERTION') throw Object.assign(new Error('لم يتم العثور على معرف ترخيص واضح؛ لا يمكن استيراد هذا المصدر'), { code:'license_required' });
  const commitSha=commit.sha;
  if (!/^[a-f0-9]{40}$/i.test(commitSha||'')) throw Object.assign(new Error('تعذر تثبيت نسخة المصدر'), { code:'commit_unpinned' });
  const heading=content.match(/^#\s+(.+)$/m);
  const skillName=(heading?.[1]||source.filePath.split('/').slice(-2,-1)[0]||'Imported skill').slice(0,120);
  const id=randomUUID(),now=nowIso();
  db.prepare(`INSERT INTO imported_skill_sources(id,tenant_id,imported_by,source_url,repository,source_path,source_ref,commit_sha,license_spdx,skill_name,skill_content,status,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,'review_required',?,?)`).run(id,tenantId,userId,url,source.repository,source.filePath,source.ref,commitSha,licenseSpdx,skillName,content,now,now);
  audit({tenantId,actorUserId:userId,eventType:'skill.source_imported',resourceType:'imported_skill_source',resourceId:id,details:{repository:source.repository,commitSha,licenseSpdx}});
  return {id,repository:source.repository,sourcePath:source.filePath,commitSha,licenseSpdx,skillName,status:'review_required'};
}
export function registerRoutes(app) {
  registerMediaAndGrowthRoutes(app);
  registerAuthRoutes(app);

  // Smart Graph sync is bound to the authenticated account and tenant.
  app.get('/api/graph/snapshot', requireAuth, (req,res) => {
    const snapshot=smartGraphRepository.snapshot({userId:req.user.id,workspaceId:req.user.tenantId});
    res.set('Cache-Control','private, no-store');
    return res.json({snapshot});
  });
  app.post('/api/graph/sync', requireAuth, (req,res) => {
    const nodes=Array.isArray(req.body?.nodes)?req.body.nodes:[];
    const edges=Array.isArray(req.body?.edges)?req.body.edges:[];
    if(nodes.length>100||edges.length>250) return res.status(413).json({error:'graph_batch_too_large'});
    const actor={userId:req.user.id,workspaceId:req.user.tenantId};
    const allowedNodes=new Set(['assistant','task','evidence','approval','execution','workflow','skill','integration','permission']);
    const allowedEdges=new Set(['EXECUTED_AS','REQUIRES_APPROVAL','VERIFIED_BY','USES_SKILL','DEPENDS_ON','REQUIRES_PERMISSION','DERIVED_FROM','SCOPED_TO']);
    try {
      const sync=db.transaction(()=>{
        for(const node of nodes) {
          if(!node||typeof node.id!=='string'||node.id.length>180||!allowedNodes.has(node.type)||typeof node.label!=='string'||node.label.length>240)
            throw Object.assign(new Error('Invalid graph node'),{code:'invalid_graph_node'});
          const data=node.data&&typeof node.data==='object'&&!Array.isArray(node.data)?node.data:{};
          if(JSON.stringify(data).length>12000) throw Object.assign(new Error('Graph node data too large'),{code:'graph_data_too_large'});
          smartGraphRepository.upsertScopedNode({id:node.id,type:node.type,label:node.label,data,provenance:{source:'authenticated-task-sync'},sensitivity:'internal'},actor);
        }
        for(const edge of edges) {
          if(!edge||typeof edge.id!=='string'||edge.id.length>220||!allowedEdges.has(edge.type)||typeof edge.from!=='string'||typeof edge.to!=='string')
            throw Object.assign(new Error('Invalid graph edge'),{code:'invalid_graph_edge'});
          const from=smartGraphRepository.getNode(edge.from,actor),to=smartGraphRepository.getNode(edge.to,actor);
          if(!from||!to) throw Object.assign(new Error('Graph edge endpoint is outside the authenticated scope'),{code:'graph_scope_violation'});
          try { smartGraphRepository.addEdge({id:edge.id,type:edge.type,from:edge.from,to:edge.to,metadata:{source:'authenticated-task-sync'}}); }
          catch(error) {
            const duplicate=db.prepare('SELECT id FROM smart_graph_edges WHERE type=? AND from_id=? AND to_id=?').get(edge.type,edge.from,edge.to);
            if(!duplicate) throw error;
          }
        }
      });
      sync();
      audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'graph.synced',resourceType:'smart_graph',details:{nodes:nodes.length,edges:edges.length}});
      return res.json({ok:true,snapshot:smartGraphRepository.snapshot(actor)});
    } catch(error) {
      return res.status(400).json({error:error.code||'graph_sync_failed',message:error.message});
    }
  });

  app.get('/api/imported-skills', requireAuth, (req,res) => {
    const rows=db.prepare('SELECT id,repository,source_path,source_ref,commit_sha,license_spdx,skill_name,status,review_note,created_at FROM imported_skill_sources WHERE tenant_id=? ORDER BY created_at DESC LIMIT 30').all(req.user.tenantId);
    return res.json({imports:rows});
  });
  app.post('/api/imported-skills/github', requireAuth, skillImportLimiter, async (req,res) => {
    if(!['owner','admin'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    if(typeof req.body?.url!=='string'||req.body.url.length>1000) return res.status(400).json({error:'invalid_source_url'});
    try { const imported=await importSkillSource({url:req.body.url,tenantId:req.user.tenantId,userId:req.user.id}); return res.status(201).json({imported}); }
    catch(error){ return res.status(400).json({error:error.code||'import_failed',message:error.message}); }
  });
  app.post('/api/imported-skills/:id/review', requireAuth, (req,res) => {
    if(!['owner','admin'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const status=req.body?.status;
    if(!['approved','rejected'].includes(status)) return res.status(400).json({error:'invalid_review_status'});
    const result=db.prepare("UPDATE imported_skill_sources SET status=?,review_note=?,updated_at=? WHERE id=? AND tenant_id=? AND status='review_required'").run(status,String(req.body?.note||'').slice(0,500),nowIso(),req.params.id,req.user.tenantId);
    if(!result.changes) return res.status(404).json({error:'not_found_or_already_reviewed'});
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'skill.source_reviewed',resourceType:'imported_skill_source',resourceId:req.params.id,details:{status}});
    return res.json({id:req.params.id,status});
  });
  app.get('/api/workflows', requireAuth, (_req,res) => res.json({workflows:listWorkflows()}));
  app.post('/api/workflows/:workflowId/run', requireAuth, async (req,res) => {
    const { vehicleId }=req.body||{};
    if(typeof vehicleId!=='string')return res.status(400).json({error:'vehicle_id_required'});
    try{
      consumeDailyUsage(req.user.tenantId,req.user.id,'ad_drafts');
      const workflow=await executeWorkflow({workflowId:req.params.workflowId,tenantId:req.user.tenantId,userId:req.user.id,input:{vehicleId}});
      return res.status(workflow.status==='succeeded'?200:422).json({workflow});
    }catch(error){return res.status(error.code==='daily_limit_reached'?429:error.code==='vehicle_not_found'?404:400).json({error:error.code||'workflow_failed',message:error.message});}
  });
  app.get('/api/workflows/:id', requireAuth, (req,res) => {
    const workflow=getWorkflowForTenant(req.params.id,req.user.tenantId);
    return workflow?res.json({workflow}):res.status(404).json({error:'not_found'});
  });
  app.get('/api/skills', requireAuth, (_req,res) => res.json({ skills:getSkills() }));
  app.get('/api/agents', requireAuth, (_req,res) => res.json({ agents:listAgents() }));
  app.get('/api/assistant/status', requireAuth, (_req,res) => res.json({ orchestration:'deterministic-local', model:getLocalModelStatus(), paidFallback:false }));
  app.post('/api/assistant/chat', requireAuth, async (req,res) => {
    const { message } = req.body || {};
    if(typeof message!=='string'||!message.trim()||message.length>6000) return res.status(400).json({error:'invalid_message'});
    try {
      consumeDailyUsage(req.user.tenantId,req.user.id,'assistant_messages');
      const result=await generateWithLocalModel({messages:[{role:'system',content:'أنت مساعد مشكور. لا تخترع حقائق عن السيارات أو المستخدم. لا تنفذ إجراءات خارجية. أجب بالعربية بوضوح.'},{role:'user',content:message.trim()}]});
      audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'assistant.local_model',resourceType:'conversation',details:{model:result.model}});
      return res.json({reply:result.content,provider:result.provider,model:result.model});
    } catch(error) {
      return res.status(error.code==='daily_limit_reached'?429:error.code==='local_model_not_configured'?503:502).json({error:error.code||'local_model_error',message:error.message});
    }
  });
  app.post('/api/assistant/plan', requireAuth, (req,res) => {
    const { request } = req.body || {};
    if (typeof request !== 'string' || request.length > 2000) return res.status(400).json({ error:'invalid_request' });
    const intent=classifyIntent(request);
    return res.json({ intent, agents:listAgents().filter(agent => !intent.skillId || agent.skills.includes(intent.skillId)) });
  });

  // Growth reporting uses measured experiment results and separately verified revenue.
  app.get('/api/growth/experiments', requireAuth, (req,res) => {
    const experiments=db.prepare('SELECT * FROM growth_experiments WHERE tenant_id=? ORDER BY created_at DESC LIMIT 100').all(req.user.tenantId)
      .map(row=>({...row,baseline:JSON.parse(row.baseline_json),result:JSON.parse(row.result_json),baseline_json:undefined,result_json:undefined}));
    return res.json({experiments});
  });
  app.post('/api/growth/experiments', requireAuth, (req,res) => {
    if(!['owner','admin','marketer'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const body=req.body||{}, title=String(body.title||'').trim(), hypothesis=String(body.hypothesis||'').trim(), channel=String(body.channel||'').trim();
    if(!title||title.length>180||!hypothesis||hypothesis.length>1200||!channel||channel.length>80) return res.status(400).json({error:'invalid_experiment'});
    const baseline=body.baseline&&typeof body.baseline==='object'&&!Array.isArray(body.baseline)?body.baseline:{};
    if(JSON.stringify(baseline).length>8000) return res.status(400).json({error:'baseline_too_large'});
    const id=randomUUID(),now=nowIso();
    db.prepare("INSERT INTO growth_experiments(id,tenant_id,created_by,title,hypothesis,channel,status,baseline_json,result_json,created_at,updated_at) VALUES(?,?,?,?,?,?,'planned',?,'{}',?,?)")
      .run(id,req.user.tenantId,req.user.id,title,hypothesis,channel,JSON.stringify(baseline),now,now);
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'growth.experiment_created',resourceType:'growth_experiment',resourceId:id});
    return res.status(201).json({experiment:{id,title,hypothesis,channel,status:'planned',baseline}});
  });
  app.patch('/api/growth/experiments/:id', requireAuth, (req,res) => {
    if(!['owner','admin','marketer'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const row=db.prepare('SELECT * FROM growth_experiments WHERE id=? AND tenant_id=?').get(req.params.id,req.user.tenantId);
    if(!row) return res.status(404).json({error:'not_found'});
    const body=req.body||{},allowed=['planned','running','completed','stopped'];
    const status=body.status??row.status;
    if(!allowed.includes(status)) return res.status(400).json({error:'invalid_status'});
    const result=body.result&&typeof body.result==='object'&&!Array.isArray(body.result)?body.result:JSON.parse(row.result_json);
    if(JSON.stringify(result).length>12000) return res.status(400).json({error:'result_too_large'});
    const now=nowIso(),startedAt=status==='running'?(row.started_at||now):row.started_at,endedAt=['completed','stopped'].includes(status)?now:null;
    db.prepare('UPDATE growth_experiments SET status=?,result_json=?,started_at=?,ended_at=?,updated_at=? WHERE id=? AND tenant_id=?')
      .run(status,JSON.stringify(result),startedAt,endedAt,now,row.id,req.user.tenantId);
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'growth.experiment_updated',resourceType:'growth_experiment',resourceId:row.id,details:{status}});
    return res.json({ok:true,id:row.id,status,result});
  });
  app.get('/api/growth/revenue', requireAuth, (req,res) => {
    const rows=db.prepare('SELECT id,experiment_id,amount_sar,source,reference,evidence_url,status,occurred_at,created_at FROM growth_revenue WHERE tenant_id=? ORDER BY occurred_at DESC LIMIT 200').all(req.user.tenantId);
    const totals=db.prepare("SELECT COALESCE(SUM(CASE WHEN status='verified' THEN amount_sar ELSE 0 END),0) AS verified_sar,COALESCE(SUM(CASE WHEN status='pending' THEN amount_sar ELSE 0 END),0) AS pending_sar FROM growth_revenue WHERE tenant_id=?").get(req.user.tenantId);
    return res.json({revenue:rows,totals});
  });
  app.post('/api/growth/revenue', requireAuth, (req,res) => {
    if(!['owner','admin','marketer'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const body=req.body||{},amount=Number(body.amountSar),source=String(body.source||'').trim(),reference=String(body.reference||'').trim();
    if(!Number.isFinite(amount)||amount<0||amount>100000000||!source||source.length>80||!reference||reference.length>180) return res.status(400).json({error:'invalid_revenue_record'});
    const experimentId=body.experimentId||null;
    if(experimentId&&!db.prepare('SELECT id FROM growth_experiments WHERE id=? AND tenant_id=?').get(experimentId,req.user.tenantId)) return res.status(404).json({error:'experiment_not_found'});
    const evidenceUrl=typeof body.evidenceUrl==='string'&&/^https:\/\//i.test(body.evidenceUrl)?body.evidenceUrl.slice(0,1000):null;
    const id=randomUUID(),now=nowIso();
    try {
      db.prepare("INSERT INTO growth_revenue(id,tenant_id,experiment_id,created_by,amount_sar,source,reference,evidence_url,status,occurred_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
        .run(id,req.user.tenantId,experimentId,req.user.id,amount,source,reference,evidenceUrl,'pending',body.occurredAt&&Number.isFinite(Date.parse(body.occurredAt))?new Date(body.occurredAt).toISOString():now,now,now);
    } catch(error) {
      if(String(error.message).includes('UNIQUE')) return res.status(409).json({error:'duplicate_revenue_reference'});
      throw error;
    }
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'growth.revenue_recorded',resourceType:'growth_revenue',resourceId:id,details:{amountSar:amount,experimentId}});
    return res.status(201).json({revenue:{id,amountSar:amount,status:'pending',note:'لا يدخل هذا المبلغ ضمن الإيراد المحقق قبل التحقق.'}});
  });
  app.post('/api/growth/revenue/:id/verify', requireAuth, (req,res) => {
    if(!['owner','admin'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const row=db.prepare("SELECT * FROM growth_revenue WHERE id=? AND tenant_id=? AND status='pending'").get(req.params.id,req.user.tenantId);
    if(!row) return res.status(404).json({error:'pending_revenue_not_found'});
    if(!row.evidence_url&&!String(req.body?.evidenceNote||'').trim()) return res.status(400).json({error:'evidence_required'});
    db.prepare("UPDATE growth_revenue SET status='verified',updated_at=? WHERE id=? AND tenant_id=? AND status='pending'").run(nowIso(),row.id,req.user.tenantId);
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'growth.revenue_verified',resourceType:'growth_revenue',resourceId:row.id,details:{amountSar:row.amount_sar,experimentId:row.experiment_id}});
    return res.json({ok:true,id:row.id,status:'verified'});
  });

  app.get('/api/audit', requireAuth, (req,res) => {
    if(!['owner','admin'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const events=db.prepare('SELECT id,actor_user_id,event_type,resource_type,resource_id,details_json,created_at FROM audit_events WHERE tenant_id=? ORDER BY created_at DESC LIMIT 100').all(req.user.tenantId).map(row=>({...row,details:JSON.parse(row.details_json),details_json:undefined}));
    return res.json({events});
  });
  app.get('/api/approvals', requireAuth, (req,res) => res.json({ approvals:listApprovals(req.user.tenantId) }));
  app.post('/api/approvals', requireAuth, (req,res) => {
    try { return res.status(201).json({ approval:createApproval({tenantId:req.user.tenantId,userId:req.user.id,actionType:req.body?.actionType,payload:req.body?.payload}) }); }
    catch(error){ return res.status(400).json({ error:error.code || 'approval_rejected', message:error.message }); }
  });
  app.post('/api/approvals/:id/decision', requireAuth, (req,res) => {
    try { const result=decideApproval({tenantId:req.user.tenantId,userId:req.user.id,role:req.user.role,approvalId:req.params.id,decision:req.body?.decision}); return result ? res.json({approval:result}) : res.status(404).json({error:'not_found'}); }
    catch(error){ return res.status(error.code==='forbidden'?403:400).json({error:error.code || 'decision_failed',message:error.message}); }
  });
  app.get('/api/files/:id', requireAuth, (req,res) => {
    try {
      const {buffer,file}=readImageFile(req.params.id,req.user.tenantId);
      res.set('Content-Type',file.mime_type);
      res.set('Content-Length',String(file.size_bytes));
      res.set('Cache-Control','private, no-store');
      res.set('X-Content-Type-Options','nosniff');
      return res.status(200).send(buffer);
    } catch { return res.status(404).json({error:'not_found'}); }
  });
  app.post('/api/tasks', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }), requireAuth, (req,res) => {
    const { skillId, input:rawInput } = req.body || {};
    if (typeof skillId !== 'string' || !rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) return res.status(400).json({ error:'invalid_task' });
    try {
      if(['image-optimize','license-plate-blur-region'].includes(skillId)) consumeDailyUsage(req.user.tenantId,req.user.id,'image_jobs');
      const manifest=getSkills().find(skill=>skill.id===skillId);
      if(!manifest) return res.status(404).json({error:'skill_not_found'});
      if(manifest.runtime==='browser') return res.status(400).json({error:'skill_requires_browser_runtime'});
      const input={...rawInput};
      if(['image-optimize','license-plate-blur-region'].includes(skillId)) {
        if(input.imageBase64) {
          const stored=storeImageDataUrl(input.imageBase64,{tenantId:req.user.tenantId,userId:req.user.id});
          delete input.imageBase64;
          input.imageFileId=stored.id;
        } else if(input.imageFileId) {
          readImageFile(input.imageFileId,req.user.tenantId);
        } else return res.status(400).json({error:'image_required'});
      }
      const job = createJob({ tenantId:req.user.tenantId, userId:req.user.id, skillId, input });
      runJob(job.id).catch(() => {});
      return res.status(202).json(job);
    } catch (error) { return res.status(error.code==='daily_limit_reached'?429:400).json({ error:error.code || 'task_rejected', message:error.message }); }
  });
  app.get('/api/tasks', requireAuth, (req,res) => res.json({ tasks:listJobsForTenant(req.user.tenantId) }));
  app.post('/api/tasks/:id/cancel', requireAuth, (req,res) => {
    const task=cancelJobForTenant(req.params.id,req.user.tenantId,req.user.id);
    return task?res.json({task}):res.status(404).json({error:'not_found'});
  });
  app.post('/api/tasks/:id/retry', requireAuth, async (req,res) => {
    try {
      const task=await retryJobForTenant(req.params.id,req.user.tenantId,req.user.id);
      return task?res.status(202).json({task}):res.status(404).json({error:'not_found'});
    } catch(error) {
      return res.status(error.code==='job_not_retryable'?409:400).json({error:error.code||'retry_failed',message:error.message});
    }
  });
  app.get('/api/tasks/:id', requireAuth, (req,res) => {
    const job = getJobForTenant(req.params.id, req.user.tenantId);
    return job ? res.json({ task:job }) : res.status(404).json({ error:'not_found' });
  });
  app.get('/api/vehicles', requireAuth, (req,res) => {
    const rows = db.prepare('SELECT id,make,model,trim,year,mileage,fuel,transmission,color,price,currency,city,status,notes,created_at,updated_at FROM vehicles WHERE tenant_id=? ORDER BY created_at DESC').all(req.user.tenantId);
    res.json({ vehicles:rows });
  });
  app.put('/api/vehicles/:id', requireAuth, (req,res) => {
    const current=db.prepare('SELECT * FROM vehicles WHERE id=? AND tenant_id=?').get(req.params.id,req.user.tenantId);
    if(!current) return res.status(404).json({error:'not_found'});
    const v=req.body||{};
    const fields=['make','model','trim','year','mileage','fuel','transmission','color','price','city','notes'];
    const next={};
    for(const key of fields) if(v[key]!==undefined) next[key]=v[key];
    if(next.year!==undefined && next.year!==null && (!Number.isInteger(next.year)||next.year<1950||next.year>new Date().getFullYear()+1)) return res.status(400).json({error:'invalid_year'});
    if(next.price!==undefined && next.price!==null && (typeof next.price!=='number'||next.price<0)) return res.status(400).json({error:'invalid_price'});
    if(next.mileage!==undefined && next.mileage!==null && (typeof next.mileage!=='number'||next.mileage<0)) return res.status(400).json({error:'invalid_mileage'});
    const merged={...current,...next,updated_at:nowIso()};
    const params={id:current.id,tenant_id:req.user.tenantId,make:merged.make,model:merged.model,trim:merged.trim,year:merged.year,mileage:merged.mileage,fuel:merged.fuel,transmission:merged.transmission,color:merged.color,price:merged.price,city:merged.city,notes:merged.notes,updated_at:merged.updated_at};
    db.prepare(`UPDATE vehicles SET make=@make,model=@model,trim=@trim,year=@year,mileage=@mileage,fuel=@fuel,transmission=@transmission,color=@color,price=@price,city=@city,notes=@notes,updated_at=@updated_at WHERE id=@id AND tenant_id=@tenant_id`).run(params);
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'vehicle.updated',resourceType:'vehicle',resourceId:current.id});
    return res.json({vehicle:db.prepare('SELECT id,make,model,trim,year,mileage,fuel,transmission,color,price,currency,city,status,notes,created_at,updated_at FROM vehicles WHERE id=? AND tenant_id=?').get(current.id,req.user.tenantId)});
  });
  app.delete('/api/vehicles/:id', requireAuth, (req,res) => {
    if(!['owner','admin'].includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    const result=db.prepare('DELETE FROM vehicles WHERE id=? AND tenant_id=?').run(req.params.id,req.user.tenantId);
    if(!result.changes) return res.status(404).json({error:'not_found'});
    audit({tenantId:req.user.tenantId,actorUserId:req.user.id,eventType:'vehicle.deleted',resourceType:'vehicle',resourceId:req.params.id});
    return res.status(204).end();
  });

  app.post('/api/vehicles', requireAuth, (req,res) => {
    const v = req.body || {};
    const allowed = ['make','model','trim','year','mileage','fuel','transmission','color','price','city','notes'];
    const record = {};
    for (const key of allowed) if (v[key] !== undefined) record[key] = v[key];
    if (typeof record.make !== 'string' || !record.make.trim() || typeof record.model !== 'string' || !record.model.trim()) return res.status(400).json({ error:'make_and_model_required' });
    if (record.year !== undefined && (!Number.isInteger(record.year) || record.year < 1950 || record.year > new Date().getFullYear()+1)) return res.status(400).json({ error:'invalid_year' });
    if (record.price !== undefined && (typeof record.price !== 'number' || record.price < 0)) return res.status(400).json({ error:'invalid_price' });
    if (record.mileage !== undefined && (typeof record.mileage !== 'number' || record.mileage < 0)) return res.status(400).json({ error:'invalid_mileage' });
    if (record.trim !== undefined && (typeof record.trim !== 'string' || record.trim.length > 80)) return res.status(400).json({ error:'invalid_trim' });
    const id = randomUUID(), now = nowIso();
    db.prepare(`INSERT INTO vehicles(id,tenant_id,created_by,make,model,trim,year,mileage,fuel,transmission,color,price,city,notes,created_at,updated_at)
      VALUES(@id,@tenant_id,@created_by,@make,@model,@trim,@year,@mileage,@fuel,@transmission,@color,@price,@city,@notes,@created_at,@updated_at)`)
      .run({ id, tenant_id:req.user.tenantId, created_by:req.user.id, make:record.make.trim(), model:record.model.trim(), trim:record.trim||null, year:record.year||null, mileage:record.mileage??null, fuel:record.fuel||null, transmission:record.transmission||null, color:record.color||null, price:record.price??null, city:record.city||null, notes:record.notes||null, created_at:now, updated_at:now });
    audit({ tenantId:req.user.tenantId, actorUserId:req.user.id, eventType:'vehicle.created', resourceType:'vehicle', resourceId:id });
    return res.status(201).json({ vehicle:db.prepare('SELECT id,make,model,trim,year,mileage,fuel,transmission,color,price,currency,city,status,notes,created_at,updated_at FROM vehicles WHERE id=? AND tenant_id=?').get(id,req.user.tenantId) });
  });
}
