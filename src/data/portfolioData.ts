export type ProjectCategory = 'All' | 'Computer Vision' | 'AI Automation' | 'Full-Stack';
export type StageFormation = 'core' | 'optic' | 'network' | 'explode';
export type LightingMood = 'obsidian' | 'amber' | 'cobalt';

export interface ProjectPipelineStep {
  label: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  status: string;
  metricValue: string;
  metricLabel: string;
  summary: string;
  problem: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  pipeline: ProjectPipelineStep[];
  stageFormation: StageFormation;
  visualPattern: 'pcb' | 'agent' | 'ledger' | 'leaf' | 'voice';
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  focus: string;
  items: string[];
  appliedIn: string;
}

export interface EducationItem {
  id: string;
  period: string;
  degree: string;
  institution: string;
  location: string;
  detail: string;
}

export interface RecognitionItem {
  id: string;
  category: string;
  title: string;
  yearOrScore: string;
  description: string;
}

export const PROFILE = {
  name: 'Nitesh Kumhar',
  headline: 'Engineering Vision Systems & Autonomous AI Workflows.',
  kicker: 'Bengaluru, India · MCA Data Science · Machine Learning & Automation',
  objective:
    'MCA (Data Science) student at Alliance University, Bengaluru, focused on machine learning, deep learning, and workflow automation, paired with full-stack engineering. Built a YOLOv8 computer vision defect detector reaching 98% accuracy alongside Dockerized Gemini automation agents.',
  email: 'niteshkumhar898@gmail.com',
  phone: '+91 9909729725',
  linkedin: 'https://linkedin.com/in/niteshkumhar14',
  linkedinLabel: 'linkedin.com/in/niteshkumhar14',
  portfolioUrl: 'https://niteshkumharportfolio.netlify.app',
  resumePath: '/assets/aistudio/Nitesh_Kumhar_Resume_v5_2f033ced.pdf',
  portraitPath: '/assets/aistudio/1000145412-Photoroom_1f7f3d8a.png',
  availability: 'Seeking Data Science or Machine Learning Internship',
};

export interface PcbDefectSpot {
  id: string;
  label: 'Short' | 'Open' | 'Spur' | 'Mousebite' | 'Pin-hole';
  confidence: number;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  note: string;
}

export const PCB_DEFECT_SAMPLES: PcbDefectSpot[] = [
  {
    id: 'def-short',
    label: 'Short',
    confidence: 0.98,
    xPercent: 24,
    yPercent: 28,
    widthPercent: 18,
    heightPercent: 18,
    note: 'Unintended copper bridge detected between adjacent signal traces.',
  },
  {
    id: 'def-open',
    label: 'Open',
    confidence: 0.97,
    xPercent: 58,
    yPercent: 22,
    widthPercent: 17,
    heightPercent: 16,
    note: 'Broken conductor path localized via template alignment delta.',
  },
  {
    id: 'def-spur',
    label: 'Spur',
    confidence: 0.96,
    xPercent: 42,
    yPercent: 56,
    widthPercent: 16,
    heightPercent: 18,
    note: 'Sharp copper protrusion extending toward neighboring pad.',
  },
  {
    id: 'def-mousebite',
    label: 'Mousebite',
    confidence: 0.98,
    xPercent: 72,
    yPercent: 60,
    widthPercent: 18,
    heightPercent: 18,
    note: 'Edge copper erosion along high-density bus routing.',
  },
  {
    id: 'def-pinhole',
    label: 'Pin-hole',
    confidence: 0.78,
    xPercent: 14,
    yPercent: 62,
    widthPercent: 15,
    heightPercent: 16,
    note: 'Micro-void inside wide ground plane copper pad; filtered above 0.80 threshold.',
  },
  {
    id: 'def-microspur',
    label: 'Spur',
    confidence: 0.85,
    xPercent: 48,
    yPercent: 14,
    widthPercent: 15,
    heightPercent: 15,
    note: 'Subtle trace burr near via pad; useful for testing precision vs recall slider.',
  },
];

export interface AgentWorkflowScenario {
  id: string;
  sourceTitle: string;
  sourceNotes: string;
  draftSubject: string;
  draftBody: string;
  linkedinPost: string;
}

