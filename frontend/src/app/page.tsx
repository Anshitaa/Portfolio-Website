import { sanityClient } from '@/lib/sanity.client';
import { personalInfoQuery, publicationsQuery } from '@/lib/queries';
import Image from 'next/image';
import Link from 'next/link';
import NavBar from './components/NavBar';
import ContactForm from './components/ContactForm';

// ─── Type Definitions ────────────────────────────────────────────────────────

interface Publication {
  _id: string;
  title: string;
  authors: string;
  journal: string;
  year: string;
  doi?: string;
  status: string;
  abstract?: string;
}

// ─── Publication link map ─────────────────────────────────────────────────────

const PUBLICATION_LINKS: Record<string, string> = {
  "Reimagining CAPTCHA Security: A Case for Retiring Alphanumeric Text-Based CAPTCHAs":
    "https://drive.google.com/file/d/14fs1fwkJptnpICUDdoBbEXmEVgB9DUiM/view?usp=sharing",
  "Modeling the Spread of COVID-19 in Lombardy: Adaptation of the SEIQRS Mathematical Framework":
    "https://drive.google.com/file/d/1HoMtn74ZgIcbb1lmhK7G1BkI9YV6ZsRs/view?usp=sharing",
  "Artificial Intelligence Hallucinations Fueling Deepfake Threats: Detection and Prevention Approaches":
    "https://www.researchsquare.com/article/rs-6771530/v1",
};

function getPublicationLink(pub: Publication): string | null {
  return PUBLICATION_LINKS[pub.title] ?? (pub.doi ? `https://doi.org/${pub.doi}` : null);
}

// ─── Data Fetching ────────────────────────────────────────────────────────────

async function getData() {
  const [personalInfo, publications] = await Promise.all([
    sanityClient.fetch(personalInfoQuery),
    sanityClient.fetch(publicationsQuery),
  ]);
  return { personalInfo, publications };
}

// ─── Content (resume is the source of truth for dates and wording) ───────────

const FLAGSHIPS = [
  {
    id: 'talentlens',
    name: 'TalentLens',
    kind: 'HR analytics with AI',
    image: '/systems/talentlens/dashboard.png',
    summary:
      'Predicts which employees may leave, explains the reasons behind each score, and lets an HR reviewer correct the model. An AI assistant answers questions from the live data and company policy.',
    decision:
      'The model scored a perfect 100% in testing, which was the warning sign. I traced it to three features that quietly gave away the answer, removed them, and the scores became realistic.',
    metrics: [['2M+', 'HR events'], ['43,844', 'employees scored'], ['180', 'human corrections']],
    repo: 'https://github.com/Anshitaa/TalentLens',
    live: 'https://talentlens-demo.vercel.app',
  },
  {
    id: 'creditpulse',
    name: 'CreditPulse',
    kind: 'Real-time fraud detection',
    image: '/systems/creditpulse/dashboard-card.png',
    summary:
      'Checks card payments for fraud as they arrive. Every decision comes with its reasons, an answer to "what would change it" and a fairness check.',
    decision:
      'The first model flagged almost every payment. I recalibrated its scores and set the cut-offs by how many alerts analysts can handle: now 82% are cleared, 16% go to review and 1.4% are flagged.',
    metrics: [['150K', 'payments'], ['0.90+', 'accuracy on real data'], ['62 ms', '95% of responses']],
    repo: 'https://github.com/Anshitaa/CreditPulse',
    live: '/systems#creditpulse',
  },
  {
    id: 'docusync',
    name: 'Docu-Sync',
    kind: 'AI documentation assistant',
    image: '/systems/docusync/ui.png',
    summary:
      'Spots what changed between two screenshots of an app, finds the right part of the documentation and rewrites it, then proposes the change for a person to approve.',
    decision:
      'I paired the vision model with an exact pixel comparison so its description can be checked, and kept a person as the final approver. It never publishes on its own.',
    metrics: [['4', 'pipeline stages'], ['6 + 5', 'grading criteria'], ['0', 'unapproved changes']],
    repo: 'https://github.com/Anshitaa/DocumentSync',
    live: 'https://docusync-demo.onrender.com',
  },
];

