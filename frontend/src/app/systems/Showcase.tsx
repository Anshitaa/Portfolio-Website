'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BUILD_LOOP, LAYER_STYLES, PRIMITIVES, SYSTEMS, type GalleryImage, type Layer, type System } from './data';
import ArchitectureDiagram from './ArchitectureDiagram';
import LiveDemo from './LiveDemo';


// ─── Guided tour: diagram + step card ────────────────────────────────────────

const AUTOPLAY_MS = 2600;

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

  useEffect(() => { setPlaying(false); }, [system.id]);

  const next = () => { setPlaying(false); if (last) onNext(); else setStep(step + 1); };
  const prev = () => { setPlaying(false); if (step === 0) onPrev(); else setStep(step - 1); };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
      {/* Diagram */}
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Follow one request through the system · or click any component
          </p>
          <button
            onClick={() => { if (last) setStep(0); setPlaying(p => !p); }}
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-purple-700 transition-colors"
            aria-pressed={playing}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${playing ? 'bg-emerald-400 animate-pulse' : 'bg-white'}`} />
            {playing ? 'Pause' : last ? 'Replay' : 'Play'}
          </button>
        </div>

        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <ArchitectureDiagram
            system={system}
            selected={node.id}
            cursor={step}
            running={false}
            tour
            onSelect={id => { setPlaying(false); setStep(system.nodes.findIndex(n => n.id === id)); }}
          />
        </div>
        <p className="mt-2 text-xs text-gray-500 sm:hidden">Scroll sideways to see the whole system →</p>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {(Object.keys(LAYER_STYLES) as Layer[])
            .filter(l => system.nodes.some(n => n.layer === l))
            .map(l => (
              <span key={l} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                <span className={`h-2 w-2 rounded-full ${LAYER_STYLES[l].dot}`} />
                {LAYER_STYLES[l].label}
              </span>
            ))}
          <span className="inline-flex items-center gap-1.5 text-xs text-purple-600">
            <span className="w-4 border-t-2 border-dashed border-purple-400" />
            Feedback loop
          </span>
        </div>
      </div>

      {/* Step card */}
      <div className="border-t border-gray-100 bg-gray-50/70 p-5 sm:p-7" aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs font-semibold text-purple-600">
            Step {step + 1} of {total}
          </span>
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.chip}`}>
            {style.label}
          </span>
          <span className="text-xs font-mono text-gray-600">{node.tech}</span>
        </div>

        <div key={node.id} className="animate-[fadeIn_.35s_ease-out] motion-reduce:animate-none">
          <h4 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">{node.label}</h4>
          <dl className={`mt-4 grid gap-5 text-[15px] ${node.tradeoff ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500">What it does</dt>
              <dd className="mt-1 text-gray-800 leading-relaxed">{node.what}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-purple-600">Why I built it this way</dt>
              <dd className="mt-1 text-gray-800 leading-relaxed">{node.why}</dd>
            </div>
            {node.tradeoff && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-amber-600">Tradeoff</dt>
                <dd className="mt-1 text-gray-800 leading-relaxed">{node.tradeoff}</dd>
              </div>
            )}
          </dl>
          <p className="mt-5 rounded-lg bg-gray-950 px-4 py-2.5 font-mono text-[13px] text-gray-200">
            <span className="text-purple-300">→ </span>{node.emits}
          </p>
        </div>

        {/* Step controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={prev}
            disabled={step === 0 && !prevName}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:border-purple-400 disabled:opacity-40"
          >
            ← {step === 0 && prevName ? prevName : 'Previous'}
          </button>
          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            {system.nodes.map((n, i) => (
              <button
                key={n.id}
                tabIndex={-1}
                onClick={() => { setPlaying(false); setStep(i); }}
                className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-purple-600' : i < step ? 'w-2 bg-purple-300' : 'w-2 bg-gray-300'}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            disabled={last && !nextName}
            className="rounded-full bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-40"
          >
            {last && nextName ? `Next system: ${nextName}` : 'Next step'} →
          </button>
        </div>
        <p className="mt-3 text-xs text-gray-500">Tip: use the ← and → keys to step through.</p>
      </div>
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
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-600">
        {system.galleryNote}
      </div>
    ) : null;
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
        From the real system · click to enlarge
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        {system.gallery.map((img, i) => {
          const wide = img.wide || (i === 0 && system.gallery.length % 2 === 1);
          return (
          <figure key={img.src} className={wide ? 'sm:col-span-2' : ''}>
            <button
              onClick={() => setOpen(img)}
              className="block w-full overflow-hidden rounded-xl border border-gray-200 bg-white hover:border-purple-300 hover:shadow-md transition-all"
            >
              <Image src={img.src} alt={img.caption} width={img.w} height={img.h}
                className="w-full h-auto" sizes={wide ? '(min-width: 1024px) 1100px, 100vw' : '(min-width: 1024px) 560px, 100vw'} />
            </button>
            <figcaption className="mt-2 text-sm text-gray-600 leading-snug">{img.caption}</figcaption>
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
          <p className="text-sm text-gray-200 text-center max-w-2xl">{open.caption}</p>
          <button className="text-xs text-gray-500 hover:text-white">Close (Esc)</button>
        </div>
      )}
    </div>
  );
}

// ─── One system section ──────────────────────────────────────────────────────

function SystemSection(props: TourProps) {
  const { system } = props;
  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-lg text-gray-800 leading-relaxed">{system.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          {system.liveSite && (
            <a href={system.liveSite} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {system.liveLabel ?? 'Open the live demo'}
            </a>
          )}
          {system.liveDemo && !system.liveSite && (
            <a href={`#live-${system.id}`}
              onClick={e => { e.preventDefault(); document.getElementById(`live-${system.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
              className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Try the live demo ↓
            </a>
          )}
          {system.repo && (
            <a href={system.repo} target="_blank" rel="noopener noreferrer"
              className="text-sm font-medium text-purple-600 hover:text-purple-800">
              View source on GitHub →
            </a>
          )}
        </div>
        {system.liveNote && (
          <p className="mt-2 max-w-3xl text-xs text-gray-500">{system.liveNote}</p>
        )}
      </div>

      <Tour {...props} />

      {/* Prompting vs system */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Prompting would be</p>
          <p className="mt-2 text-gray-600 italic leading-relaxed">“{system.promptingWouldBe}”</p>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">This system does</p>
          <p className="mt-2 text-gray-800 leading-relaxed">{system.thisDoes}</p>
        </div>
      </div>

      {system.liveDemo && (
        <div id={`live-${system.id}`} className="scroll-mt-24">
          <LiveDemo key={`d-${system.id}`} api={system.liveDemo} />
        </div>
      )}

      <Gallery key={`g-${system.id}`} system={system} />

      {/* Receipts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {system.receipts.map(r => (
          <div key={r.label} className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-2xl font-bold text-gray-900 tabular-nums tracking-tight">{r.value}</p>
            <p className="mt-1 text-sm text-gray-600 leading-snug">{r.label}</p>
          </div>
        ))}
      </div>

      {/* Decisions + stack */}
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
          <p className="px-5 pt-5 text-xs font-semibold uppercase tracking-wider text-gray-500">Design decisions</p>
          <ul className="mt-3 divide-y divide-gray-100">
            {system.decisions.map(d => (
              <li key={d.id} className="px-5 py-3 flex gap-4 text-[15px]">
                <span className="font-mono text-xs text-purple-600 w-16 shrink-0 pt-0.5">{d.id}</span>
                <div>
                  <p className="font-medium text-gray-900">{d.decision}</p>
                  <p className="text-gray-600">{d.rationale}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Stack</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {system.stack.map(t => (
              <span key={t} className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-800">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Showcase() {
  const [active, setActive] = useState(SYSTEMS[0].id);
  const [step, setStep] = useState(0);
  const [loopStep, setLoopStep] = useState(0);
  const sysIndex = Math.max(0, SYSTEMS.findIndex(s => s.id === active));
  const system = SYSTEMS[sysIndex];
  const nextSys = SYSTEMS[sysIndex + 1];
  const prevSys = SYSTEMS[sysIndex - 1];
  const tourRef = useRef<HTMLDivElement>(null);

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

  // Arrow keys step through the tour while it is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
      const r = tourRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 80 || r.top > window.innerHeight - 80) return;
      e.preventDefault();
      if (e.key === 'ArrowRight') goNext(); else goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  return (
    <main className="min-h-screen bg-[#fafafa] text-gray-900">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="text-sm font-semibold tracking-tight hover:text-purple-600">
            Anshita <span className="text-purple-600">Bhardwaj</span>
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6 text-sm text-gray-700">
            <a href="#workflow" className="hidden sm:inline hover:text-purple-600">Workflow</a>
            <a href="#systems" className="hidden sm:inline hover:text-purple-600">Systems</a>
            <a href="#primitives" className="hidden sm:inline hover:text-purple-600">Primitives</a>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
              className="rounded-full bg-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-700">
              Resume
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14">
        <p className="text-sm font-medium text-purple-600">AI engineering · system design</p>
        <h1 className="mt-4 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] max-w-4xl">
          A prompt is a request.
          <br />
          <span className="text-purple-600">A workflow is a system.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-gray-700 leading-relaxed">
          Three production-pattern AI systems and a causal-inference thesis, each built with retrieval,
          state, evaluation, guardrails and a human in the loop. Click into any stage to see what it does
          and why I built it that way.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#systems" className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700">
            Explore the systems
          </a>
          <a href="https://github.com/Anshitaa" target="_blank" rel="noopener noreferrer"
            className="rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-purple-400">
            GitHub
          </a>
          <Link href="/#contact" className="rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-purple-400">
            Get in touch
          </Link>
        </div>
      </section>

      {/* Build loop */}
      <section id="workflow" className="border-y border-gray-200 bg-white scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <p className="text-sm font-medium text-purple-600">How I build with AI</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">AI writes drafts. I own the system.</h2>

          <div className="mt-10 grid lg:grid-cols-[320px_1fr] gap-8">
            <ol className="relative space-y-1">
              {BUILD_LOOP.map((s, i) => (
                <li key={s.step}>
                  <button
                    onClick={() => setLoopStep(i)}
                    aria-pressed={loopStep === i}
                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors
                      ${loopStep === i ? 'bg-purple-50 text-purple-900' : 'hover:bg-gray-50 text-gray-700'}`}
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold
                      ${loopStep === i ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">{s.step}</span>
                  </button>
                </li>
              ))}
              <li className="px-3 pt-2 text-xs text-gray-500">↺ overrides and eval results feed the next build</li>
            </ol>
            <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-6 sm:p-8 self-start">
              <p className="font-mono text-xs text-purple-600">step {loopStep + 1} / {BUILD_LOOP.length}</p>
              <h3 className="mt-2 text-2xl font-semibold">{BUILD_LOOP[loopStep].step}</h3>
              <p className="mt-4 text-gray-800 leading-relaxed text-[17px]">{BUILD_LOOP[loopStep].detail}</p>
              <div className="mt-6 rounded-lg border border-gray-200 bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Evidence</p>
                <p className="mt-1 text-sm font-mono text-gray-800">{BUILD_LOOP[loopStep].evidence}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Systems */}
      <section id="systems" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 scroll-mt-16">
        {/* Hash targets so /systems#talentlens etc. land on this section */}
        {SYSTEMS.map(s => <span key={s.id} id={s.id} className="block scroll-mt-20" aria-hidden="true" />)}
        <p className="text-sm font-medium text-purple-600">The systems</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Drawn as they are built</h2>

        <p className="mt-3 max-w-2xl text-gray-700">
          Pick a system, then step through it. A request moves through the diagram one component at a time,
          and each step says what that part does and why I built it that way.
        </p>

        <div ref={tourRef} className="mt-8 grid gap-8 lg:grid-cols-[230px_1fr] scroll-mt-20">
          {/* Rail: systems and progress */}
          <nav aria-label="Systems" className="lg:sticky lg:top-24 lg:self-start">
            <ol role="tablist" className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:gap-1">
              {SYSTEMS.map((s, i) => {
                const isActive = s.id === active;
                const pct = isActive ? ((step + 1) / s.nodes.length) * 100 : 0;
                return (
                  <li key={s.id} className="shrink-0">
                    <button
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => goSystem(s.id)}
                      className={`w-full rounded-xl px-3.5 py-2.5 text-left transition-colors
                        ${isActive ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-800 hover:border-gray-400 lg:border-transparent lg:bg-transparent lg:hover:bg-white'}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={`font-mono text-[11px] ${isActive ? 'text-purple-300' : 'text-gray-400'}`}>0{i + 1}</span>
                        <span className="text-sm font-semibold whitespace-nowrap">{s.name}</span>
                      </span>
                      <span className={`mt-2 h-1 rounded-full bg-white/15 overflow-hidden ${isActive ? 'hidden lg:block' : 'hidden'}`}>
                        <span className="block h-full rounded-full bg-purple-400 transition-all duration-500" style={{ width: `${pct}%` }} />
                      </span>
                    </button>
                    {isActive && (
                      <ol className="mt-2 mb-3 hidden lg:block border-l border-gray-200 ml-5 space-y-0.5">
                        {s.nodes.map((n, j) => (
                          <li key={n.id}>
                            <button
                              onClick={() => setStep(j)}
                              aria-current={j === step ? 'step' : undefined}
                              className={`-ml-px block w-full border-l-2 py-1 pl-3 text-left text-[13px] transition-colors
                                ${j === step ? 'border-purple-600 font-semibold text-purple-700' : j < step ? 'border-transparent text-gray-500 hover:text-gray-900' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
                            >
                              {n.label}
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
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
          </div>
        </div>
      </section>

      {/* Primitives matrix */}
      <section id="primitives" className="border-t border-gray-200 bg-white scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <p className="text-sm font-medium text-purple-600">What runs through all of them</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Six primitives, with receipts</h2>
          <p className="mt-3 max-w-2xl text-gray-700">
            These are the parts that separate a system from a notebook. Each cell is a concrete thing in the code.
          </p>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full min-w-[760px] text-[15px]">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-900 w-[200px]">Primitive</th>
                  {SYSTEMS.map(s => (
                    <th key={s.id} className="px-4 py-3 font-semibold text-gray-900">{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {PRIMITIVES.map(p => (
                  <tr key={p.name} className="align-top">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      <p className="text-sm text-gray-600 mt-0.5">{p.meaning}</p>
                    </td>
                    {SYSTEMS.map(s => (
                      <td key={s.id} className="px-4 py-3.5 text-gray-800">{p.cells[s.id]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Building something like this?</h2>
        <p className="mt-3 text-gray-700 max-w-xl mx-auto">
          I&apos;m looking for AI engineering, ML and data roles, especially in health. I&apos;m happy to walk through any of these systems live.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/#contact" className="rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white hover:bg-purple-700">
            Contact me
          </Link>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
            className="rounded-full border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 hover:border-purple-400">
            Download resume
          </a>
        </div>
      </section>
    </main>
  );
}