export const AGENT_WORKFLOW_SCENARIOS: AgentWorkflowScenario[] = [
  {
    id: 'ml-intern-outreach',
    sourceTitle: 'Computer Vision Internship Opportunity',
    sourceNotes: 'YOLOv8 DeepPCB 98% accuracy + OpenCV template alignment + Flask SQLite console.',
    draftSubject: 'Application: ML & Computer Vision Internship — Nitesh Kumhar',
    draftBody:
      'Hello Team, I built PCB-Sentry AOI using YOLOv8 and OpenCV achieving 98% defect detection across 1,500 DeepPCB pairs, and would love to contribute to your vision pipeline.',
    linkedinPost:
      'Shipped PCB-Sentry AOI: aligning inspection frames with OpenCV before YOLOv8 inference raised multi-class defect detection to 98% across shorts, opens, and mousebites.',
  },
  {
    id: 'automation-build-log',
    sourceTitle: 'Dockerized n8n + Gemini Pipeline Notes',
    sourceNotes: 'Dual n8n orchestration with Telegram inline approval gate prior to Gmail/LinkedIn dispatch.',
    draftSubject: 'Autonomous Workflow Demo: Human-Gated Gemini Outreach',
    draftBody:
      'Sharing our containerized n8n workflow architecture that pairs Gemini synthesis with a mandatory Telegram review checkpoint so zero unverified messages leave the system.',
    linkedinPost:
      'Automation needs guardrails. Built a dual n8n + Gemini pipeline where every drafted post and outreach email waits for a single-tap Telegram approval before dispatch.',
  },
];