const MORE_PROJECTS = [
  { title: 'Responsible AI for hospital readmission', note: 'Predicts diabetic patient readmission, explains each prediction and audits the model for bias', stack: 'XGBoost · SHAP · Fairlearn', url: 'https://github.com/Anshitaa/Responsible-AI-for-Predicting-Diabetic-Patient-Readmission' },
  { title: 'Real-time anomaly detection', note: 'Flags unusual readings in streaming sensor data, deployed with a full MLOps setup', stack: 'Kafka · Spark · Kubernetes', url: 'https://github.com/Anshitaa/End-to-End-MLOps-Pipeline-for-Real-Time-Anomaly-Detection' },
  { title: 'Document question-answering agent', note: 'A chatbot that reads uploaded PDFs and cites its sources', stack: 'FastAPI · LangChain · React', url: 'https://github.com/Anshitaa/Full-Stack-LLM-Agent-with-a-Dynamic-Knowledge-Base' },
  { title: 'Streaming graph pipeline', note: 'Streams data into a graph database and keeps rankings up to date as it arrives', stack: 'Kafka · Neo4j · Helm', url: 'https://github.com/Anshitaa/Real-Time-Streaming-Pipeline-Kafka-Neo4j-Kubernetes' },
  { title: 'NYC taxi hotspot analysis', note: 'Finds statistically significant pickup hotspots across space and time', stack: 'Spark · Scala', url: 'https://github.com/Anshitaa/NYC-Taxi-Hotspot-Analysis-Spark-Scala' },
  { title: 'Geospatial query engine', note: 'Answers location queries, such as points within a distance, at large scale', stack: 'Spark SQL · Scala', url: 'https://github.com/Anshitaa/Geospatial-Query-Engine-Apache-Spark-Scala' },
  { title: 'Database partitioning engine', note: 'Splits large tables across partitions and routes new rows automatically', stack: 'PostgreSQL · Python', url: 'https://github.com/Anshitaa/Database-Partitioning-PostgreSQL-Python' },
  { title: 'NYC taxi graph analysis', note: 'Turns trip records into a network and ranks the busiest transit hubs', stack: 'Neo4j · Docker', url: 'https://github.com/Anshitaa/NYC-Taxi-Graph-ETL-Pipeline-Neo4j-Docker' },
];

const CORE_SKILLS = ['Python and SQL', 'Machine learning', 'Statistics and causal inference', 'LLMs, RAG and AI agents', 'Data engineering', 'Responsible AI and MLOps'];

const SKILL_GROUPS = [
  { area: 'Machine learning', icon: '◆', skills: ['PyTorch', 'TensorFlow', 'Keras', 'scikit-learn', 'XGBoost', 'Isolation Forest', 'LSTM', 'BERT', 'Hugging Face', 'OpenCV', 'Computer vision', 'Deep learning'], where: 'TalentLens · CreditPulse · Escorts Kubota · JustDial' },
  { area: 'LLMs and AI agents', icon: '✦', skills: ['LangChain', 'RAG', 'FAISS', 'ChromaDB', 'OpenAI API', 'Gemini API', 'Tool-using agents', 'Model Context Protocol (MCP)', 'Structured outputs', 'GraphRAG', 'Neo4j knowledge graphs', 'LLM evaluation'], where: 'TalentLens · CreditPulse · Docu-Sync' },
  { area: 'Statistics and causal inference', icon: '∑', skills: ['Biostatistics', 'Regression discontinuity', 'Causal inference', 'A/B testing', 'Hypothesis testing', 'Experimental design', 'Age-standardised rates', 'Subgroup analysis', 'Imputation', 'R'], where: 'M.S. thesis · ASU research' },
  { area: 'Responsible AI and MLOps', icon: '◎', skills: ['SHAP', 'Fairlearn', 'Drift detection (PSI)', 'Model calibration', 'MLflow', 'Human-in-the-loop review', 'Model evaluation'], where: 'TalentLens · CreditPulse · Readmission model' },
  { area: 'Data engineering', icon: '▤', skills: ['PostgreSQL', 'SQL Server', 'MySQL', 'MongoDB', 'BigQuery', 'dbt', 'Spark / PySpark', 'Kafka', 'Airflow', 'Databricks', 'Flink', 'Hadoop', 'Hive'], where: 'TalentLens · CreditPulse · Anomaly detection' },
  { area: 'Cloud and deployment', icon: '☁', skills: ['AWS (S3, Lambda, EC2, EKS)', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'FastAPI', 'Vercel', 'Render'], where: 'Every live demo on this site' },
  { area: 'Languages', icon: '{ }', skills: ['Python', 'SQL', 'R', 'Java', 'Scala', 'Go', 'C / C++', 'C#', 'TypeScript', 'JavaScript', 'Bash'], where: 'Across projects and coursework' },
  { area: 'Web and BI', icon: '▦', skills: ['React', 'Next.js', 'ASP.NET', 'Angular', 'Tableau', 'Power BI', 'Excel'], where: 'This portfolio · dashboards at JustDial' },
];

