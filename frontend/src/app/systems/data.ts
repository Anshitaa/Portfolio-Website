// ─── Showcase content ─────────────────────────────────────────────────────────
// Every number here is taken from the project's own README, CLAUDE.md or source
// (verified 2026-10-29). If a repo changes, update the value here, not the UI.

export type Layer = 'data' | 'model' | 'agent' | 'eval' | 'human' | 'infra';

export interface PipelineNode {
  id: string;
  label: string;
  tech: string;
  layer: Layer;
  what: string;
  why: string;
  tradeoff?: string;
  emits: string; // one line shown in the pipeline replay log
}

export interface Receipt {
  value: string;
  label: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean; // feedback / async paths
  bend?: number;    // curve offset for dashed edges; sign picks the side
}

export interface Diagram {
  lanes: string[];                          // one label per row, top to bottom
  pos: Record<string, [number, number]>;    // node id → [col, row]
  edges: DiagramEdge[];
}

export interface GalleryImage {
  src: string;
  w: number;
  h: number;
  caption: string;
  wide?: boolean; // span the full gallery width
}

export interface System {
  id: string;
  name: string;
  tagline: string;
  repo?: string;
  liveDemo?: string;
  liveSite?: string;
  liveLabel?: string;
  liveNote?: string;
  promptingWouldBe: string;
  thisDoes: string;
  nodes: PipelineNode[];
  receipts: Receipt[];
  decisions: { id: string; decision: string; rationale: string }[];
  stack: string[];
  diagram: Diagram;
  gallery: GalleryImage[];
  galleryNote?: string;
}

