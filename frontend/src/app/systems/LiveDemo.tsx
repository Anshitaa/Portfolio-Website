'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Sample = {
  amount: number;
  merchant_category: string;
  is_foreign_merchant: boolean;
  hour_of_day: number;
  txn_velocity_1h: number;
  amount_vs_avg_ratio: number;
  [k: string]: unknown;
};

type Score = {
  fraud_probability: number;
  fraud_risk_score: number;
  decision: 'CLEAR' | 'REVIEW' | 'FRAUD';
  top_features: { feature: string; shap_value: number; description: string; direction: string }[];
  inference_latency_ms: number;
};

type Status = 'waking' | 'ready' | 'scoring' | 'error';

const DECISION_STYLE: Record<Score['decision'], string> = {
  CLEAR: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  FRAUD: 'bg-rose-50 text-rose-700 border-rose-200',
};

const label = (s: string) => {
  const t = s.replace(/_encoded$/, '').replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export default function LiveDemo({ api }: { api: string }) {
  const [status, setStatus] = useState<Status>('waking');
  const [sample, setSample] = useState<Sample | null>(null);
  const [score, setScore] = useState<Score | null>(null);

  const [waitedS, setWaitedS] = useState(0);
  const wakeRef = useRef<Promise<boolean> | null>(null);

  // Free hosting sleeps when idle. Poll /health (each attempt capped at 10 s) for up to two minutes.
  const wake = useCallback(() => {
    if (!wakeRef.current) {
      wakeRef.current = (async () => {
        const t0 = Date.now();
        while (Date.now() - t0 < 120_000) {
          try {
            const r = await fetch(`${api}/health`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
            if (r.ok) return true;
          } catch { /* still waking */ }
          await new Promise(res => setTimeout(res, 3000));
        }
        return false;
      })().finally(() => { wakeRef.current = null; });
    }
    return wakeRef.current;
  }, [api]);

  useEffect(() => {
    let cancelled = false;
    wake().then(ok => { if (!cancelled) setStatus(s => (s === 'waking' ? (ok ? 'ready' : 'error') : s)); });
    return () => { cancelled = true; };
  }, [wake]);

  // Visible seconds counter while waking, so the wait never looks frozen.
  useEffect(() => {
    if (status !== 'waking') return;
    setWaitedS(0);
    const id = setInterval(() => setWaitedS(w => w + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const busyRef = useRef(false);

  const run = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setStatus('waking');
    if (!(await wake())) { setStatus('error'); busyRef.current = false; return; }
    setStatus('scoring');
    try {
      const s: Sample = await fetch(`${api}/sample`, { cache: 'no-store' }).then(r => r.json());
      const sc: Score = await fetch(`${api}/score`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(s),
      }).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      setSample(s);
      setScore(sc);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
    busyRef.current = false;
  }, [api, wake]);

  const maxShap = score ? Math.max(...score.top_features.map(f => Math.abs(f.shap_value)), 0.01) : 1;

  return (
    <div className="rounded-2xl border border-purple-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600">
            <span className={`h-2 w-2 rounded-full ${status === 'waking' ? 'bg-amber-400 animate-pulse' : status === 'error' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            Live demo
          </p>
          <p className="mt-1 text-sm text-gray-600">
            The deployed model scores a synthetic transaction and explains its decision with SHAP.
          </p>
        </div>
        <button
          onClick={run}
          disabled={status === 'scoring'}
          className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-gray-300">
          {status === 'scoring' ? 'Scoring…' : status === 'error' ? 'Try again' : score ? 'Score another' : 'Score a transaction'}
        </button>
      </div>

      <div className="px-5 py-5">
        {status === 'waking' && (
          <p className="text-sm text-gray-600">
            Waking the service ({waitedS}s). It runs on free hosting that sleeps when idle, so the first request can take up to a minute. You can click the button now and it will score as soon as the service is up.
          </p>
        )}
        {status === 'error' && (
          <p className="text-sm text-gray-600">
            The service is taking longer than usual to wake. Click Try again, or run it locally from the repo.
          </p>
        )}
        {status !== 'waking' && status !== 'error' && !score && (
          <p className="text-sm text-gray-600">Ready. Each click draws a new transaction from a seeded replay pool.</p>
        )}

        {sample && score && (
          <div className="grid gap-6 md:grid-cols-[260px_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Transaction</p>
              <dl className="mt-2 space-y-1.5 text-sm">
                {[
                  ['Amount', `$${sample.amount.toFixed(2)}`],
                  ['Merchant', label(sample.merchant_category)],
                  ['Foreign merchant', sample.is_foreign_merchant ? 'Yes' : 'No'],
                  ['Hour of day', `${sample.hour_of_day}:00`],
                  ['Txns in last hour', String(sample.txn_velocity_1h)],
                  ['Amount vs 90-day avg', `${sample.amount_vs_avg_ratio.toFixed(2)}×`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className="font-medium text-gray-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className={`rounded-md border px-2.5 py-1 text-sm font-bold ${DECISION_STYLE[score.decision]}`}>
                  {score.decision}
                </span>
                <span className="text-2xl font-bold tabular-nums text-gray-900">
                  {(score.fraud_probability * 100).toFixed(1)}%
                </span>
                <span className="text-sm text-gray-500">fraud probability</span>
                <span className="ml-auto text-xs text-gray-500 tabular-nums">
                  {score.inference_latency_ms.toFixed(1)} ms inference
                </span>
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gray-500">Why (SHAP reason codes)</p>
              <ul className="mt-2 space-y-2">
                {score.top_features.map(f => {
                  const up = f.shap_value > 0;
                  return (
                    <li key={f.feature} title={f.description} className="grid grid-cols-[150px_1fr_60px] items-center gap-3 text-sm">
                      <span className="truncate text-gray-700">{label(f.feature)}</span>
                      <span className="h-2 rounded-full bg-gray-100">
                        <span
                          className={`block h-2 rounded-full ${up ? 'bg-rose-400' : 'bg-emerald-400'}`}
                          style={{ width: `${(Math.abs(f.shap_value) / maxShap) * 100}%` }}
                        />
                      </span>
                      <span className={`text-right tabular-nums text-xs ${up ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {up ? '+' : '−'}{Math.abs(f.shap_value).toFixed(2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs text-gray-500">Red pushes toward fraud, green pushes away.</p>
            </div>
          </div>
        )}
      </div>

      <p className="border-t border-gray-100 bg-gray-50 px-5 py-2.5 text-xs text-gray-500">
        FastAPI service in Docker on Render, serving the trained XGBoost model.{' '}
        <a href={`${api}/docs`} target="_blank" rel="noopener noreferrer" className="font-medium text-purple-600 hover:text-purple-800">
          API docs →
        </a>
      </p>
    </div>
  );
}
