import { InMemorySmartGraphRepository } from './smartGraph.mjs';
import type { AssistantTask } from '@shared/runtime/taskRuntime';

const STORAGE_KEY = 'mshkur-smart-graph-task-projection-v1';
const OWNER = 'workspace-owner';
const WORKSPACE = 'mshkur-founder-workspace';
let graph: InMemorySmartGraphRepository | null = null;

function getGraph() {
  if (graph) return graph;
  graph = new InMemorySmartGraphRepository();
  try {
    const snapshot = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"nodes":[],"edges":[]}');
    for (const node of snapshot.nodes ?? []) {
      try { graph.addNode(node); } catch { /* already projected */ }
    }
    for (const edge of snapshot.edges ?? []) {
      try { graph.addEdge(edge); } catch { /* endpoint or duplicate guard */ }
    }
  } catch { /* first run or unavailable storage */ }
  return graph;
}

export function projectTaskToSmartGraph(task: AssistantTask) {
  const repo = getGraph();
  const scope = { visibility: 'private' as const, ownerId: OWNER, workspaceId: WORKSPACE };
  const actor = { userId: OWNER, workspaceId: WORKSPACE };
  const taskId = `task:${task.taskId}`;
  const assistantId = `assistant:${task.assignedAssistantId}`;
  const ensureNode = (node: Parameters<InMemorySmartGraphRepository['addNode']>[0]) => {
    if (!repo.getNode(node.id, actor)) {
      try { repo.addNode(node); } catch { /* stable id already exists */ }
    }
  };
  ensureNode({ id: assistantId, type: 'assistant', label: task.assignedAssistantId, scope, data: { assistantId: task.assignedAssistantId, role: 'runtime-routed-assistant' }, provenance: { sourceId: 'taskRuntime' } });
  ensureNode({ id: taskId, type: 'task', label: task.normalizedGoal.slice(0, 120), scope, data: { taskId: task.taskId, status: task.status, intent: task.intent, appId: task.appId, updatedAt: task.updatedAt, checkpointIndex: task.checkpointIndex }, provenance: { sourceId: 'AssistantTaskRuntime', taskId: task.taskId } });
  const link = (id:string,type:'EXECUTED_AS'|'REQUIRES_APPROVAL'|'VERIFIED_BY',from:string,to:string,metadata:Record<string,unknown>={}) => {
    try { repo.addEdge({ id, type, from, to, metadata }); } catch { /* stable projection edge */ }
  };
  link(`task-assistant:${task.taskId}`,'EXECUTED_AS',taskId,assistantId);
  for (const evidence of task.evidence ?? []) {
    const id = `evidence:${evidence.executionId}`;
    ensureNode({ id, type:'evidence', label:`دليل تنفيذ ${evidence.skillId}`, scope, data:{ executionId:evidence.executionId, skillId:evidence.skillId, status:evidence.status, createdAt:evidence.createdAt }, provenance:{ sourceId:'SkillExecutionEvidence' } });
    link(`task-evidence:${task.taskId}:${evidence.executionId}`,'VERIFIED_BY',taskId,id);
  }
  if (task.pendingApproval) {
    const id = `approval:${task.pendingApproval.approvalId}`;
    ensureNode({ id, type:'approval', label:task.pendingApproval.actionDescriptionAr, scope, data:{ approvalId:task.pendingApproval.approvalId, decision:task.pendingApproval.decision ?? 'pending', riskLevel:task.pendingApproval.riskLevel, decidedBy:task.pendingApproval.decidedBy ?? null }, provenance:{ sourceId:'TaskApprovalRequest' } });
    link(`task-approval:${task.taskId}:${task.pendingApproval.approvalId}`,'REQUIRES_APPROVAL',taskId,id);
  }
  const snapshot=repo.snapshot(actor);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot)); } catch { /* server remains authoritative when signed in */ }
  // Authenticated server sync is the durable source; local projection remains an offline fallback.
  if (typeof fetch !== 'undefined') {
    void fetch('/api/graph/sync', {
      method:'POST',
      credentials:'same-origin',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({nodes:snapshot.nodes,edges:snapshot.edges}),
    }).catch(() => { /* offline or unauthenticated: retain local fallback */ });
  }
  return repo.related(taskId,{actor}).map(item=>({type:item.node.type,id:item.node.id,label:item.node.label}));
}