const EXPERIENCE = [
  {
    role: 'Research Assistant',
    org: 'Arizona State University',
    place: 'Tempe, AZ',
    dates: 'Aug 2024 to Present',
    points: [
      'Designed and ran a 28-year regression discontinuity study of whether federal disaster declarations change US fertility, using more than 1.5 million birth records. I built automated Python pipelines that made the data 200 times more detailed.',
      "Found a flaw in my own method: the measure used crude birth counts, so changes in a county's age mix looked like changes in fertility. I rebuilt it as an age-standardised fertility rate, validated the imputed data at r = 0.996 and re-ran the study.",
    ],
  },
  {
    role: 'Data Analyst',
    org: 'Escorts Kubota Limited',
    place: 'Haryana, India',
    dates: 'Jun 2023 to Jun 2024',
    points: [
      'Built LSTM demand-forecasting models for more than 50 products that operations teams used every day. They cut inventory costs by 10% and made planning 25% more efficient.',
      'Improved forecast accuracy by 18% through better input features, and cut equipment downtime by 30% with a model that predicts when machines need maintenance.',
    ],
  },
  {
    role: 'Data Analyst Intern',
    org: 'JustDial Ltd.',
    place: 'Maharashtra, India',
    dates: 'Jun 2022 to Aug 2022',
    points: [
      'Fine-tuned a BERT language model to classify more than 10,000 customer reviews with 92% accuracy, and made search results 15% more relevant with a TF-IDF ranking pipeline.',
    ],
  },
];

const EMAIL_FALLBACK = 'anshita.inbox@gmail.com';


// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function Home() {
  const { personalInfo, publications } = await getData();
  const email = personalInfo?.email || EMAIL_FALLBACK;
  const github = personalInfo?.github || 'https://github.com/Anshitaa';
  const linkedin = personalInfo?.linkedin || 'https://www.linkedin.com/in/anshita--bhardwaj/';

  return (
    <div id="top" className="min-h-screen bg-[#fafafa] text-gray-900 antialiased">
      <NavBar />

      {/* ── Hero ── */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-14 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
              Hi, I&apos;m{' '}
              <span className="bg-gradient-to-r from-violet-700 to-indigo-600 bg-clip-text text-transparent">
                Anshita Bhardwaj
              </span>
            </h1>
            <p className="mt-5 text-2xl sm:text-3xl font-bold text-violet-700">Data Scientist</p>
            <p className="mt-6 max-w-2xl text-xl text-gray-700 leading-relaxed">
              I&apos;m a data scientist who builds machine learning and AI systems that people can trust with real
              decisions. At Escorts Kubota, my forecasting and predictive-maintenance models cut inventory costs by 10%
              and equipment downtime by 30%. I want to bring that same rigour to a team where models shape what
              happens next.
            </p>
            <p className="mt-3 text-base text-gray-500">M.S. Data Science, Arizona State University</p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-base text-gray-500">
              <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-violet-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {email}
              </a>
              <span className="hidden sm:inline text-gray-300">·</span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                New York, NY
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href={github} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-gray-900 hover:bg-gray-700 text-white text-base font-semibold rounded-xl transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>
                GitHub
              </a>
              <a href={linkedin} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold rounded-xl transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                LinkedIn
              </a>
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-violet-200 text-violet-700 hover:bg-violet-50 text-base font-semibold rounded-xl transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Resume
              </a>
              <Link href="/systems"
                className="inline-flex items-center gap-2 px-5 py-3 bg-violet-700 hover:bg-violet-800 text-white text-base font-semibold rounded-xl transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h6v6H4zM14 12h6v6h-6zM10 9h2a2 2 0 012 2v4" />
                </svg>
                AI Workflow
              </Link>
            </div>
          </div>

          {personalInfo?.image && (
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-[280px] sm:w-[360px] lg:w-[420px]">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-300/40 to-violet-300/40 rounded-2xl rotate-6 scale-105" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl hover:-translate-y-2 transition-transform duration-300">
                  <Image
                    src={personalInfo.image}
                    alt={personalInfo.imageAlt || 'Anshita Bhardwaj'}
                    fill
                    sizes="(min-width: 1024px) 420px, (min-width: 640px) 360px, 280px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          )}
        </div>

      </section>

      {/* ── Flagship work ── */}
      <section id="work" className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">Projects</h2>
            <div className="mt-4 h-1.5 w-14 rounded-full bg-violet-700" />
          </div>
          <Link href="/systems" className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-3 text-base font-semibold text-white hover:bg-violet-800 transition-colors">
            Step through each project →
          </Link>
        </div>

        <div className="mt-10 space-y-6">
          {FLAGSHIPS.map((p, i) => (
            <article key={p.id}
              className="grid lg:grid-cols-2 overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <Link href={`/systems#${p.id}`}
                className={`relative block min-h-64 aspect-[4/3] lg:aspect-auto bg-gray-950 ${i % 2 ? 'lg:order-2' : ''}`}
                aria-label={`${p.name} architecture walkthrough`}>
                <Image src={p.image} alt={`${p.name} running`} fill
                  className="object-cover object-left-top"
                  sizes="(min-width: 1024px) 740px, 100vw" />
              </Link>
              <div className="p-7 sm:p-10 flex flex-col">
                <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">{p.kind}</p>
                <h3 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">{p.name}</h3>
                <p className="mt-4 text-lg text-gray-700 leading-relaxed">{p.summary}</p>
                <div className="mt-6 border-l-4 border-violet-300 pl-5">
                  <p className="text-sm font-semibold uppercase tracking-wider text-violet-700">The hard call</p>
                  <p className="mt-1.5 text-base text-gray-800 leading-relaxed">{p.decision}</p>
                </div>
                <dl className="mt-7 grid grid-cols-3 gap-4">
                  {p.metrics.map(([v, l]) => (
                    <div key={l}>
                      <dt className="sr-only">{l}</dt>
                      <dd className="text-3xl font-extrabold tabular-nums tracking-tight">{v}</dd>
                      <dd className="mt-0.5 text-sm text-gray-500">{l}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto pt-8 flex flex-wrap items-center gap-3">
                  <a href={p.live} {...(p.live.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-base font-semibold text-white hover:bg-violet-800 transition-colors">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Try the live demo
                  </a>
                  <Link href={`/systems#${p.id}`} className="rounded-full border border-gray-300 px-5 py-2.5 text-base font-semibold text-gray-800 hover:border-violet-500">
                    How it works
                  </Link>
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className="px-2 text-base font-semibold text-gray-600 hover:text-gray-900">Code ↗</a>
                </div>
              </div>
            </article>
          ))}

          {/* Thesis */}
          <article className="grid lg:grid-cols-2 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="p-7 sm:p-10 flex flex-col">
              <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">M.S. thesis · biostatistics and causal inference</p>
              <h3 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">Effects of Natural Disasters on Fertility in the United States</h3>
              <p className="mt-4 text-lg text-gray-700 leading-relaxed">
                A temporal regression discontinuity study of 1.5 million US birth records from 2007 to 2024. I compared
                age-standardised fertility in the months just before and just after every FEMA disaster declaration.
                The national average sits near zero because different disasters cancel out; broken down, winter storms
                lower fertility by 3.52% and low-income counties are hit hardest.
              </p>
              <div className="mt-6 border-l-4 border-violet-300 pl-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-violet-700">The hard call</p>
                <p className="mt-1.5 text-base text-gray-800 leading-relaxed">
                  Halfway through, I found my first measure was picking up changes in each county&apos;s age mix, not
                  changes in fertility. I rebuilt it as an age-standardised rate and re-ran everything; 30.4% of the
                  estimates changed direction.
                </p>
              </div>
              <dl className="mt-7 grid grid-cols-3 gap-4">
                {[['3,227', 'counties'], ['25,531', 'county and disaster pairs'], ['−3.52%', 'fertility after winter storms']].map(([v, l]) => (
                  <div key={l}>
                    <dt className="sr-only">{l}</dt>
                    <dd className="text-3xl font-extrabold tabular-nums tracking-tight">{v}</dd>
                    <dd className="mt-0.5 text-sm text-gray-500">{l}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto pt-8">
                <Link href="/systems#thesis" className="inline-flex rounded-full border border-gray-300 px-5 py-2.5 text-base font-semibold text-gray-800 hover:border-violet-500">
                  How the study works
                </Link>
              </div>
            </div>
            <Link href="/systems#thesis" className="flex flex-col justify-center bg-[#0f172a] border-t lg:border-t-0 lg:border-l border-gray-200">
              <Image src="/systems/thesis/us-map-winter-storm.png"
                alt="Map of US states showing the change in fertility after winter storm declarations"
                width={1600} height={698} className="w-full h-auto" sizes="(min-width: 1024px) 740px, 100vw" />
              <p className="px-6 pb-5 pt-2 text-sm text-slate-300">
                Change in fertility after winter storms, by state. Red marks a decline; most of it sits in the
                Northern Plains and New England.
              </p>
            </Link>
          </article>
        </div>

        {/* More projects */}
        <div className="mt-14">
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">More projects</h3>
          <ul className="mt-4 grid md:grid-cols-2 gap-x-10 border-t border-gray-200">
            {MORE_PROJECTS.map(p => (
              <li key={p.url} className="border-b border-gray-200">
                <a href={p.url} target="_blank" rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-4 py-4">
                  <span>
                    <span className="block text-lg font-semibold text-gray-900 group-hover:text-violet-700">{p.title} ↗</span>
                    <span className="block text-base text-gray-600">{p.note}</span>
                  </span>
                  <span className="shrink-0 pt-1 text-sm text-gray-400">{p.stack}</span>
                </a>
              </li>
            ))}
          </ul>
          <a href="https://github.com/Anshitaa?tab=repositories" target="_blank" rel="noopener noreferrer"
            className="mt-6 inline-block text-base font-semibold text-gray-700 hover:text-violet-700">
            All repositories on GitHub →
          </a>
        </div>
      </section>

      {/* ── Skills, by where they were used ── */}
      <section id="skills" className="bg-white border-y border-gray-200 scroll-mt-16">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
          <div className="grid gap-14 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-20">
            {/* Summary */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">Skills</h2>
              <div className="mt-4 h-1.5 w-14 rounded-full bg-violet-700" />
              <p className="mt-6 text-lg text-gray-600 leading-relaxed">
                The tools I reach for, grouped by the kind of problem they solve. Every group is backed by a project
                or role on this page.
              </p>
              <p className="mt-10 text-sm font-semibold uppercase tracking-[0.14em] text-gray-400">Core strengths</p>
              <ol className="mt-4 border-t border-gray-200">
                {CORE_SKILLS.map((c, i) => (
                  <li key={c} className="flex items-baseline gap-4 border-b border-gray-200 py-3.5">
                    <span className="font-mono text-sm text-violet-600">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-lg font-semibold text-gray-900">{c}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Full list */}
            <dl className="border-t border-gray-900/80">
              {SKILL_GROUPS.map(g => (
                <div key={g.area} className="grid gap-3 border-b border-gray-200 py-7 sm:grid-cols-[240px_minmax(0,1fr)] sm:gap-10">
                  <dt>
                    <p className="text-xl font-bold text-gray-900">{g.area}</p>
                    <p className="mt-1.5 text-sm text-gray-500 leading-snug">{g.where}</p>
                  </dt>
                  <dd className="text-[17px] leading-[1.9] text-gray-700">
                    {g.skills.map((sk, i) => (
                      <span key={sk}>
                        <span className="whitespace-nowrap">{sk}</span>
                        {i < g.skills.length - 1 && <span className="mx-2.5 text-violet-300" aria-hidden="true">/</span>}{' '}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── Experience ── */}
      <section id="experience" className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-16">
        <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">Work Experience</h2>
        <div className="mt-4 h-1.5 w-14 rounded-full bg-violet-700" />
        <div className="mt-10 space-y-4">
          {EXPERIENCE.map(e => (
            <div key={e.org} className="grid md:grid-cols-[320px_1fr] gap-4 md:gap-12 rounded-3xl border border-gray-200 bg-white p-7 sm:p-9">
              <div>
                <p className="text-xl font-bold">{e.role}</p>
                <p className="mt-0.5 text-lg font-semibold text-violet-800">{e.org}</p>
                <p className="mt-1.5 text-base text-gray-500">{e.dates} · {e.place}</p>
              </div>
              <ul className="space-y-2">
                {e.points.map(pt => (
                  <li key={pt} className="flex gap-3 text-lg text-gray-700 leading-relaxed">
                    <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── Research ── */}
      <section id="research" className="bg-white border-y border-gray-200 scroll-mt-16">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">Research Papers</h2>
          <div className="mt-4 h-1.5 w-14 rounded-full bg-violet-700" />
          <ul className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
            {publications?.map((pub: Publication) => {
              const link = getPublicationLink(pub);
              return (
                <li key={pub._id} className="grid sm:grid-cols-[80px_1fr_auto] gap-1 sm:gap-8 py-5 items-baseline">
                  <span className="text-base tabular-nums text-gray-400">{pub.year}</span>
                  <span>
                    <span className="text-lg font-semibold text-gray-900">{pub.title}</span>
                    {pub.journal && <span className="block text-base text-gray-500 italic">{pub.journal}</span>}
                  </span>
                  {link ? (
                    <a href={link} target="_blank" rel="noopener noreferrer"
                      className="inline-flex rounded-full border border-violet-200 px-4 py-1.5 text-base font-semibold text-violet-700 hover:bg-violet-50">Read ↗</a>
                  ) : <span />}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-16">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start">
          <div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">Contact</h2>
            <div className="mt-4 h-1.5 w-14 rounded-full bg-violet-700" />
            <p className="mt-6 text-xl text-gray-700 leading-relaxed max-w-lg">
              I&apos;m looking for AI engineering, machine learning and data roles, especially in health. I&apos;m happy
              to walk you through any of these projects live.
            </p>
            <div className="mt-7 space-y-2 text-lg">
              <a href={`mailto:${email}`} className="block font-semibold text-gray-900 hover:text-violet-700">{email}</a>
              <p className="text-gray-500">New York, NY</p>
              <div className="flex gap-4 pt-2">
                <a href={github} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-600 hover:text-violet-700">GitHub</a>
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-600 hover:text-violet-700">LinkedIn</a>
                <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-600 hover:text-violet-700">Resume</a>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Anshita Bhardwaj</p>
          <Link href="/systems" className="hover:text-gray-600">How these projects work →</Link>
        </div>
      </footer>
    </div>
  );
}
