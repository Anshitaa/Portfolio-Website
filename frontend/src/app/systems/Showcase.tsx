'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BUILD_LOOP, LAYER_STYLES, PRIMITIVES, SYSTEMS, type GalleryImage, type Layer, type System } from './data';
import ArchitectureDiagram from './ArchitectureDiagram';
import LiveDemo from './LiveDemo';

// Page-wide container: uses the full laptop width with comfortable side margins
const WRAP = 'mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12';

const EYEBROW = 'text-sm font-semibold uppercase tracking-wider text-violet-700';
const H2 = 'mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900';
const LABEL = 'text-sm font-semibold uppercase tracking-wider';

// Highlights whichever of the given sections is currently on screen
function useScrollSpy(ids: string[], offset = 140) {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join('|');
  useEffect(() => {
    const list = key.split('|');
    const onScroll = () => {
      let found: string | null = null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - offset <= 0) found = id;
      }
      setCurrent(found);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [key, offset]);
  return current;
}

const jumpTo = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ─── Guided tour: diagram + step card ────────────────────────────────────────

const AUTOPLAY_MS = 2800;

interface TourProps {
  system: System;
  step: number;
  setStep: (i: number) => void;
  onNext: () => void;  // past the last step: go to the next system
  onPrev: () => void;  // before the first step: go to the previous system
  nextName?: string;
  prevName?: string;
}