export const HERO_METRICS = [
  { value: '98%', label: 'YOLOv8 PCB Defect Accuracy' },
  { value: '1,500+', label: 'DeepPCB Image Pairs Trained' },
  { value: '96%', label: 'Internshala ML Training Score' },
  { value: '5', label: 'End-to-End ML & Full-Stack Builds' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pcb-sentry',
    index: '01',
    title: 'PCB-Sentry AOI',
    subtitle: 'Automated Optical PCB Defect Detection',
    category: 'Computer Vision',
    year: '2025',
    status: 'Production Prototype',
    metricValue: '98%',
    metricLabel: 'Detection Accuracy',
    summary:
      'Computer vision inspection system trained on 1,500 DeepPCB image pairs to localize shorts, opens, spurs, mousebites, and pin-holes in real time.',
    problem:
      'Manual printed circuit board inspection misses microscopic copper traces and slows electronics QA pipelines under lighting and alignment drift.',
    architecture:
      'OpenCV feature alignment normalizes test boards against golden templates before feeding YOLOv8 inference, storing annotated results and operator login history in a Flask + SQLite console.',
    highlights: [
      'Trained YOLOv8 object detector across 1,500 paired DeepPCB samples covering 5 critical defect classes.',
      'Engineered OpenCV geometric alignment and NumPy preprocessing to stabilize variance before inference.',
      'Built an authenticated Flask web dashboard with visual bounding annotations and persistent SQLite audit logs.',
    ],
    stack: ['Python', 'YOLOv8', 'OpenCV', 'NumPy', 'Flask', 'SQLite'],
    pipeline: [
      { label: '01. Capture & Align', detail: 'OpenCV homography alignment against reference PCB' },
      { label: '02. YOLOv8 Inference', detail: 'Multi-class localization (shorts, opens, spurs, pin-holes)' },
      { label: '03. Annotated QA Log', detail: 'Flask operator review UI + SQLite history trace' },
    ],
    stageFormation: 'optic',
    visualPattern: 'pcb',
  },
  {
    id: 'linkedin-agent',
    index: '02',
    title: 'LinkedIn Autonomous AI Agent',
    subtitle: 'Human-Approved n8n & Gemini Orchestration',
    category: 'AI Automation',
    year: '2026',
    status: 'Active Build',
    metricValue: '2',
    metricLabel: 'Autonomous Pipelines',
    summary:
      'Containerized dual n8n automation workflows using Gemini API to discover opportunities, draft outreach emails, and turn project notes into LinkedIn posts.',
    problem:
      'Consistent technical outreach and publishing requires synthesizing project updates while ensuring zero unreviewed messages ever reach external contacts.',
    architecture:
      'Dockerized n8n orchestrates opportunity ingestion and Gemini synthesis, pausing execution at a mandatory Telegram Bot approval gate before triggering Gmail API or LinkedIn publishing.',
    highlights: [
      'Pipeline A discovers relevant opportunities and drafts personalized Gmail outreach using Gemini API.',
      'Pipeline B converts raw engineering notes into structured LinkedIn technical posts.',
      'Enforces a Telegram Bot inline approval checkpoint so nothing sends or publishes without human review.',
    ],
    stack: ['n8n', 'Docker', 'Gemini API', 'Telegram Bot', 'Gmail API'],
    pipeline: [
      { label: '01. Trigger & Parse', detail: 'n8n watches project notes and opportunity feeds' },
      { label: '02. Gemini Synthesis', detail: 'Structured outreach draft or LinkedIn narrative' },
      { label: '03. Telegram Gate', detail: 'Approve / Reject checkpoint before Gmail dispatch' },
    ],
    stageFormation: 'network',
    visualPattern: 'agent',
  },
  {
    id: 'colivsync',
    index: '03',
    title: 'ColivSync Platform',
    subtitle: 'Smart Co-living Operations & Expense Engine',
    category: 'Full-Stack',
    year: '2025',
    status: 'Deployed',
    metricValue: '4',
    metricLabel: 'Engineer Team Delivery',
    summary:
      'Full-stack co-living management application featuring secure REST APIs, room booking workflows, shared budgets, and automated roommate expense splits.',
    problem:
      'Shared residences struggle with fragmented spreadsheets for room allocation, utility budgets, and multi-party expense reconciliation.',
    architecture:
      'Designed and built the Node.js + Express REST API backed by normalized SQLite tables for bookings and shared ledgers, serving a responsive Tailwind interface across Netlify and Render.',
    highlights: [
      'Architected secure backend REST endpoints and relational SQLite schemas for room reservations and budgets.',
      'Implemented deterministic shared-expense balancing across roommates in a four-engineer delivery team.',
      'Deployed decoupled frontend and API services cleanly on Netlify and Render.',
    ],
    stack: ['Node.js', 'Express.js', 'SQLite', 'JavaScript', 'Tailwind CSS'],
    pipeline: [
      { label: '01. Client Request', detail: 'Booking & ledger actions from Tailwind SPA' },
      { label: '02. Express REST API', detail: 'Input validation & shared split calculations' },
      { label: '03. SQLite Ledger', detail: 'Transactional persistence deployed on Render' },
    ],
    stageFormation: 'core',
    visualPattern: 'ledger',
  },
  {
    id: 'plant-disease',
    index: '04',
    title: 'Plant Disease Detection',
    subtitle: 'Deep CNN Leaf Pathology Classifier',
    category: 'Computer Vision',
    year: '2025',
    status: 'Completed Model',
    metricValue: 'CNN',
    metricLabel: 'TensorFlow Architecture',
    summary:
      'Convolutional neural network trained to diagnose crop leaf diseases from visual imagery, enabling rapid early-stage agricultural screening.',
    problem:
      'Late visual identification of foliar infections reduces crop yield when agronomy diagnostics are unavailable on-site.',
    architecture:
      'Multi-layer TensorFlow/Keras CNN with normalized image augmentation pipelines extracting spatial lesion textures for multi-class pathology classification.',
    highlights: [
      'Constructed multi-block Conv2D and pooling layers calibrated via systematic model evaluation.',
      'Applied OpenCV/Keras image preprocessing for illumination and orientation robustness.',
      'Evaluated precision/recall confusion matrices across healthy and diseased leaf classes.',
    ],
    stack: ['Python', 'TensorFlow', 'Keras', 'CNN', 'Image Processing'],
    pipeline: [
      { label: '01. Leaf Image Prep', detail: 'Resize, normalize & augment field leaf captures' },
      { label: '02. CNN Feature Maps', detail: 'Convolutional lesion texture extraction' },
      { label: '03. Pathology Class', detail: 'Softmax diagnostic label & confidence readout' },
    ],
    stageFormation: 'optic',
    visualPattern: 'leaf',
  },
  {
    id: 'ai-virtual-assistant',
    index: '05',
    title: 'AI Virtual Assistant',
    subtitle: 'Python Voice & NLP Command Engine',
    category: 'AI Automation',
    year: '2024',
    status: 'Completed Build',
    metricValue: 'NLP',
    metricLabel: 'Live API Voice Loop',
    summary:
      'Voice-controlled desktop assistant integrating acoustic speech recognition, natural language intent parsing, and live external API responses.',
    problem:
      'Hands-free workstation tasks require reliable speech-to-intent translation connected directly to real-time web APIs.',
    architecture:
      'Python audio listener converts spoken queries to text, resolves intent via NLP rules, and dispatches live API queries with spoken synthesis responses.',
    highlights: [
      'Integrated continuous speech recognition with low-friction wake and command execution.',
      'Built modular NLP intent handlers connected to live utility and knowledge APIs.',
      'Designed extensible command registry for system and web automation tasks.',
    ],
    stack: ['Python', 'NLP', 'Speech Recognition', 'REST APIs'],
    pipeline: [
      { label: '01. Acoustic Capture', detail: 'Microphone stream & speech-to-text decoding' },
      { label: '02. Intent Parsing', detail: 'NLP entity & command classification' },
      { label: '03. Live Execution', detail: 'REST API fetch & synthesized voice reply' },
    ],
    stageFormation: 'network',
    visualPattern: 'voice',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'cv',
    index: '01',
    title: 'Deep Learning & Computer Vision',
    focus: 'Real-time defect inspection, spatial alignment, and visual classification.',
    items: ['YOLOv8', 'Object Detection', 'OpenCV', 'Image Processing', 'CNN'],
    appliedIn: 'PCB-Sentry AOI (98% accuracy) & Plant Disease Detection',
  },
  {
    id: 'ml',
    index: '02',
    title: 'Machine Learning & Data Science',
    focus: 'End-to-end modeling, feature engineering, exploratory analysis, and evaluation.',
    items: ['scikit-learn', 'TensorFlow', 'Keras', 'NumPy', 'Pandas', 'EDA', 'Model Evaluation'],
    appliedIn: 'Internshala 96% ML Training & Kaggle Open Datasets',
  },
  {
    id: 'automation',
    index: '03',
    title: 'AI Automation, LLMs & Cloud',
    focus: 'Containerized agentic workflows, API orchestration, and human-in-the-loop gates.',
    items: ['n8n', 'Workflow Automation', 'Gemini API', 'LLM APIs', 'NLP', 'REST APIs', 'Docker', 'Kubernetes', 'DevOps'],
    appliedIn: 'LinkedIn Autonomous AI Agent & Google Cloud Skills',
  },
  {
    id: 'fullstack',
    index: '04',
    title: 'Full-Stack & Databases',
    focus: 'Shipping ML models inside resilient web dashboards and relational backends.',
    items: ['React', 'Node.js', 'Express.js', 'Flask', 'HTML5', 'CSS3', 'Tailwind CSS', 'MySQL', 'SQLite'],
    appliedIn: 'ColivSync Platform & PCB-Sentry Operator Console',
  },
  {
    id: 'languages',
    index: '05',
    title: 'Core Languages & Tooling',
    focus: 'Clean engineering foundations across Python data stacks, JVM, and web runtimes.',
    items: ['Python', 'SQL', 'Java', 'JavaScript', 'Git', 'GitHub', 'Jupyter Notebook', 'Kaggle'],
    appliedIn: 'Daily development, version control, and notebook experimentation',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'mca',
    period: '2026 – 2028',
    degree: 'Master of Computer Applications (MCA) in Data Science',
    institution: 'Alliance University',
    location: 'Bengaluru, Karnataka',
    detail: 'Ongoing postgraduate specialization in Machine Learning, Deep Learning, and Data Engineering.',
  },
  {
    id: 'bsc',
    period: 'May 2026',
    degree: 'B.Sc. in Information Technology',
    institution: 'GLS University',
    location: 'Ahmedabad, Gujarat',
    detail: 'Undergraduate foundation in software engineering, database systems, algorithms, and web architecture.',
  },
  {
    id: 'school',
    period: '2021 – 2023',
    degree: 'HSC (XII) Commerce 70% · SSC (X) 85%',
    institution: 'Arbuda Sanskar Schools',
    location: 'Ahmedabad, Gujarat',
    detail: 'Completed secondary (85%, May 2021) and higher secondary (70%, May 2023) education.',
  },
];

export const RECOGNITIONS: RecognitionItem[] = [
  {
    id: 'sih',
    category: 'Hackathon',
    title: 'Smart India Hackathon (SIH)',
    yearOrScore: 'AI Drone Mapping',
    description: 'Proposed an AI-driven urban parcel mapping platform leveraging aerial drone imagery.',
  },
  {
    id: 'hackout',
    category: 'Competition & Open Data',
    title: "HackOut'25 (DA-IICT) & Kaggle Contributor",
    yearOrScore: 'National Level',
    description: 'Competed at the national-level DA-IICT hackathon and contributed open datasets on Kaggle.',
  },
  {
    id: 'internshala',
    category: 'Certification',
    title: 'Internshala: AI and Machine Learning',
    yearOrScore: '96% Score · 2025',
    description: 'Completed intensive six-week applied AI & Machine Learning training (Sep – Oct 2025).',
  },
  {
    id: 'google-coursera',
    category: 'Cloud & Engineering',
    title: 'Google Skills & Coursera Specializations',
    yearOrScore: 'DevOps & ML',
    description: 'Completed coursework across Kubernetes, Docker, cluster management, Machine Learning, and Full Stack Development.',
  },
];
