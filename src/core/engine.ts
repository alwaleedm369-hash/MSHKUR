import type { Skill, Tool, Workflow } from './types';

export const SKILLS: Skill[] = [
  {
    id: 'sk-analyze-image',
    name: 'Image Analysis',
    description: 'Detect vehicle, angles, lighting conditions and plate location',
    cost: 0,
    runsLocally: true,
    tags: ['photo', 'analysis'],
  },
  {
    id: 'sk-remove-background',
    name: 'Background Removal',
    description: 'Isolate the vehicle from its surroundings',
    cost: 0,
    runsLocally: true,
    tags: ['photo', 'segmentation'],
  },
  {
    id: 'sk-enhance',
    name: 'Enhance',
    description: 'Improve lighting, contrast and sharpness',
    cost: 0,
    runsLocally: true,
    tags: ['photo'],
  },
  {
    id: 'sk-color-grade',
    name: 'Color Grade',
    description: 'Unify white balance and saturation across shots',
    cost: 0,
    runsLocally: true,
    tags: ['photo'],
  },
  {
    id: 'sk-plate-blur',
    name: 'Plate Blur',
    description: 'Detect and blur the license plate region',
    cost: 0,
    runsLocally: true,
    tags: ['photo', 'privacy'],
  },
  {
    id: 'sk-contact-shadow',
    name: 'Contact Shadow',
    description: 'Ground the vehicle with a realistic contact shadow',
    cost: 0,
    runsLocally: true,
    tags: ['photo', 'compositing'],
  },
  {
    id: 'sk-glass-tint',
    name: 'Glass Tint',
    description: 'Optional tinting that keeps interior detail',
    cost: 0,
    runsLocally: true,
    tags: ['photo'],
  },
  {
    id: 'sk-background-replace',
    name: 'Background Replace',
    description: 'Place the vehicle into an approved studio backdrop',
    cost: 0,
    runsLocally: true,
    tags: ['photo', 'compositing'],
  },
  {
    id: 'sk-generate-copy',
    name: 'Copy Generation',
    description: 'Headlines, descriptions and ad copy from verified vehicle data',
    cost: 0.002,
    runsLocally: false,
    tags: ['ads', 'text'],
  },
  {
    id: 'sk-compose-ad',
    name: 'Ad Composition',
    description: 'Layered creative composition (bg → vehicle → shadow → type → brand)',
    cost: 0,
    runsLocally: true,
    tags: ['ads', 'compositing'],
  },
  {
    id: 'sk-motion-template',
    name: 'Motion Template',
    description: 'Apply a ready-made camera move and transition preset',
    cost: 0,
    runsLocally: true,
    tags: ['video'],
  },
  {
    id: 'sk-campaign-plan',
    name: 'Campaign Planning',
    description: 'Break a goal into channel tasks and schedules',
    cost: 0.001,
    runsLocally: false,
    tags: ['marketing'],
  },
  {
    id: 'sk-website-search',
    name: 'Web Research',
    description: 'Read public pages and cite the source',
    cost: 0,
    runsLocally: false,
    tags: ['research'],
  },
  {
    id: 'sk-geo-search',
    name: 'Geo Search',
    description: 'Find showrooms and services by city and distance',
    cost: 0,
    runsLocally: false,
    tags: ['maps'],
  },
  {
    id: 'sk-customer-reply',
    name: 'Customer Reply',
    description: 'Draft a reply grounded in inventory and showroom policy',
    cost: 0.001,
    runsLocally: false,
    tags: ['service'],
  },
];