export const LAYER_STYLES: Record<Layer, { label: string; hex: string; dot: string; ring: string; chip: string }> = {
  data:  { hex: '#0ea5e9', label: 'Data',          dot: 'bg-sky-500',     ring: 'ring-sky-300',     chip: 'bg-sky-50 text-sky-700 border-sky-200' },
  model: { hex: '#a855f7', label: 'Model',         dot: 'bg-violet-600',  ring: 'ring-violet-300',  chip: 'bg-violet-50 text-violet-800 border-violet-200' },
  agent: { hex: '#6366f1', label: 'Agent / LLM',   dot: 'bg-indigo-500',  ring: 'ring-indigo-300',  chip: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  eval:  { hex: '#f59e0b', label: 'Eval / Guard',  dot: 'bg-amber-500',   ring: 'ring-amber-300',   chip: 'bg-amber-50 text-amber-800 border-amber-200' },
  human: { hex: '#10b981', label: 'Human gate',    dot: 'bg-emerald-500', ring: 'ring-emerald-300', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  infra: { hex: '#64748b', label: 'Serving',       dot: 'bg-slate-500',   ring: 'ring-slate-300',   chip: 'bg-slate-50 text-slate-700 border-slate-200' },
};


// ─── How I build with AI ──────────────────────────────────────────────────────

export const BUILD_LOOP = [
  {
    step: 'Write the plan first',
    detail:
      'Every project starts as a written plan: what the system should do, how its parts connect and what counts as finished. AI coding tools then work inside that plan rather than improvising one.',
    evidence: 'A written spec and a CLAUDE.md file in TalentLens, CreditPulse and the thesis repo',
  },
  {
    step: 'Build with AI, decide as a human',
    detail:
      'Claude Code and Cursor write first drafts of code and tests. I make the structural calls myself: how data is stored, where one service ends and another begins, and which parts need a queue.',
    evidence: 'Design decisions written down by me; implementation paired with AI',
  },
  {
    step: 'Review every change',
    detail:
      'Nothing ships because it ran once. I read each change the way a reviewer would and ask three questions. Does it match the plan? Does it keep the audit trail intact? Is the number it prints real?',
    evidence: 'Commit history; the "honest deployment" rule in the TalentLens README',
  },
  {
    step: 'Test the code, grade the AI',
    detail:
      'Ordinary code gets tests. AI output gets graded against a rubric. Docu-Sync grades change detection on 6 criteria and the written update on 5. CreditPulse handled 939 requests under load with no failures, and 95% of responses came back within 62 milliseconds.',
    evidence: 'docu-sync/services/api/eval.py · CreditPulse/tests/',
  },
  {
    step: 'Put rules around the model',
    detail:
      'Confidence scores, fairness checks and drift alarms decide what reaches a person. The model is never the final word.',
    evidence: 'Drift thresholds of 0.10 and 0.20 · fairness gate · fixed output format with a fallback',
  },
  {
    step: 'Keep a person in charge',
    detail:
      'A person approves the documentation change, corrects the risk score or reviews the flagged payment. That decision is recorded and used to train the next version of the model.',
    evidence: 'Human corrections are logged; 50 new ones trigger a retrain',
  },
];

// ─── Systems ──────────────────────────────────────────────────────────────────

export const SYSTEMS: System[] = [
  {
    id: 'talentlens',
    name: 'TalentLens',
    tagline: 'An HR platform that predicts which employees may leave, explains why, and lets an HR reviewer correct it.',
    repo: 'https://github.com/Anshitaa/TalentLens',
    liveSite: 'https://talentlens-demo.vercel.app',
    liveLabel: 'Open the live dashboard',
    liveNote: 'A read-only version running on made-up employee data. The dashboard is hosted on Vercel, the API on Render and the database on Neon. The first visit can take up to a minute while the free server wakes up.',
    promptingWouldBe: 'Paste a spreadsheet of employees into a chatbot and ask "who is likely to quit?"',
    thisDoes:
      'Collects more than 2 million HR events, gives every employee a risk score from 0 to 100 with the top three reasons behind it, and checks the model for bias and drift over time. An AI assistant answers questions by querying the live database and the company policy. When an HR reviewer disagrees with a score, the correction is saved and used to retrain the model.',
    nodes: [
      {
        id: 'gen', label: 'Synthetic HR data', tech: 'Python generator', layer: 'data',
        what: 'I generated 85,000 employees and more than 2 million HR events over 24 months, such as promotions, pay changes and reviews.',
        why: 'Downloading a ready-made dataset only shows that I can load a file. Designing the data myself gave the pipeline realistic volume and messy cases to handle.',
        emits: '85,000 employees · 2M+ events · 24 months',
      },
      {
        id: 'stream', label: 'Event pipeline', tech: 'Kafka · Airflow', layer: 'infra',
        what: 'Events flow through Kafka, a message queue, so every later stage reads from the same record and can replay it. Airflow runs five scheduled jobs: loading data, building features, scoring, drift checks and the review queue.',
        why: 'A queue separates the systems that produce events from the ones that use them, so a failure can be replayed instead of losing data.',
        tradeoff: 'It adds more moving parts than a simple scheduled script. That cost is worth it once several stages depend on the same events.',
        emits: 'employee events → risk scores · audit log · dashboard',
      },
      {
        id: 'wh', label: 'Data warehouse', tech: 'PostgreSQL · dbt', layer: 'data',
        what: 'Data moves through four layers: raw, cleaned, reporting and audit. The reporting table holds 43,844 employees and keeps a full history of every change to each one.',
        why: 'The audit layer is kept separate and can only be added to, never edited. Model decisions and human corrections become a permanent record.',
        emits: '43,844 employees · audit history is append-only',
      },
      {
        id: 'feat', label: 'Feature building', tech: 'PySpark', layer: 'data',
        what: 'For each employee, Spark calculates trends over the last 30, 90 and 180 days and compares them with peers in similar roles.',
        why: 'These calculations run over about 70 million rows, which was too slow on a single database server. Spark spreads the work across machines.',
        emits: 'feature table written · 30/90/180-day trends · peer comparison',
      },
      {
        id: 'score', label: 'Risk scoring', tech: 'XGBoost · Isolation Forest · SHAP', layer: 'model',
        what: 'One model predicts the chance an employee will leave, a second flags unusual patterns, and together they produce a risk score from 0 to 100. Each score comes with the three factors that pushed it up or down most.',
        why: 'The data is a table of numbers, where these models do well. Every HR decision also needs an explanation the affected person can understand, and these models provide one.',
        emits: 'risk score 0-100 + top 3 reasons per employee',
      },
      {
        id: 'gov', label: 'Model oversight', tech: 'MLflow · Fairlearn', layer: 'eval',
        what: 'Every training run is recorded. A fairness audit compares outcomes across groups, and a drift check raises a warning at 0.10 and triggers retraining at 0.20.',
        why: 'A model that was fair and accurate when it was trained will not necessarily stay that way. Drift has to be measured, not assumed.',
        emits: 'drift below 0.10: fine · 0.10 to 0.20: watch · above 0.20: retrain',
      },
      {
        id: 'hitl', label: 'HR review', tech: 'Active learning', layer: 'human',
        what: 'Employees whose scores fall in the uncertain middle range go to an HR reviewer. Every correction is saved, and 50 new corrections trigger a retrain. The demo includes 180 saved corrections.',
        why: 'The model asks for help exactly where it is least sure, and the reviewer\'s answer becomes training data instead of a comment that gets lost.',
        emits: '200 uncertain cases queued · correction saved · retrain at 50',
      },
      {
        id: 'agent', label: 'AI assistant', tech: 'LangChain · FAISS', layer: 'agent',
        what: 'An AI assistant with four tools: look up risk scores, search HR policy, flag a case for review and write a report. It works with Gemini, Claude, GPT-4o or a local model.',
        why: 'The assistant runs separately, so its few seconds of thinking never slow down scoring. When it finds a concern, it escalates to a person rather than acting on its own.',
        emits: 'tools used: look up scores → search policy → flag for review',
      },
      {
        id: 'serve', label: 'API and dashboard', tech: 'FastAPI · React · Kubernetes', layer: 'infra',
        what: 'A 22-route API with a live feed, a five-page dashboard, and seven containers. The Kubernetes setup adds servers automatically when the event queue backs up.',
        why: 'It scales on the length of the queue rather than on processor load, because a growing queue shows trouble earlier.',
        tradeoff: 'The Kubernetes setup runs on my machine. A cloud version is designed but not claimed.',
        emits: '22 routes · live feed · scales when the queue grows',
      },
    ],
    receipts: [
      { value: '2M+', label: 'HR events processed' },
      { value: '43,844', label: 'employees in the reporting table' },
      { value: '22', label: 'API routes plus a live feed' },
      { value: '4', label: 'assistant tools, including escalate to a person' },
      { value: '180', label: 'human corrections in the demo' },
      { value: '5', label: 'written design decisions' },
    ],
    decisions: [
      { id: 'D1', decision: 'A message queue instead of writing straight to the database', rationale: 'Producers and consumers stay independent, and a failure can be replayed.' },
      { id: 'D2', decision: 'Tree-based models instead of neural networks', rationale: 'The data is tabular, and HR decisions need explanations.' },
      { id: 'D3', decision: 'The AI assistant runs as its own service', rationale: 'Its 1 to 10 seconds of thinking cannot slow scoring, which takes under a tenth of a second.' },
      { id: 'D4', decision: 'Scale on queue length, not processor load', rationale: 'A growing queue is an early warning; processor load reacts late.' },
      { id: 'D5', decision: 'Spark for the heavy calculations', rationale: 'Trends over about 70 million rows were too slow on one database server.' },
      { id: 'FIX', decision: 'Removed three features that leaked the answer', rationale: 'A perfect accuracy score was the warning sign. Three peer comparisons were only calculated for current staff, so the model learned "missing value means already left". After removing them, current employees got a realistic spread of risk instead of nearly zero.' },
    ],
    stack: ['Kafka', 'Airflow', 'PostgreSQL', 'dbt', 'PySpark', 'XGBoost', 'SHAP', 'MLflow', 'Fairlearn', 'Optuna', 'LangChain', 'FAISS', 'FastAPI', 'React', 'Docker', 'Kubernetes', 'KEDA'],
    diagram: {
      lanes: ['Collect', 'Store & prepare', 'Score & check', 'People & AI', 'Deliver'],
      pos: { gen: [0, 0], stream: [1, 0], wh: [1, 1], feat: [2, 1], score: [2, 2], gov: [3, 2], hitl: [3, 3], agent: [1, 3], serve: [2, 4] },
      edges: [
        { from: 'gen', to: 'stream', label: '2M+ events' },
        { from: 'stream', to: 'wh', label: 'raw data' },
        { from: 'wh', to: 'feat' },
        { from: 'feat', to: 'score', label: 'features' },
        { from: 'score', to: 'gov', label: 'every run' },
        { from: 'gov', to: 'hitl', label: 'unsure cases' },
        { from: 'hitl', to: 'score', label: 'retrain at 50', dashed: true, bend: -60 },
        { from: 'wh', to: 'agent', label: 'live data' },
        { from: 'agent', to: 'hitl', label: 'flag for review', dashed: true },
        { from: 'score', to: 'serve' },
        { from: 'agent', to: 'serve' },
      ],
    },
    gallery: [
      { src: '/systems/talentlens/dashboard.png', w: 1600, h: 1365, caption: 'The live dashboard after the leakage fix: 30,824 employees scored, 32 of them high risk.' },
      { src: '/systems/talentlens/governance.png', w: 1600, h: 1365, caption: 'Oversight page: every training run, a stable drift reading of 0.025 and the log of 180 human corrections.' },
      { src: '/systems/talentlens/risk-explorer.png', w: 1600, h: 1183, caption: 'Risk Explorer: every score shows the main reason behind it.' },
    ],
  },
  {
    id: 'docusync',
    name: 'Docu-Sync',
    tagline: 'Keeps documentation in step with an app\'s design. It spots what changed between two screenshots, rewrites the right section of the docs and proposes the change for a person to approve.',
    repo: 'https://github.com/Anshitaa/DocumentSync',
    liveSite: 'https://docusync-demo.onrender.com',
    liveLabel: 'Try the live demo',
    liveNote: 'Runs the real pipeline on sample or uploaded screenshots. Instead of opening a real pull request, the demo shows the exact change it would propose. Hosted on Render; the first visit can take up to a minute while the free server wakes up.',
    promptingWouldBe: 'Upload two screenshots to a chatbot, ask it to "update my README" and paste in whatever it writes.',
    thisDoes:
      'Measures exactly where two screenshots differ, asks a vision model what changed, finds the parts of the documentation that the change affects and rewrites only those. Each rewrite comes with a confidence score and its reasoning, and goes to a person as a proposed change rather than being published directly. The system grades its own output against two rubrics: 6 criteria for spotting the change and 5 for writing the update.',
    nodes: [
      {
        id: 'in', label: 'Two screenshots', tech: 'file upload', layer: 'data',
        what: 'A before and an after screenshot of the app come in through one clearly defined entry point.',
        why: 'The system starts from what the screen actually shows, so it never has to guess what changed from a text description.',
        emits: 'before.png, after.png received',
      },
      {
        id: 'ssim', label: 'Pixel comparison', tech: 'OpenCV · scikit-image', layer: 'model',
        what: 'An image-similarity measure scores how alike the two screenshots are and draws boxes around every region that changed.',
        why: 'It is fast, repeatable and exact about where something changed. That gives the AI a measured fact to be checked against.',
        tradeoff: 'It cannot tell a colour tweak from a full redesign. The next step covers that.',
        emits: '85.9% similar · changed regions boxed',
      },
      {
        id: 'vision', label: 'Vision analysis', tech: 'Gemini 3.5 Flash-Lite', layer: 'agent',
        what: 'A vision model looks at both screenshots and describes what changed, which elements were affected, what kind of change it was and how significant it is.',
        why: 'The pixel comparison says where; the model says what and why it matters. Each covers the other\'s blind spot.',
        tradeoff: 'It adds a second or two and one AI call per comparison; at high volume it would need caching.',
        emits: 'new Analytics link · button renamed · severity: moderate',
      },
      {
        id: 'rag', label: 'Find the right section', tech: 'Gemini embeddings', layer: 'agent',
        what: 'The documentation is split into its sections, and the three sections most related to the change are retrieved.',
        why: 'Feeding the model only the opening of a document would always give it the introduction. A navigation change should be written into the Navigation section.',
        emits: 'sections used: Dashboard, Navigation, Settings',
      },
      {
        id: 'gen', label: 'Write the update', tech: 'structured JSON', layer: 'agent',
        what: 'The model must return three fields: the new text, a confidence score from 0 to 1 and its reasoning. If the reply is malformed, the system falls back to plain text instead of crashing.',
        why: 'A fixed format means the interface, the grading step and the approval step can each read the field they need.',
        emits: 'confidence 0.95 · reasoning attached',
      },
      {
        id: 'conf', label: 'Confidence label', tech: 'high ≥ 0.85 · medium ≥ 0.65', layer: 'eval',
        what: 'Every update is labelled high, medium or low confidence, with the model\'s reasoning shown beside it.',
        why: 'The reviewer should know how far to trust a change before reading it.',
        emits: 'label: high confidence',
      },
      {
        id: 'pr', label: 'Human approval', tech: 'GitHub pull request', layer: 'human',
        what: 'The update is proposed on GitHub as a pull request, a change that waits for approval. Nothing is published until a person accepts it.',
        why: 'The automation writes the draft; a person decides whether it goes out.',
        emits: 'change proposed for review',
      },
      {
        id: 'eval', label: 'Self-grading', tech: 'eval.py · 6 + 5 criteria', layer: 'eval',
        what: 'Three test cases, including two identical screenshots, are graded on 6 criteria for detecting the change and 5 for writing the update.',
        why: 'The identical pair checks that the system can say "nothing changed". A tool that always finds a difference is broken.',
        emits: '3 cases graded on 6 + 5 criteria',
      },
    ],
    receipts: [
      { value: '4', label: 'pipeline stages' },
      { value: '6 + 5', label: 'grading criteria, in two rubrics' },
      { value: '3', label: 'test cases, including "nothing changed"' },
      { value: '3', label: 'documentation sections retrieved per change' },
      { value: '0 to 1', label: 'confidence score on every update' },
      { value: '0', label: 'changes published without approval' },
    ],
    decisions: [
      { id: 'D1', decision: 'Pixel comparison and a vision model together', rationale: 'One is precise about where, the other understands what.' },
      { id: 'D2', decision: 'Retrieve the relevant sections, not the whole document', rationale: 'The update is written into the part of the docs that actually changed.' },
      { id: 'D3', decision: 'A fixed output format instead of free text', rationale: 'Every later step can read its field, and bad output falls back safely.' },
      { id: 'D4', decision: 'Propose changes, never publish them', rationale: 'A person approves every documentation change.' },
    ],
    stack: ['Python', 'Flask', 'OpenCV', 'scikit-image', 'Gemini 3.5 Flash-Lite', 'Gemini embeddings', 'PyGithub', 'Docker'],
    diagram: {
      lanes: ['Input', 'Detect', 'Write', 'Check', 'Approve'],
      pos: { in: [1, 0], ssim: [0, 1], vision: [2, 1], rag: [1, 2], gen: [2, 2], conf: [2, 3], eval: [0, 3], pr: [2, 4] },
      edges: [
        { from: 'in', to: 'ssim' },
        { from: 'in', to: 'vision' },
        { from: 'ssim', to: 'vision', label: 'changed areas' },
        { from: 'vision', to: 'rag', label: 'what changed' },
        { from: 'rag', to: 'gen', label: 'top 3 sections' },
        { from: 'gen', to: 'conf', label: 'new text' },
        { from: 'conf', to: 'pr', label: 'proposed' },
        { from: 'eval', to: 'gen', label: 'grades 6 + 5', dashed: true },
      ],
    },
    gallery: [
      { src: '/systems/docusync/ui.png', w: 1600, h: 1066, caption: 'The app: detect the change, write the update and propose it, one step at a time or all in one click.' },
      { src: '/systems/docusync/before.png', w: 1600, h: 1000, caption: 'Sample input: the screen before the change.' },
      { src: '/systems/docusync/after.png', w: 1600, h: 1000, caption: 'Sample input: the screen after. The pixel comparison finds where it changed; the vision model says what.' },
    ],
  },
  {
    id: 'creditpulse',
    name: 'CreditPulse',
    tagline: 'Checks card payments for fraud as they happen. Every decision comes with a reason, a "what would change it" answer and a fairness check.',
    repo: 'https://github.com/Anshitaa/CreditPulse',
    liveDemo: 'https://creditpulse-demo.onrender.com',
    liveNote: 'The live demo below sends a made-up payment to the real trained model and shows the reasons behind its decision. Hosted on Render.',
    promptingWouldBe: 'Ask a chatbot whether a payment "looks fraudulent".',
    thisDoes:
      'Scores each payment the moment it arrives and sorts it into one of three groups: clear, review or fraud. Payments in the uncertain middle go to a human analyst. Each decision explains what would have changed the outcome, which is what lending regulations require, and the model must pass a fairness check before it can be released.',
    nodes: [
      {
        id: 'tx', label: 'Payments', tech: 'Kafka', layer: 'data',
        what: '150,000 made-up card payments, 12.5% of them fraudulent, arrive one by one through a message queue. Fraud alerts go back out the same way.',
        why: 'Fraud has to be caught as each payment arrives, not in a report the next morning.',
        emits: 'payments in → fraud alerts out',
      },
      {
        id: 'feat', label: 'Account patterns', tech: 'Spark Structured Streaming', layer: 'data',
        what: 'As payments stream in, Spark keeps running figures for each account, such as how often it pays and how this amount compares with its usual spending, and saves them to the database.',
        why: 'These figures are calculated once as data arrives, so scoring a payment only needs to look them up.',
        emits: 'spending patterns saved per account',
      },
      {
        id: 'model', label: 'Scoring', tech: 'XGBoost · Isolation Forest · SHAP', layer: 'model',
        what: 'A fraud model and an unusual-pattern detector score each payment and list the five factors that mattered most. I calibrated the scores so a 30% score really means about a 30% chance, which brought the Brier score, a measure of calibration error, down from 0.53 to 0.10.',
        why: 'I report two accuracy figures: 0.681 on the made-up data and above 0.90 on a public real-world fraud dataset (IEEE-CIS). The first is low, and I would rather say so than hide it.',
        emits: 'fraud above 75 · review 40 to 75 · clear below 40',
      },
      {
        id: 'cf', label: 'What would change it', tech: 'Dice-ML', layer: 'eval',
        what: 'For each decision, the system says what would need to be different for a different outcome, for example "a smaller amount would have been cleared". A what-if tool lets you test changes.',
        why: 'US lending law (FCRA) requires a reason a person can act on when credit is refused. A probability alone is not a reason.',
        emits: 'smaller amount → cleared',
      },
      {
        id: 'gov', label: 'Fairness check', tech: 'Fairlearn · MLflow', layer: 'eval',
        what: 'Before release, the model must treat three protected groups within 5 percentage points of each other. A drift alarm fires if incoming data shifts too far.',
        why: 'Fairness is a condition for release, not a slide in a presentation.',
        emits: 'fairness gap under 0.05 ✓ · drift within limits ✓',
      },
      {
        id: 'review', label: 'Analyst review', tech: 'review band', layer: 'human',
        what: 'Payments scored between 40 and 75 go to a person instead of being decided automatically.',
        why: 'The model handles the clear cases and hands the uncertain ones to someone accountable.',
        emits: 'review queue → analyst',
      },
      {
        id: 'agent', label: 'Analyst assistant', tech: 'LangChain · FAISS', layer: 'agent',
        what: 'An AI assistant with five tools: summarise risk, explain a decision, run a what-if, query the database and search eight regulatory documents, including FCRA, PCI DSS, SR 11-7 and Reg E.',
        why: 'It answers from the database and the actual regulations, not from memory.',
        emits: 'tools used: explain decision → search regulations',
      },
      {
        id: 'api', label: 'API and testing', tech: 'FastAPI · pytest', layer: 'infra',
        what: 'An API with a live score feed, tested at three levels: single functions, the full flow from queue to database, and heavy traffic. Under load it handled 939 requests with no failures, and 95% of responses came back within 62 milliseconds.',
        why: 'A machine learning system is still software, and it gets the same testing discipline.',
        emits: '939 requests · 0 failures · 95% within 62 ms',
      },
    ],
    receipts: [
      { value: '150K', label: 'payments streamed' },
      { value: '0.90+', label: 'accuracy (AUC) on real-world fraud data' },
      { value: '3', label: 'decision groups' },
      { value: '5', label: 'assistant tools' },
      { value: '8', label: 'regulatory documents searchable' },
      { value: '62 ms', label: '95% of responses under load' },
    ],
    decisions: [
      { id: 'D1', decision: 'Safe to replay', rationale: 'Each batch is written to a staging table first, so re-running it never counts a payment twice.' },
      { id: 'D2', decision: 'Three groups, not yes or no', rationale: 'Uncertain cases go to a person.' },
      { id: 'D3', decision: 'An actionable reason for every decision', rationale: 'People can see what would change the outcome.' },
      { id: 'D4', decision: 'Report both accuracy figures', rationale: 'Honest about the limits of made-up data.' },
      { id: 'FIX', decision: 'Calibrated the scores before setting the groups', rationale: 'Weighting the rare fraud cases more heavily pushed the average score to 79% when only 12.5% of payments were fraud, so everything was flagged. Calibration fixed the scale, and the cut-offs were then set by how many alerts analysts can handle.' },
    ],
    stack: ['Kafka', 'Spark Structured Streaming', 'PostgreSQL', 'XGBoost', 'SHAP', 'Dice-ML', 'Fairlearn', 'MLflow', 'LangChain', 'FAISS', 'FastAPI', 'React', 'pytest'],
    diagram: {
      lanes: ['Stream', 'Score', 'Check', 'Deliver'],
      pos: { tx: [0, 0], feat: [1, 0], model: [1, 1], cf: [2, 1], gov: [0, 2], review: [2, 2], api: [1, 3], agent: [2, 3] },
      edges: [
        { from: 'tx', to: 'feat', label: 'raw payments' },
        { from: 'feat', to: 'model', label: 'patterns' },
        { from: 'model', to: 'cf', label: 'per decision' },
        { from: 'model', to: 'gov', label: 'fairness · drift' },
        { from: 'model', to: 'review', label: 'score 40 to 75' },
        { from: 'model', to: 'api', label: 'fraud / clear' },
        { from: 'agent', to: 'model', label: 'explain decision', dashed: true, bend: -70 },
        { from: 'api', to: 'agent' },
      ],
    },
    gallery: [
      { src: '/systems/creditpulse/dashboard.png', w: 1600, h: 655, caption: '500 payments through the calibrated model: 82% cleared, 16% sent to review, 1.4% flagged as fraud.' },
      { src: '/systems/creditpulse/governance.png', w: 1600, h: 1044, caption: 'The fairness check passed for all three groups (every gap under 0.05), with drift by feature and the model registry.' },
    ],
  },
  {
    id: 'thesis',
    name: 'M.S. Thesis',
    tagline: 'Effects of Natural Disasters on Fertility in the United States. My thesis measures how fertility rates move after federal disaster declarations across thousands of US counties, and the most important result is one I threw out.',
    promptingWouldBe: 'Compare fertility in disaster and non-disaster areas and report whatever looks significant.',
    thisDoes:
      'Tracks the fertility rate in every county, month by month, and compares the months just before each disaster declaration with the months just after. It corrects for the false alarms that come from running thousands of tests and checks the method four different ways. Midway through, I found that my first fertility measure was really picking up changes in who lived in each county, so I rebuilt it and re-ran everything.',
    nodes: [
      {
        id: 'src', label: 'Data sources', tech: 'FEMA · SHELDUS · Census', layer: 'data',
        what: 'Five datasets joined by county and month: FEMA disaster declarations, recorded damage, monthly births from 2007 to 2024, population by age and local income data.',
        why: 'Some declarations come with no recorded damage. The damage records let me tell real impact apart from paperwork.',
        emits: 'declarations + births + population + income, by county and month',
      },
      {
        id: 'den', label: 'Age-standardised fertility', tech: 'general fertility rate (GFR)', layer: 'data',
        what: 'The general fertility rate is age-standardised: each age group is weighted by its national fertility rate, so the measure does not shift when the local population changes.',
        why: 'My first version used crude birth counts. When a disaster changes the age mix of a county, for example when young adults move away, the rate appears to move even though fertility has not. Fixed weights do not react to who left.',
        emits: 'outcome: age-standardised general fertility rate',
      },
      {
        id: 'rdd', label: 'Before and after', tech: 'regression discontinuity', layer: 'model',
        what: 'For each county and disaster, the model compares the fertility trend in the months just before the declaration with the months just after, using windows from 4 to 20 months.',
        why: 'The declaration date is a sharp dividing line. Comparing just before with just after isolates the short-term effect of the disaster itself.',
        emits: 'jump and change in trend, per county, disaster and window',
      },
      {
        id: 'fdr', label: 'Ruling out chance', tech: 'Benjamini-Hochberg', layer: 'eval',
        what: 'A statistical correction is applied across every estimate, because running thousands of tests guarantees some false alarms.',
        why: 'With more than 25,000 tests, some results look significant by pure chance. After correction, the pooled national estimate is not significant at 7 months, which is what sent me to look inside it.',
        emits: 'pooled national estimate not significant',
      },
      {
        id: 'valid', label: 'Stress tests', tech: 'McCrary · CCT · dose-response', layer: 'eval',
        what: 'Four checks on the method: no suspicious bunching around the declaration date, the best window size chosen by formula, effects compared against the amount of damage, and a minimum damage filter.',
        why: 'This method is only as good as its assumptions. Each check tests one of them.',
        emits: '4 checks passed',
      },
      {
        id: 'self', label: 'Checking my own work', tech: 'first vs corrected run', layer: 'human',
        what: 'After rebuilding the fertility measure, I re-ran the whole analysis and compared it with the first version. 30.4% of county estimates changed direction, and the two versions agreed only weakly (correlation 0.666). Results that did not survive were removed.',
        why: 'The most important result in the thesis is one I deleted. Finding it meant reviewing my own pipeline as critically as an outside reviewer would.',
        emits: '30.4% of estimates reversed · unreliable results removed',
      },
      {
        id: 'imp', label: 'Filling the gaps', tech: 'observed vs estimated', layer: 'eval',
        what: 'Small counties often have missing birth counts. Estimating them expanded coverage from 572 to 3,227 counties, and the results agreed with the observed data almost perfectly (correlation 0.996).',
        why: 'Wider coverage is only worth having if it does not change the answer.',
        emits: 'observed vs estimated: correlation 0.996',
      },
      {
        id: 'out', label: 'Findings', tech: 'by disaster type and income', layer: 'infra',
        what: 'The national average sits close to zero, because different disasters pull fertility in opposite directions and cancel out. Broken down, winter storms lower fertility by 3.52%, low-income counties are hit 4.13 percentage points harder, and severe ice storms push it up.',
        why: 'A near-zero average does not mean nothing happened; it can hide effects that cancel. Breaking the data down is how you find them.',
        emits: 'winter storms −3.52% fertility · low-income counties 4.13 points harder',
      },
    ],
    receipts: [
      { value: '3,227', label: 'counties covered' },
      { value: '25,531', label: 'county and disaster pairs' },
      { value: '1.5M+', label: 'birth records, 2007 to 2024' },
      { value: '30.4%', label: 'of estimates reversed by my fix' },
      { value: '0.996', label: 'agreement, observed vs estimated' },
      { value: '4', label: 'checks on the method' },
    ],
    decisions: [
      { id: 'FIX', decision: 'Rebuilt the fertility measure', rationale: 'The first version mistook changes in a county\'s age mix for changes in fertility.' },
      { id: 'POOL', decision: 'Looked inside the national average', rationale: 'Corrected for chance first, then broke the pooled estimate down by disaster type and income.' },
      { id: 'CUT', decision: 'Deleted results that did not hold up', rationale: 'The earthquake result and the hurricane and unemployment result were removed.' },
    ],
    stack: ['Python', 'pandas', 'statsmodels', 'R (flexCWM)', 'Regression discontinuity', 'False discovery rate', 'Demography'],
    diagram: {
      lanes: ['Data', 'Measure', 'Estimate', 'Check', 'Report'],
      pos: { src: [0, 0], den: [1, 1], rdd: [1, 2], fdr: [2, 2], imp: [0, 3], valid: [1, 3], self: [3, 1], out: [2, 4] },
      edges: [
        { from: 'src', to: 'den', label: 'county × month' },
        { from: 'den', to: 'rdd', label: 'fertility rate' },
        { from: 'rdd', to: 'fdr', label: '25K+ estimates' },
        { from: 'rdd', to: 'imp' },
        { from: 'rdd', to: 'valid' },
        { from: 'self', to: 'den', label: 'rebuilt the measure', dashed: true },
        { from: 'fdr', to: 'out' },
        { from: 'valid', to: 'out' },
      ],
    },
    gallery: [
      { src: '/systems/thesis/us-map-winter-storm.png', w: 1600, h: 698, wide: true, caption: 'Winter storm effect on fertility by state, 7 months either side. Red marks a decline; the Northern Plains and New England carry most of it.' },
      { src: '/systems/thesis/state-bins.png', w: 1581, h: 734, wide: true, caption: 'Where the effect concentrates. Winter storms pull fertility down, while severe ice storms push it up in a different set of states. Here blue marks a decline and gold a rise.' },
      { src: '/systems/thesis/heatmap.png', w: 1600, h: 1220, caption: 'Effect by disaster type and time window. Winter storms lower fertility; severe ice storms raise it.' },
      { src: '/systems/thesis/v1-vs-v3.png', w: 1600, h: 673, caption: 'Checking my own work: the first version against the corrected one, correlation 0.666. Much of the first version reflected changes in population, not fertility.' },
      { src: '/systems/thesis/density-test.png', w: 1600, h: 569, caption: 'No suspicious bunching of cases around the declaration date.' },
      { src: '/systems/thesis/dose-response.png', w: 1600, h: 981, caption: 'Effect size compared with the amount of recorded damage.' },
    ],
  },
];

// ─── The six primitives ───────────────────────────────────────────────────────

export const PRIMITIVES: { name: string; meaning: string; cells: Record<string, string> }[] = [
  {
    name: 'Looks things up', meaning: 'The AI reads the right source instead of relying on memory.',
    cells: { talentlens: 'Searches HR policy and queries live data', docusync: 'Finds the 3 most relevant doc sections', creditpulse: 'Searches 8 regulations', thesis: 'Joins 5 datasets by county and month' },
  },
  {
    name: 'Keeps a record', meaning: 'Every decision is saved and can be replayed.',
    cells: { talentlens: 'Four data layers with full history', docusync: 'Each update on its own branch', creditpulse: 'Saved account patterns plus an audit trail', thesis: 'First and corrected runs kept side by side' },
  },
  {
    name: 'Grades its output', meaning: 'Results are measured, not eyeballed.',
    cells: { talentlens: 'Every training run and drift reading recorded', docusync: 'Two rubrics: 6 + 5 criteria', creditpulse: 'Load-tested API and both accuracy figures', thesis: 'Correction for chance plus 4 checks' },
  },
  {
    name: 'Has guardrails', meaning: 'Rules decide what reaches a person.',
    cells: { talentlens: 'Fairness audit; retrain when drift passes 0.20', docusync: 'Fixed format plus a confidence label', creditpulse: 'Fairness gap must stay under 0.05', thesis: 'Unreliable results removed, not reported' },
  },
  {
    name: 'A person decides', meaning: 'A human owns the step that matters.',
    cells: { talentlens: 'HR corrections retrain the model', docusync: 'A person approves the change', creditpulse: 'Uncertain payments go to an analyst', thesis: 'A self-review that rebuilt the fertility measure' },
  },
  {
    name: 'Runs anywhere', meaning: 'Someone else can run it and get the same answer.',
    cells: { talentlens: 'One command starts 7 services', docusync: 'One command, documented API', creditpulse: 'Containers plus a test suite', thesis: 'Numbered scripts run in order' },
  },
];