function Tour({ system, step, setStep, onNext, onPrev, nextName, prevName }: TourProps) {
  const [playing, setPlaying] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Esc closes the system map
  useEffect(() => {
    if (!showMap) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowMap(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showMap]);
  const total = system.nodes.length;
  const node = system.nodes[step] ?? system.nodes[0];
  const style = LAYER_STYLES[node.layer];
  const last = step === total - 1;

  // Autoplay walks this system only, then stops on the last step
  useEffect(() => {
    if (!playing) return;
    if (last) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, step, last, setStep]);

  useEffect(() => { setPlaying(false); setShowMap(false); }, [system.id]);

  const next = () => { setPlaying(false); if (last) onNext(); else setStep(step + 1); };
  const prev = () => { setPlaying(false); if (step === 0) onPrev(); else setStep(step - 1); };

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      {/* Step track */}
      <div className="border-b border-gray-100 bg-gray-50/70 px-5 sm:px-8 pt-6 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-gray-600">
            <span className="font-semibold text-gray-900">{total} steps</span> from input to result. Click any step, or press play.
          </p>
          <button
            onClick={() => { if (last) setStep(0); setPlaying(p => !p); }}
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 transition-colors"
            aria-pressed={playing}
          >
            {playing ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="0.8" /><rect x="7" y="1.5" width="3" height="9" rx="0.8" /></svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" /></svg>
            )}
            {playing ? 'Pause' : last ? 'Play again' : 'Play'}
          </button>
        </div>

        <ol className="mt-6 flex overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Steps">
          {system.nodes.map((n, i) => {
            const hex = LAYER_STYLES[n.layer].hex;
            const isCur = i === step;
            const done = i < step;
            return (
              <li key={n.id} className="relative flex-1 min-w-[112px]">
                {/* connector to the next step */}
                {i < total - 1 && (
                  <span className="absolute left-1/2 right-[-50%] top-[18px] h-[3px] rounded-full bg-gray-200" aria-hidden="true">
                    <span className="block h-full rounded-full bg-violet-600 transition-all duration-500" style={{ width: done ? '100%' : '0%' }} />
                  </span>
                )}
                <button
                  onClick={() => { setPlaying(false); setStep(i); }}
                  aria-current={isCur ? 'step' : undefined}
                  className="group relative flex w-full flex-col items-center px-1 text-center"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] text-sm font-bold transition-all duration-300
                      ${isCur ? 'scale-110 text-white shadow-lg' : done ? 'text-white' : 'bg-white text-gray-500 group-hover:text-gray-900'}`}
                    style={{ borderColor: isCur || done ? hex : '#d1d5db', backgroundColor: isCur || done ? hex : undefined }}
                  >
                    {done ? '✓' : i + 1}
                  </span>
                  <span className={`mt-2.5 text-[14px] leading-tight transition-colors
                    ${isCur ? 'font-bold text-gray-900' : 'font-medium text-gray-500 group-hover:text-gray-900'}`}>
                    {n.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Current step */}
      <div key={node.id} className="grid gap-8 lg:gap-14 px-6 sm:px-10 py-9 lg:py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] animate-[fadeIn_.35s_ease-out] motion-reduce:animate-none" aria-live="polite">
        <div className="min-w-0">
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-6xl font-bold leading-none" style={{ color: style.hex, opacity: 0.35 }}>
              {String(step + 1).padStart(2, '0')}
            </span>
            <span className={`inline-block rounded-full border px-3 py-1 text-sm font-semibold ${style.chip}`}>{style.label}</span>
          </div>
          <h3 className="mt-4 text-4xl font-extrabold tracking-tight text-gray-900">{node.label}</h3>
          <p className="mt-2 font-mono text-sm text-gray-500">{node.tech}</p>
          <div className="mt-6 rounded-2xl bg-gray-950 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">What comes out</p>
            <p className="mt-1.5 font-mono text-[15px] text-gray-100">{node.emits}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={prev}
              disabled={step === 0 && !prevName}
              className="rounded-full border border-gray-300 bg-white px-5 py-3 text-base font-semibold text-gray-800 hover:border-violet-500 disabled:opacity-40"
            >
              ← {step === 0 && prevName ? prevName : 'Back'}
            </button>
            <button
              onClick={next}
              disabled={last && !nextName}
              className="rounded-full bg-violet-700 px-6 py-3 text-base font-semibold text-white hover:bg-violet-800 disabled:opacity-40"
            >
              {last && nextName ? `Next project: ${nextName}` : 'Next step'} →
            </button>
          </div>
          <p className="mt-3 text-sm text-gray-500">The ← and → keys work too.</p>
        </div>

        <dl className="min-w-0 space-y-7 text-lg sm:text-xl leading-relaxed">
          <div>
            <dt className={`${LABEL} text-gray-500`}>What it does</dt>
            <dd className="mt-2 text-gray-800">{node.what}</dd>
          </div>
          <div>
            <dt className={`${LABEL} text-violet-700`}>Why I built it this way</dt>
            <dd className="mt-2 text-gray-800">{node.why}</dd>
          </div>
          {node.tradeoff && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
              <dt className={`${LABEL} text-amber-700`}>The tradeoff</dt>
              <dd className="mt-2 text-gray-800">{node.tradeoff}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Full system map: opens full screen so the diagram has room */}
      <div className="border-t border-gray-100 bg-gray-50/70 px-6 sm:px-10 py-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-base text-gray-600">
          <span className="font-semibold text-gray-900">See the whole system at once.</span> The map shows how every step connects.
        </p>
        <button
          onClick={() => setShowMap(true)}
          className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-base font-semibold text-gray-800 hover:border-violet-500 hover:text-violet-800 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
          </svg>
          Open the system map
        </button>
      </div>

      {showMap && (
        <div role="dialog" aria-modal="true" aria-label={`${system.name} system map`}
          className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 sm:px-10 py-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-violet-700">{system.name} · system map</p>
              <p className="text-xl font-bold text-gray-900">Step {step + 1} of {total}: {node.label}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={prev} disabled={step === 0}
                className="rounded-full border border-gray-300 bg-white px-4 py-2 text-base font-semibold text-gray-800 hover:border-violet-500 disabled:opacity-40">←</button>
              <button onClick={() => { setPlaying(false); if (!last) setStep(step + 1); }} disabled={last}
                className="rounded-full bg-violet-700 px-4 py-2 text-base font-semibold text-white hover:bg-violet-800 disabled:opacity-40">→</button>
              <button onClick={() => setShowMap(false)}
                className="ml-2 rounded-full bg-gray-900 px-5 py-2 text-base font-semibold text-white hover:bg-gray-700">Close (Esc)</button>
            </div>
          </div>
          <div className="flex-1 overflow-auto px-4 sm:px-10 py-6">
            <div className="mx-auto max-w-[1700px]">
              <ArchitectureDiagram
                system={system}
                selected={node.id}
                cursor={step}
                running={false}
                tour
                onSelect={id => { setPlaying(false); setStep(system.nodes.findIndex(n => n.id === id)); }}
              />
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                {(Object.keys(LAYER_STYLES) as Layer[])
                  .filter(l => system.nodes.some(n => n.layer === l))
                  .map(l => (
                    <span key={l} className="inline-flex items-center gap-2 text-base text-gray-600">
                      <span className={`h-3 w-3 rounded-full ${LAYER_STYLES[l].dot}`} />
                      {LAYER_STYLES[l].label}
                    </span>
                  ))}
                <span className="inline-flex items-center gap-2 text-base text-violet-700">
                  <span className="w-6 border-t-2 border-dashed border-violet-500" />
                  Feedback loop
                </span>
              </div>
              <p className="mt-4 max-w-3xl text-lg text-gray-700 leading-relaxed">{node.what}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Real screenshots and outputs ────────────────────────────────────────────

function Gallery({ system }: { system: System }) {
  const [open, setOpen] = useState<GalleryImage | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (system.gallery.length === 0) {
    return system.galleryNote ? (
      <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-6 text-base text-gray-600">
        {system.galleryNote}
      </div>
    ) : null;
  }

  return (
    <div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {system.gallery.map((img, i) => {
          const wide = img.wide || (i === 0 && system.gallery.length % 2 === 1);
          return (
            <figure key={img.src} className={wide ? 'sm:col-span-2 xl:col-span-3' : ''}>
              <button
                onClick={() => setOpen(img)}
                className="block w-full overflow-hidden rounded-2xl border border-gray-200 bg-white hover:border-violet-300 hover:shadow-lg transition-all"
              >
                <Image src={img.src} alt={img.caption} width={img.w} height={img.h}
                  className="w-full h-auto" sizes={wide ? '(min-width: 1024px) 1400px, 100vw' : '(min-width: 1024px) 480px, 100vw'} />
              </button>
              <figcaption className="mt-2.5 text-base text-gray-600 leading-snug">{img.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.caption}
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-gray-950/85 p-4 backdrop-blur-sm"
        >
          <Image src={open.src} alt={open.caption} width={open.w} height={open.h}
            className="max-h-[85vh] w-auto rounded-lg bg-white object-contain" />
          <p className="text-base text-gray-200 text-center max-w-3xl">{open.caption}</p>
          <button className="text-sm text-gray-400 hover:text-white">Close (Esc)</button>
        </div>
      )}
    </div>
  );
}

// ─── One project ─────────────────────────────────────────────────────────────

function SubHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-40 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
      {children}
    </h3>
  );
}

function SystemSection(props: TourProps) {
  const { system } = props;
  const parts = [
    { id: `${system.id}-walkthrough`, label: 'Walkthrough' },
    ...(system.liveDemo ? [{ id: `live-${system.id}`, label: 'Live demo' }] : []),
    { id: `${system.id}-screens`, label: 'Screenshots' },
    { id: `${system.id}-numbers`, label: 'By the numbers' },
    { id: `${system.id}-decisions`, label: 'Key decisions' },
  ];
  const current = useScrollSpy(parts.map(p => p.id), 180);

  return (
    <div>
      {/* Project header */}
      <div className="max-w-5xl">
        <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">{system.name}</h2>
        <p className="mt-4 text-xl sm:text-2xl text-gray-700 leading-relaxed">{system.tagline}</p>
        <p className="mt-4 text-lg text-gray-600 leading-relaxed">{system.thisDoes}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {system.liveSite && (
            <a href={system.liveSite} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full bg-gray-900 px-6 py-3 text-base font-semibold text-white hover:bg-violet-800 transition-colors">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              {system.liveLabel ?? 'Open the live demo'} ↗
            </a>
          )}
          {system.liveDemo && !system.liveSite && (
            <a href={`#live-${system.id}`} onClick={jumpTo(`live-${system.id}`)}
              className="inline-flex items-center gap-2.5 rounded-full bg-gray-900 px-6 py-3 text-base font-semibold text-white hover:bg-violet-800 transition-colors">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Try the live demo ↓
            </a>
          )}
          {system.repo && (
            <a href={system.repo} target="_blank" rel="noopener noreferrer"
              className="text-base font-semibold text-violet-700 hover:text-violet-900">
              View the code on GitHub ↗
            </a>
          )}
        </div>
        {system.liveNote && (
          <p className="mt-3 max-w-3xl text-[15px] text-gray-500 leading-relaxed">{system.liveNote}</p>
        )}
      </div>

      {/* In-project jump bar */}
      <nav aria-label={`${system.name} sections`}
        className="sticky top-[61px] z-30 -mx-5 sm:-mx-8 lg:mx-0 mt-8 border-y border-gray-200 bg-[#fafafa]/95 backdrop-blur lg:rounded-2xl lg:border">
        <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-5 sm:px-8 lg:px-3 py-2.5">
          {parts.map(p => (
            <li key={p.id} className="shrink-0">
              <a href={`#${p.id}`} onClick={jumpTo(p.id)}
                aria-current={current === p.id ? 'location' : undefined}
                className={`block rounded-full px-4 py-2 text-[15px] font-semibold transition-colors
                  ${current === p.id ? 'bg-violet-700 text-white' : 'text-gray-700 hover:bg-white hover:text-gray-900'}`}>
                {p.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 space-y-16">
        <section aria-labelledby={`${system.id}-walkthrough`}>
          <SubHeading id={`${system.id}-walkthrough`}>How it works, step by step</SubHeading>
          <div className="mt-6"><Tour {...props} /></div>
        </section>

        {system.liveDemo && (
          <section aria-labelledby={`live-${system.id}`}>
            <SubHeading id={`live-${system.id}`}>Try it yourself</SubHeading>
            <div className="mt-6"><LiveDemo key={`d-${system.id}`} api={system.liveDemo} /></div>
          </section>
        )}

        <section aria-labelledby={`${system.id}-screens`}>
          <SubHeading id={`${system.id}-screens`}>From the real system</SubHeading>
          <p className="mt-2 text-base text-gray-500">Click any image to enlarge it.</p>
          <div className="mt-6"><Gallery key={`g-${system.id}`} system={system} /></div>
        </section>

        <section aria-labelledby={`${system.id}-numbers`}>
          <SubHeading id={`${system.id}-numbers`}>By the numbers</SubHeading>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {system.receipts.map(r => (
              <div key={r.label} className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-3xl sm:text-4xl font-extrabold text-gray-900 tabular-nums tracking-tight">{r.value}</p>
                <p className="mt-2 text-base text-gray-600 leading-snug">{r.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${system.id}-decisions`}>
          <SubHeading id={`${system.id}-decisions`}>Key decisions</SubHeading>
          <div className="mt-6 grid xl:grid-cols-[minmax(0,1fr)_380px] gap-6">
            <ul className="rounded-3xl border border-gray-200 bg-white divide-y divide-gray-100">
              {system.decisions.map(d => (
                <li key={d.id} className="px-6 py-5 flex gap-5">
                  <span className="font-mono text-sm font-bold text-violet-700 w-12 shrink-0 pt-1">{d.id}</span>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{d.decision}</p>
                    <p className="mt-1 text-base text-gray-600 leading-relaxed">{d.rationale}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="rounded-3xl border border-gray-200 bg-white p-6 self-start">
              <p className={`${LABEL} text-gray-500`}>Tools used</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {system.stack.map(t => (
                  <span key={t} className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm text-gray-800">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const PAGE_SECTIONS = [
  { id: 'systems', label: 'Projects' },
  { id: 'workflow', label: 'How I work' },
  { id: 'primitives', label: 'What they share' },
];

export default function Showcase() {
  const [active, setActive] = useState(SYSTEMS[0].id);
  const [step, setStep] = useState(0);
  const [loopStep, setLoopStep] = useState(0);
  const sysIndex = Math.max(0, SYSTEMS.findIndex(s => s.id === active));
  const system = SYSTEMS[sysIndex];
  const nextSys = SYSTEMS[sysIndex + 1];
  const prevSys = SYSTEMS[sysIndex - 1];
  const tourRef = useRef<HTMLDivElement>(null);
  const pageSection = useScrollSpy(PAGE_SECTIONS.map(s => s.id), 120);

  // Deep links from the homepage: /systems#talentlens opens that system
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (SYSTEMS.some(s => s.id === id)) { setActive(id); setStep(0); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const goSystem = useCallback((id: string, atEnd = false) => {
    const target = SYSTEMS.find(s => s.id === id);
    if (!target) return;
    setActive(id);
    setStep(atEnd ? target.nodes.length - 1 : 0);
    history.replaceState(null, '', `#${id}`);
    tourRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const goNext = useCallback(() => {
    if (step < system.nodes.length - 1) setStep(step + 1);
    else if (nextSys) goSystem(nextSys.id);
  }, [step, system, nextSys, goSystem]);

  const goPrev = useCallback(() => {
    if (step > 0) setStep(step - 1);
    else if (prevSys) goSystem(prevSys.id, true);
  }, [step, prevSys, goSystem]);

  // Arrow keys step through the walkthrough while it is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
      const r = document.getElementById(`${system.id}-walkthrough`)?.parentElement?.getBoundingClientRect();
      if (!r || r.bottom < 80 || r.top > window.innerHeight - 80) return;
      e.preventDefault();
      if (e.key === 'ArrowRight') goNext(); else goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, system.id]);

  return (
    <main className="min-h-screen bg-[#fafafa] text-gray-900">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className={`${WRAP} py-3 flex items-center justify-between gap-4`}>
          <Link href="/" className="text-base font-bold tracking-tight hover:text-violet-700">
            Anshita <span className="text-violet-700">Bhardwaj</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2 text-[15px]">
            <Link href="/" className="hidden md:inline rounded-full px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100">← Home</Link>
            {PAGE_SECTIONS.map(s => (
              <a key={s.id} href={`#${s.id}`} onClick={jumpTo(s.id)}
                className={`hidden sm:inline rounded-full px-4 py-2 font-semibold transition-colors
                  ${pageSection === s.id ? 'bg-violet-50 text-violet-800' : 'text-gray-700 hover:bg-gray-100'}`}>
                {s.label}
              </a>
            ))}
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
              className="ml-1 rounded-full bg-violet-700 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-800">
              Resume
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-[#2a1065] to-indigo-950 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-violet-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-1/4 h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className={`${WRAP} relative pt-16 sm:pt-24 pb-16`}>
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-300">AI engineering · system design</p>
          <h1 className="mt-4 text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.02] max-w-5xl">
            A prompt is a request.
            <br />
            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">A workflow is a system.</span>
          </h1>
          <p className="mt-7 max-w-3xl text-xl sm:text-2xl text-violet-100/90 leading-relaxed">
            Four projects, each built so a person can trust the result. The AI looks things up instead of guessing,
            its output is checked before anyone sees it, and a person makes the final call. Pick a project and step
            through it to see what each part does and why I built it that way.
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {SYSTEMS.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} onClick={e => { e.preventDefault(); goSystem(s.id); }}
                className="group rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-left backdrop-blur hover:border-violet-300/60 hover:bg-white/10 transition-all">
                <span className="flex items-center justify-between">
                  <span className="font-mono text-sm text-violet-300">0{i + 1}</span>
                  <span className="text-violet-200 transition-transform group-hover:translate-x-1">→</span>
                </span>
                <span className="mt-2 block text-xl font-bold">{s.name}</span>
                <span className="mt-1 block text-sm text-violet-100/75">{s.tagline.split(/(?<=[.?]) /)[0]}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="systems" className="scroll-mt-16">
        <div className={`${WRAP} py-14`}>
          {SYSTEMS.map(s => <span key={s.id} id={s.id} className="block scroll-mt-20" aria-hidden="true" />)}
          <p className={EYEBROW}>The projects</p>
          <h2 className={H2}>Four projects, step by step</h2>

          <div ref={tourRef} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)] scroll-mt-20">
            {/* Project switcher */}
            <nav aria-label="Projects" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <ol role="tablist" className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1 -mx-5 px-5 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:gap-1.5">
                {SYSTEMS.map((s, i) => {
                  const isActive = s.id === active;
                  const pct = isActive ? ((step + 1) / s.nodes.length) * 100 : 0;
                  return (
                    <li key={s.id} className="shrink-0">
                      <button
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => goSystem(s.id)}
                        className={`w-full rounded-2xl px-4 py-3 text-left transition-colors
                          ${isActive ? 'bg-gray-900 text-white shadow-lg' : 'bg-white border border-gray-200 text-gray-800 hover:border-violet-300 lg:border-transparent lg:bg-transparent lg:hover:bg-white'}`}
                      >
                        <span className="flex items-center gap-3">
                          <span className={`font-mono text-sm ${isActive ? 'text-violet-300' : 'text-gray-400'}`}>0{i + 1}</span>
                          <span className="text-lg font-bold whitespace-nowrap">{s.name}</span>
                        </span>
                        <span className={`mt-2.5 h-1 rounded-full bg-white/15 overflow-hidden ${isActive ? 'hidden lg:block' : 'hidden'}`}>
                          <span className="block h-full rounded-full bg-violet-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="min-w-0">
              <SystemSection
                system={system}
                step={step}
                setStep={setStep}
                onNext={goNext}
                onPrev={goPrev}
                nextName={nextSys?.name}
                prevName={prevSys?.name}
              />
              {nextSys && (
                <button onClick={() => goSystem(nextSys.id)}
                  className="mt-16 group flex w-full items-center justify-between rounded-3xl bg-gray-900 px-8 py-7 text-left text-white hover:bg-violet-800 transition-colors">
                  <span>
                    <span className="block text-sm font-semibold uppercase tracking-wider text-violet-300 group-hover:text-violet-100">Next project</span>
                    <span className="mt-1 block text-3xl font-extrabold">{nextSys.name}</span>
                  </span>
                  <span className="text-4xl transition-transform group-hover:translate-x-1">→</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How I work */}
      <section id="workflow" className="border-y border-gray-200 bg-white scroll-mt-16">
        <div className={`${WRAP} py-16`}>
          <p className={EYEBROW}>How I build with AI</p>
          <h2 className={H2}>AI writes drafts. I own the system.</h2>

          <div className="mt-10 grid lg:grid-cols-[380px_1fr] gap-10">
            <ol className="relative space-y-1.5">
              {BUILD_LOOP.map((s, i) => (
                <li key={s.step}>
                  <button
                    onClick={() => setLoopStep(i)}
                    aria-pressed={loopStep === i}
                    className={`w-full flex items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-colors
                      ${loopStep === i ? 'bg-violet-50 text-violet-950' : 'hover:bg-gray-50 text-gray-700'}`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold
                      ${loopStep === i ? 'bg-violet-700 text-white' : 'bg-gray-100 text-gray-600'}`}>
                      {i + 1}
                    </span>
                    <span className="text-lg font-semibold">{s.step}</span>
                  </button>
                </li>
              ))}
              <li className="px-4 pt-3 text-base text-gray-500">↺ Corrections and grades feed the next build</li>
            </ol>
            <div className="rounded-3xl border border-gray-200 bg-gray-50/60 p-8 sm:p-10 self-start">
              <p className="font-mono text-sm text-violet-700">step {loopStep + 1} of {BUILD_LOOP.length}</p>
              <h3 className="mt-2 text-3xl font-extrabold tracking-tight">{BUILD_LOOP[loopStep].step}</h3>
              <p className="mt-5 text-xl text-gray-800 leading-relaxed">{BUILD_LOOP[loopStep].detail}</p>
              <div className="mt-7 rounded-2xl border border-gray-200 bg-white px-5 py-4">
                <p className={`${LABEL} text-gray-500`}>Where to see it</p>
                <p className="mt-1.5 text-base text-gray-800">{BUILD_LOOP[loopStep].evidence}</p>
              </div>
              <div className="mt-7 flex gap-3">
                <button onClick={() => setLoopStep(Math.max(0, loopStep - 1))} disabled={loopStep === 0}
                  className="rounded-full border border-gray-300 bg-white px-5 py-2.5 text-base font-semibold text-gray-800 hover:border-violet-500 disabled:opacity-40">
                  ← Back
                </button>
                <button onClick={() => setLoopStep(Math.min(BUILD_LOOP.length - 1, loopStep + 1))} disabled={loopStep === BUILD_LOOP.length - 1}
                  className="rounded-full bg-violet-700 px-5 py-2.5 text-base font-semibold text-white hover:bg-violet-800 disabled:opacity-40">
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What they share */}
      <section id="primitives" className="bg-white scroll-mt-16">
        <div className={`${WRAP} py-16`}>
          <p className={EYEBROW}>What every project shares</p>
          <h2 className={H2}>Six habits, with proof</h2>
          <p className="mt-4 max-w-3xl text-xl text-gray-700 leading-relaxed">
            These habits are what separate a working system from a one-off experiment. Each cell points to something
            real in the code.
          </p>

          <div className="mt-10 overflow-x-auto rounded-3xl border border-gray-200">
            <table className="w-full min-w-[900px] text-base">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-6 py-4 text-lg font-bold text-gray-900 w-[260px]">Habit</th>
                  {SYSTEMS.map(s => (
                    <th key={s.id} className="px-6 py-4 text-lg font-bold text-gray-900">{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {PRIMITIVES.map(p => (
                  <tr key={p.name} className="align-top">
                    <td className="px-6 py-5">
                      <p className="text-lg font-bold text-gray-900">{p.name}</p>
                      <p className="text-base text-gray-600 mt-1">{p.meaning}</p>
                    </td>
                    {SYSTEMS.map(s => (
                      <td key={s.id} className="px-6 py-5 text-gray-800 leading-relaxed">{p.cells[s.id]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-gray-200">
        <div className={`${WRAP} py-20 text-center`}>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Building something like this?</h2>
          <p className="mt-5 text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
            I&apos;m looking for AI engineering, machine learning and data roles, especially in health. I&apos;m happy
            to walk you through any of these projects live.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/#contact" className="rounded-full bg-violet-700 px-7 py-3.5 text-base font-semibold text-white hover:bg-violet-800">
              Contact me
            </Link>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
              className="rounded-full border border-gray-300 bg-white px-7 py-3.5 text-base font-semibold text-gray-800 hover:border-violet-500">
              Download resume
            </a>
            <Link href="/" className="rounded-full border border-gray-300 bg-white px-7 py-3.5 text-base font-semibold text-gray-800 hover:border-violet-500">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