export const TOOLS: Tool[] = [
  {
    id: 'tl-canvas-process',
    name: 'Canvas Pipeline',
    description: 'Run the local image pipeline in the browser',
    requiresApproval: false,
    skillIds: ['sk-remove-background', 'sk-enhance', 'sk-color-grade'],
  },
  {
    id: 'tl-plate-mask',
    name: 'Plate Mask',
    description: 'Locate and mask the license plate region',
    requiresApproval: false,
    skillIds: ['sk-plate-blur'],
  },
  {
    id: 'tl-composite',
    name: 'Layer Compositor',
    description: 'Compose layers into a creative output',
    requiresApproval: false,
    skillIds: ['sk-compose-ad', 'sk-contact-shadow', 'sk-background-replace'],
  },
  {
    id: 'tl-export',
    name: 'Exporter',
    description: 'Export to PNG, JPEG, WEBP or MP4',
    requiresApproval: false,
    skillIds: [],
  },
  {
    id: 'tl-generate-text',
    name: 'Text Generator',
    description: 'Generate marketing copy from verified data',
    requiresApproval: false,
    skillIds: ['sk-generate-copy', 'sk-campaign-plan'],
  },
  {
    id: 'tl-publish',
    name: 'Publisher',
    description: 'Publish or send content to an external channel',
    requiresApproval: true,
    skillIds: [],
  },
  {
    id: 'tl-send-message',
    name: 'Message Sender',
    description: 'Send a message to a customer through a linked channel',
    requiresApproval: true,
    skillIds: [],
  },
  {
    id: 'tl-share-data',
    name: 'Data Sharer',
    description: 'Share contact details or introduce two parties',
    requiresApproval: true,
    skillIds: [],
  },
  {
    id: 'tl-browse',
    name: 'Smart Browser',
    description: 'Read public pages and perform authorized web actions',
    requiresApproval: false,
    skillIds: ['sk-website-search'],
  },
  {
    id: 'tl-geo',
    name: 'Maps Provider',
    description: 'Search places, geocode and route',
    requiresApproval: false,
    skillIds: ['sk-geo-search'],
  },
];

