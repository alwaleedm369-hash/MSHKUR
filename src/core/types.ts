export type Locale = 'ar' | 'en' | 'ur' | 'tr';

export type ThemeMode = 'dark' | 'light';

export type Role = 'owner' | 'admin' | 'staff' | 'agent' | 'customer';

export type ParticipantKind = 'owner' | 'agent' | 'human' | 'channel';

export type Participant = {
  id: string;
  name: string;
  kind: ParticipantKind;
  avatar?: string;
  ownerId?: string;
  role?: string;
  status?: 'idle' | 'busy' | 'offline';
};

export type ConversationKind =
  | 'owner-agent'
  | 'customer'
  | 'agent-agent'
  | 'group'
  | 'task'
  | 'approval';

export type Message = {
  id: string;
  conversationId: string;
  authorId: string;
  body: string;
  createdAt: number;
  attachments?: { id: string; name: string; kind: 'image' | 'file'; url?: string }[];
  pendingApprovalId?: string;
};

export type Conversation = {
  id: string;
  kind: ConversationKind;
  title: string;
  participantIds: string[];
  messages: Message[];
  updatedAt: number;
  vehicleId?: string;
  customerId?: string;
};

export type AgentDefinition = {
  id: string;
  name: string;
  title: string;
  icon: string;
  accent: string;
  capabilities: string[];
  ownerId: string;
  status: 'ready' | 'working' | 'idle';
  currentTaskId?: string;
};

export type TaskStage = {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  detail?: string;
  progress?: number;
};

export type Task = {
  id: string;
  title: string;
  createdBy: string;
  assignedTo?: string;
  createdAt: number;
  status: 'queued' | 'running' | 'awaiting_approval' | 'done' | 'failed' | 'cancelled';
  stages: TaskStage[];
  vehicleId?: string;
  conversationId?: string;
  workflowId?: string;
  outputs?: { id: string; label: string; kind: 'image' | 'text' | 'video' | 'file'; url?: string; preview?: string }[];
  error?: string;
};

export type ApprovalKind = 'publish' | 'message' | 'data_share' | 'paid_ai' | 'agent_outreach' | 'delete';

export type Approval = {
  id: string;
  kind: ApprovalKind;
  title: string;
  detail: string;
  recipient?: string;
  channel?: string;
  payload?: string;
  purpose?: string;
  sharedInfo?: string[];
  cost?: number;
  requestedBy: string;
  createdAt: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  decidedAt?: number;
  taskId?: string;
};

export type Vehicle = {
  id: string;
  name: string;
  year: number;
  price: number;
  currency: string;
  mileage?: number;
  transmission: 'automatic' | 'manual';
  fuel: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  bodyType: string;
  color: string;
  status: 'available' | 'reserved' | 'sold';
  images: string[];
  plate?: string;
  showroomId: string;
  createdAt: number;
};

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  source: 'whatsapp' | 'website' | 'walk-in' | 'social';
  interestedVehicleId?: string;
  notes?: string;
  createdAt: number;
};

export type Showroom = {
  id: string;
  name: string;
  city: string;
  district?: string;
  lat: number;
  lng: number;
  phone?: string;
  logo?: string;
  vehicleIds: string[];
  agentIds: string[];
};

export type IntegrationId =
  | 'whatsapp'
  | 'google'
  | 'browser'
  | 'maps'
  | 'instagram'
  | 'snapchat'
  | 'tiktok'
  | 'x';

export type Integration = {
  id: IntegrationId;
  name: string;
  connected: boolean;
  permissions: string[];
  scopes: string[];
  status: 'connected' | 'not_connected' | 'pending_setup' | 'error';
  revokedAt?: number;
};

export type Skill = {
  id: string;
  name: string;
  description: string;
  cost: number;
  runsLocally: boolean;
  tags: string[];
};

export type Tool = {
  id: string;
  name: string;
  description: string;
  requiresApproval: boolean;
  skillIds: string[];
};

export type WorkflowStage = {
  id: string;
  title: string;
  skillId: string;
  toolIds: string[];
  needsApproval?: boolean;
};

export type Workflow = {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  stages: WorkflowStage[];
  outputs: string[];
};

export type AuditEntry = {
  id: string;
  at: number;
  actor: string;
  action: string;
  target?: string;
  result: 'ok' | 'denied' | 'failed';
  detail?: string;
};

export type Project = {
  id: string;
  name: string;
  kind: 'photo' | 'ad' | 'video' | 'showroom';
  vehicleId?: string;
  imageIds: string[];
  createdAt: number;
  updatedAt: number;
};
