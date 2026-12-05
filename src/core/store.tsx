import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import type {
  AgentDefinition,
  Approval,
  AuditEntry,
  Conversation,
  Integration,
  Message,
  Participant,
  Project,
  Task,
  Vehicle,
  Customer,
  Showroom,
} from './types';

export type AppState = {
  currentUserId: string;
  participants: Participant[];
  agents: AgentDefinition[];
  conversations: Conversation[];
  tasks: Task[];
  approvals: Approval[];
  vehicles: Vehicle[];
  customers: Customer[];
  showrooms: Showroom[];
  integrations: Integration[];
  projects: Project[];
  audit: AuditEntry[];
  theme: 'dark' | 'light';
  onboarded: boolean;
};

const now = Date.now();

export const AGENT_DEFS: AgentDefinition[] = [
  {
    id: 'agent-personal',
    name: 'Mshkur',
    title: 'Personal Agent',
    icon: 'sparkles',
    accent: 'brand',
    capabilities: ['task-planning', 'chat', 'approval-requests', 'handoff'],
    ownerId: 'user-owner',
    status: 'ready',
  },
  {
    id: 'agent-studio',
    name: 'Studio Agent',
    title: 'Photo Studio Agent',
    icon: 'aperture',
    accent: 'sky',
    capabilities: ['image-analysis', 'background-removal', 'enhance', 'templates'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-showroom',
    name: 'Showroom Agent',
    title: 'Showroom Operations',
    icon: 'building',
    accent: 'emerald',
    capabilities: ['inventory', 'pricing', 'pages', 'reports'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-service',
    name: 'Service Agent',
    title: 'Customer Service',
    icon: 'headset',
    accent: 'violet',
    capabilities: ['customer-records', 'reply-drafting', 'follow-ups'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-tasks',
    name: 'Tasks Agent',
    title: 'Tasks & Reminders',
    icon: 'checklist',
    accent: 'amber',
    capabilities: ['reminders', 'scheduling', 'task-tracking'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-generation',
    name: 'Generation Agent',
    title: 'Content & Creative',
    icon: 'wand',
    accent: 'pink',
    capabilities: ['copywriting', 'ad-creatives', 'offers'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-marketing',
    name: 'Marketing Agent',
    title: 'Campaigns',
    icon: 'megaphone',
    accent: 'orange',
    capabilities: ['campaigns', 'scheduling', 'analytics'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-research',
    name: 'Research Agent',
    title: 'Research & Sources',
    icon: 'search',
    accent: 'cyan',
    capabilities: ['web-research', 'source-citation'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-maps',
    name: 'Maps Agent',
    title: 'Maps & Discovery',
    icon: 'map',
    accent: 'lime',
    capabilities: ['geo-search', 'nearby', 'routing'],
    ownerId: 'user-owner',
    status: 'idle',
  },
  {
    id: 'agent-admin',
    name: 'Admin Agent',
    title: 'Platform Administration',
    icon: 'shield',
    accent: 'slate',
    capabilities: ['users', 'quotas', 'audit', 'errors'],
    ownerId: 'user-owner',
    status: 'idle',
  },
];

const SEED_VEHICLES: Vehicle[] = [
  {
    id: 'veh-1',
    name: 'Toyota Land Cruiser 2024',
    year: 2024,
    price: 215000,
    currency: 'SAR',
    mileage: 12000,
    transmission: 'automatic',
    fuel: 'petrol',
    bodyType: 'SUV',
    color: 'White',
    status: 'available',
    images: [],
    plate: 'أ ب ج ١٢٣٤',
    showroomId: 'show-1',
    createdAt: now - 86400000 * 12,
  },
  {
    id: 'veh-2',
    name: 'Honda Accord 2023',
    year: 2023,
    price: 118000,
    currency: 'SAR',
    mileage: 34000,
    transmission: 'automatic',
    fuel: 'petrol',
    bodyType: 'Sedan',
    color: 'Silver',
    status: 'available',
    images: [],
    plate: 'د هـ و ٥٦٧٨',
    showroomId: 'show-1',
    createdAt: now - 86400000 * 8,
  },
  {
    id: 'veh-3',
    name: 'Tesla Model 3 2024',
    year: 2024,
    price: 189000,
    currency: 'SAR',
    mileage: 8500,
    transmission: 'automatic',
    fuel: 'electric',
    bodyType: 'Sedan',
    color: 'Black',
    status: 'reserved',
    images: [],
    showroomId: 'show-1',
    createdAt: now - 86400000 * 3,
  },
];

const SEED_SHOWROOMS: Showroom[] = [
  {
    id: 'show-1',
    name: 'معرض المشكور',
    city: 'الرياض',
    district: 'العليا',
    lat: 24.7136,
    lng: 46.6753,
    phone: '+966500000000',
    vehicleIds: ['veh-1', 'veh-2', 'veh-3'],
    agentIds: ['agent-showroom', 'agent-service'],
  },
  {
    id: 'show-2',
    name: 'Riyadh Auto Hub',
    city: 'الرياض',
    district: 'الملز',
    lat: 24.6847,
    lng: 46.7203,
    phone: '+966511111111',
    vehicleIds: [],
    agentIds: [],
  },
  {
    id: 'show-3',
    name: ' Jeddah Motors',
    city: 'جدة',
    district: 'الروضة',
    lat: 21.4858,
    lng: 39.1925,
    vehicleIds: [],
    agentIds: [],
  },
];

const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'خالد العتيبي',
    phone: '+966555000111',
    source: 'whatsapp',
    interestedVehicleId: 'veh-1',
    createdAt: now - 3600000 * 5,
  },
  {
    id: 'cust-2',
    name: 'Sarah Ahmed',
    phone: '+966555000222',
    email: 'sarah@example.com',
    source: 'website',
    interestedVehicleId: 'veh-2',
    createdAt: now - 3600000 * 26,
  },
];

export const INITIAL_STATE: AppState = {
  currentUserId: 'user-owner',
  participants: [
    { id: 'user-owner', name: 'أنت', kind: 'owner', role: 'Owner', status: 'idle' },
    ...AGENT_DEFS.map(a => ({
      id: a.id,
      name: a.name,
      kind: 'agent' as const,
      avatar: a.icon,
      ownerId: a.ownerId,
      role: a.title,
      status: 'idle' as const,
    })),
    { id: 'cust-1', name: 'خالد العتيبي', kind: 'human', status: 'idle' },
    { id: 'cust-2', name: 'Sarah Ahmed', kind: 'human', status: 'idle' },
    { id: 'channel-whatsapp', name: 'WhatsApp Business', kind: 'channel', status: 'idle' },
  ],
  agents: AGENT_DEFS,
  conversations: [
    {
      id: 'conv-1',
      kind: 'owner-agent',
      title: 'مشكور الشخصي',
      participantIds: ['user-owner', 'agent-personal'],
      messages: [
        {
          id: 'm-1',
          conversationId: 'conv-1',
          authorId: 'agent-personal',
          body: 'أهلاً. كيف أستطيع مساعدتك اليوم؟',
          createdAt: now - 3600000 * 2,
        },
      ],
      updatedAt: now - 3600000 * 2,
    },
    {
      id: 'conv-2',
      kind: 'customer',
      title: 'خالد العتيبي',
      participantIds: ['cust-1', 'agent-service'],
      customerId: 'cust-1',
      vehicleId: 'veh-1',
      messages: [
        {
          id: 'm-2',
          conversationId: 'conv-2',
          authorId: 'cust-1',
          body: 'هل السيارة متوفرة؟ وهل تقبلون الفحص؟',
          createdAt: now - 3600000 * 5,
        },
        {
          id: 'm-3',
          conversationId: 'conv-2',
          authorId: 'agent-service',
          body: 'نعم، سيارة Land Cruiser 2024 متوفرة الآن. الفحص متاح في الموقع. هذه مسودة الرد — تحتاج موافقتك قبل الإرسال.',
          createdAt: now - 3600000 * 4,
        },
      ],
      updatedAt: now - 3600000 * 4,
    },
  ],
  tasks: [
    {
      id: 'task-1',
      title: 'حملة إطلاق Land Cruiser 2024',
      createdBy: 'user-owner',
      assignedTo: 'agent-marketing',
      createdAt: now - 3600000 * 3,
      status: 'running',
      vehicleId: 'veh-1',
      workflowId: 'wf-showroom-campaign',
      stages: [
        { id: 's-1', title: 'فحص الصور', status: 'done' },
        { id: 's-2', title: 'إزالة الخلفية وتحسين الإضاءة', status: 'done' },
        { id: 's-3', title: 'تركيب السيارة في القالب', status: 'running', progress: 55 },
        { id: 's-4', title: 'إنشاء الفيديو', status: 'pending' },
        { id: 's-5', title: 'النشر', status: 'pending' },
      ],
    },
  ],
  approvals: [
    {
      id: 'appr-1',
      kind: 'message',
      title: 'إرسال رد إلى خالد العتيبي',
      detail: 'مساعد خدمة العملاء يجهز رداً عن توفر السيارة وسياسة الفحص.',
      recipient: '+966555000111',
      channel: 'WhatsApp Business',
      payload: 'نعم، سيارة Land Cruiser 2024 متوفرة الآن. الفحص متاح في الموقع.',
      purpose: 'الرد على استفسار عميل عن التوفر والفحص',
      sharedInfo: ['اسم العميل', 'رقم العميل', 'توفر السيارة'],
      requestedBy: 'agent-service',
      createdAt: now - 3600000 * 4,
      status: 'pending',
      taskId: 'task-1',
    },
  ],
  vehicles: SEED_VEHICLES,
  customers: SEED_CUSTOMERS,
  showrooms: SEED_SHOWROOMS,
  integrations: [
    {
      id: 'whatsapp',
      name: 'WhatsApp Business',
      connected: false,
      permissions: ['استقبال الرسائل', 'إرسال الرسائل بعد الموافقة'],
      scopes: ['whatsapp_business_messaging'],
      status: 'pending_setup',
    },
    {
      id: 'google',
      name: 'Google',
      connected: false,
      permissions: ['Gmail', 'Drive', 'Calendar', 'Docs', 'Sheets', 'Contacts'],
      scopes: ['openid', 'email', 'profile'],
      status: 'not_connected',
    },
    {
      id: 'browser',
      name: 'Smart Browser',
      connected: true,
      permissions: ['قراءة المواقع العامة', 'إجراءات الويب المصرح بها'],
      scopes: ['public_pages', 'authorized_actions'],
      status: 'connected',
    },
    {
      id: 'maps',
      name: 'Maps & Location',
      connected: true,
      permissions: ['البحث عن المعارض', 'تحديد المواقع'],
      scopes: ['places_search', 'geocode'],
      status: 'connected',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      connected: false,
      permissions: ['تجهيز المنشورات', 'جدولة ما تسمح به المنصة'],
      scopes: ['instagram_basic', 'instagram_content_publish'],
      status: 'not_connected',
    },
    {
      id: 'snapchat',
      name: 'Snapchat',
      connected: false,
      permissions: ['تجهيز الإعلانات'],
      scopes: ['ad_creation'],
      status: 'not_connected',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      connected: false,
      permissions: ['إنشاء محتوى', 'جدولة الفيديوهات'],
      scopes: ['video_upload', 'content_publish'],
      status: 'not_connected',
    },
    {
      id: 'x',
      name: 'X (Twitter)',
      connected: false,
      permissions: ['نشر التغريدات', 'إدارة الردود'],
      scopes: ['tweet.read', 'tweet.write'],
      status: 'not_connected',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'حملة Land Cruiser',
      kind: 'ad',
      vehicleId: 'veh-1',
      imageIds: [],
      createdAt: now - 86400000 * 2,
      updatedAt: now - 3600000 * 3,
    },
  ],
  audit: [
    {
      id: 'audit-1',
      at: now - 3600000 * 4,
      actor: 'agent-service',
      action: 'draft.reply',
      target: 'cust-1',
      result: 'ok',
      detail: 'مسودة رد جاهزة — بانتظار موافقة المالك',
    },
  ],
  theme: 'dark',
  onboarded: false,
};

export type Action =
  | { type: 'navigate'; path: string }
  | { type: 'set-theme'; theme: 'dark' | 'light' }
  | { type: 'send-message'; conversationId: string; authorId: string; body: string }
  | { type: 'new-conversation'; conversation: Conversation }
  | { type: 'set-agent-status'; agentId: string; status: AgentDefinition['status'] }
  | { type: 'add-task'; task: Task }
  | { type: 'update-task'; taskId: string; patch: Partial<Task> }
  | { type: 'update-stage'; taskId: string; stageId: string; patch: Partial<Task['stages'][number]> }
  | { type: 'add-approval'; approval: Approval }
  | { type: 'decide-approval'; approvalId: string; decision: 'approved' | 'rejected' | 'cancelled' }
  | { type: 'toggle-integration'; integrationId: string }
  | { type: 'add-vehicle'; vehicle: Vehicle }
  | { type: 'update-vehicle'; vehicleId: string; patch: Partial<Vehicle> }
  | { type: 'add-project'; project: Project }
  | { type: 'audit'; entry: AuditEntry }
  | { type: 'set-onboarded' };

export type NavState = { path: string };

function logAudit(state: AppState, entry: AuditEntry): AppState {
  return { ...state, audit: [entry, ...state.audit].slice(0, 200) };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-theme':
      return { ...state, theme: action.theme };

    case 'send-message': {
      const message: Message = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        conversationId: action.conversationId,
        authorId: action.authorId,
        body: action.body,
        createdAt: Date.now(),
      };
      return {
        ...state,
        conversations: state.conversations.map(c =>
          c.id === action.conversationId
            ? { ...c, messages: [...c.messages, message], updatedAt: message.createdAt }
            : c
        ),
      };
    }

    case 'new-conversation':
      return { ...state, conversations: [action.conversation, ...state.conversations] };

    case 'set-agent-status':
      return {
        ...state,
        agents: state.agents.map(a =>
          a.id === action.agentId ? { ...a, status: action.status } : a
        ),
      };

    case 'add-task':
      return { ...state, tasks: [action.task, ...state.tasks] };

    case 'update-task':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.taskId ? { ...t, ...action.patch } : t)),
      };

    case 'update-stage':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? {
                ...t,
                stages: t.stages.map(s =>
                  s.id === action.stageId ? { ...s, ...action.patch } : s
                ),
              }
            : t
        ),
      };

    case 'add-approval':
      return { ...state, approvals: [action.approval, ...state.approvals] };

    case 'decide-approval': {
      const approval = state.approvals.find(a => a.id === action.approvalId);
      const next = {
        ...state,
        approvals: state.approvals.map(a =>
          a.id === action.approvalId
            ? { ...a, status: action.decision, decidedAt: Date.now() }
            : a
        ),
        tasks: state.tasks.map(t =>
          t.id === approval?.taskId && action.decision === 'approved'
            ? { ...t, status: 'running' as const }
            : t
        ),
      };
      return logAudit(next, {
        id: `audit-${Date.now()}`,
        at: Date.now(),
        actor: state.currentUserId,
        action: `approval.${action.decision}`,
        target: approval?.recipient,
        result: 'ok',
        detail: approval?.title,
      });
    }

    case 'toggle-integration': {
      const integration = state.integrations.find(i => i.id === action.integrationId);
      const connected = !integration?.connected;
      const next = {
        ...state,
        integrations: state.integrations.map(i =>
          i.id === action.integrationId
            ? {
                ...i,
                connected,
                status: connected ? ('connected' as const) : ('not_connected' as const),
                revokedAt: connected ? undefined : Date.now(),
              }
            : i
        ),
      };
      return logAudit(next, {
        id: `audit-${Date.now()}`,
        at: Date.now(),
        actor: state.currentUserId,
        action: connected ? 'integration.connect' : 'integration.disconnect',
        target: action.integrationId,
        result: 'ok',
      });
    }

    case 'add-vehicle':
      return { ...state, vehicles: [action.vehicle, ...state.vehicles] };

    case 'update-vehicle':
      return {
        ...state,
        vehicles: state.vehicles.map(v =>
          v.id === action.vehicleId ? { ...v, ...action.patch } : v
        ),
      };

    case 'add-project':
      return { ...state, projects: [action.project, ...state.projects] };

    case 'audit':
      return logAudit(state, action.entry);

    case 'set-onboarded':
      return { ...state, onboarded: true };

    default:
      return state;
  }
}

const AppStateContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