export const WORKFLOWS: Workflow[] = [
  {
    id: 'wf-improve-my-photos',
    name: 'Improve my photos',
    aliases: ['enhance my photos', 'حسن صورتي', 'تحسين صورتي'],
    description: 'Remove background, fix lighting, blur the plate and unify color',
    stages: [
      { id: 'w1', title: 'فحص الصور', skillId: 'sk-analyze-image', toolIds: [] },
      {
        id: 'w2',
        title: 'إزالة الخلفية وتحسين الإضاءة',
        skillId: 'sk-remove-background',
        toolIds: ['tl-canvas-process'],
      },
      { id: 'w3', title: 'طمس اللوحة', skillId: 'sk-plate-blur', toolIds: ['tl-plate-mask'] },
      { id: 'w4', title: 'توحيد الألوان', skillId: 'sk-color-grade', toolIds: ['tl-canvas-process'] },
      { id: 'w5', title: 'إضافة الظل', skillId: 'sk-contact-shadow', toolIds: ['tl-composite'] },
    ],
    outputs: ['processed-image'],
  },
  {
    id: 'wf-prepare-car-for-sale',
    name: 'Prepare car for sale',
    aliases: ['prepare car for sale', 'جهز سيارة للبيع', 'تجهيز سيارة للبيع'],
    description: 'Full photo set, description and ad package for a vehicle',
    stages: [
      { id: 'p1', title: 'فحص الصور', skillId: 'sk-analyze-image', toolIds: [] },
      {
        id: 'p2',
        title: 'معالجة الصور',
        skillId: 'sk-remove-background',
        toolIds: ['tl-canvas-process', 'tl-plate-mask'],
      },
      { id: 'p3', title: 'كتابة الوصف', skillId: 'sk-generate-copy', toolIds: ['tl-generate-text'] },
      { id: 'p4', title: 'تركيب الإعلان', skillId: 'sk-compose-ad', toolIds: ['tl-composite'] },
      { id: 'p5', title: 'تجهيز النشر', skillId: 'sk-campaign-plan', toolIds: [], needsApproval: true },
    ],
    outputs: ['photo-set', 'description', 'ad-creative'],
  },
  {
    id: 'wf-create-ad',
    name: 'Create advertisement',
    aliases: ['create ad', 'انشاء إعلان', 'صمم إعلان'],
    description: 'Design, copy and multi-format export for a vehicle ad',
    stages: [
      { id: 'a1', title: 'اختيار القالب', skillId: 'sk-compose-ad', toolIds: ['tl-composite'] },
      { id: 'a2', title: 'توليد النص', skillId: 'sk-generate-copy', toolIds: ['tl-generate-text'] },
      { id: 'a3', title: 'توليد المقاسات', skillId: 'sk-compose-ad', toolIds: ['tl-export'] },
    ],
    outputs: ['ad-creative', 'ad-copy'],
  },
  {
    id: 'wf-create-video',
    name: 'Create video',
    aliases: ['create video', 'انشاء فيديو', 'اصنع فيديو'],
    description: 'Motion template applied to processed photos',
    stages: [
      { id: 'v1', title: 'تجهيز الصور', skillId: 'sk-analyze-image', toolIds: [] },
      { id: 'v2', title: 'تطبيق حركة القالب', skillId: 'sk-motion-template', toolIds: ['tl-export'] },
    ],
    outputs: ['video'],
  },
  {
    id: 'wf-showroom-campaign',
    name: 'Showroom campaign',
    aliases: ['showroom campaign', 'جهز عرضاً للمعرض', 'حملة معرض'],
    description: 'Multi-channel campaign for showroom inventory',
    stages: [
      { id: 'c1', title: 'مراجعة المخزون', skillId: 'sk-analyze-image', toolIds: [] },
      { id: 'c2', title: 'تجهيز الصور', skillId: 'sk-remove-background', toolIds: ['tl-canvas-process'] },
      { id: 'c3', title: 'تركيب الإعلانات', skillId: 'sk-compose-ad', toolIds: ['tl-composite'] },
      { id: 'c4', title: 'خطة الحملة', skillId: 'sk-campaign-plan', toolIds: ['tl-generate-text'] },
      { id: 'c5', title: 'النشر', skillId: 'sk-campaign-plan', toolIds: ['tl-publish'], needsApproval: true },
    ],
    outputs: ['ad-creative', 'campaign-plan'],
  },
  {
    id: 'wf-find-showrooms',
    name: 'Find showrooms',
    aliases: ['find showrooms', 'ابحث عن معارض', 'ابحث عن معارض'],
    description: 'Geo search for nearby showrooms and services',
    stages: [{ id: 'f1', title: 'البحث الجغرافي', skillId: 'sk-geo-search', toolIds: ['tl-geo'] }],
    outputs: ['showroom-list'],
  },
  {
    id: 'wf-reply-customers',
    name: 'Reply to customers',
    aliases: ['reply to customers', 'رد على العملاء', 'الرد على العملاء'],
    description: 'Draft grounded replies and create follow-up tasks',
    stages: [
      { id: 'r1', title: 'البحث في المخزون', skillId: 'sk-analyze-image', toolIds: [] },
      { id: 'r2', title: 'تجهيز الرد', skillId: 'sk-customer-reply', toolIds: ['tl-generate-text'] },
      { id: 'r3', title: 'الإرسال', skillId: 'sk-customer-reply', toolIds: ['tl-send-message'], needsApproval: true },
    ],
    outputs: ['draft-reply', 'follow-up-task'],
  },
  {
    id: 'wf-organize-tasks',
    name: 'Organize my tasks',
    aliases: ['organize tasks', 'نظم مهامي', 'نظم مهامي'],
    description: 'Sort, schedule and track outstanding work',
    stages: [{ id: 'o1', title: 'تنظيم المهام', skillId: 'sk-campaign-plan', toolIds: [] }],
    outputs: ['task-list'],
  },
  {
    id: 'wf-publish-campaign',
    name: 'Publish campaign',
    aliases: ['publish campaign', 'انشر الحملة', 'انشر الحملة'],
    description: 'Prepare and publish a prepared campaign',
    stages: [
      { id: 'pub1', title: 'مراجعة المسودات', skillId: 'sk-campaign-plan', toolIds: [] },
      { id: 'pub2', title: 'النشر', skillId: 'sk-campaign-plan', toolIds: ['tl-publish'], needsApproval: true },
    ],
    outputs: ['published'],
  },
];

export function findWorkflow(query: string): Workflow | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return WORKFLOWS.find(
    w =>
      w.aliases.some(a => a.toLowerCase().includes(q) || q.includes(a.toLowerCase())) ||
      w.name.toLowerCase().includes(q)
  );
}

export function skillsForTool(toolId: string): Skill[] {
  const tool = TOOLS.find(t => t.id === toolId);
  if (!tool) return [];
  return tool.skillIds.map(id => SKILLS.find(s => s.id === id)).filter(Boolean) as Skill[];
}
