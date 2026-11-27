import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  aiDrafts,
  burn,
  burnSeries,
  changeOrders,
  costCodes,
  kpis,
  project,
  rfis,
  submittals,
  syncFeed,
} from './data.js';

const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = (n) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  });

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('jcd-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* storage unavailable */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('jcd-theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

function Header({ theme, toggleTheme }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">JC</span>
          <div>
            <h1>{project.name}</h1>
            <p>
              {project.number} · Job cost and status
            </p>
          </div>
        </div>
        <ul className="syncs" aria-label="Data sync status">
          {project.syncs.map((s) => (
            <li key={s.label}>
              <span className={`dot ${s.ok ? 'ok' : 'bad'}`} aria-hidden="true" />
              {s.label} synced {s.time}
            </li>
          ))}
        </ul>
        <button type="button" className="btn ghost" onClick={toggleTheme} aria-pressed={theme === 'dark'}>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
      <nav className="tabs" aria-label="Sections">
        <a href="#summary">Summary</a>
        <a href="#cost">Cost</a>
        <a href="#changes">Change orders</a>
        <a href="#items">RFIs and submittals</a>
        <a href="#activity">Activity and AI drafts</a>
      </nav>
    </header>
  );
}

function DemoBanner() {
  return (
    <div className="banner" role="note">
      <strong>Demo with sample data.</strong> The project, firms, people and every number on this page are
      fictional. It shows how a PM job-cost dashboard can pull Procore and email into one view.
    </div>
  );
}

function Kpis() {
  const over = kpis.overUnder > 0;
  const items = [
    { label: 'Original budget', value: compact(kpis.budget), sub: `${project.asOf} snapshot` },
    {
      label: 'Committed',
      value: compact(kpis.committed),
      sub: `${kpis.committedPct.toFixed(1)}% of budget bought out`,
    },
    {
      label: 'Forecast at completion',
      value: compact(kpis.forecast),
      sub: `${over ? '+' : ''}${money(kpis.overUnder)} vs budget`,
      tone: over ? 'warn' : 'good',
    },
    {
      label: 'Contingency remaining',
      value: compact(kpis.contingencyRemaining),
      sub: `of ${compact(kpis.contingencyBudget)} owner contingency`,
      tone: kpis.contingencyRemaining < kpis.contingencyBudget * 0.3 ? 'warn' : 'good',
    },
  ];
  return (
    <section id="summary" aria-labelledby="summary-h" className="kpis">
      <h2 id="summary-h" className="sr-only">Summary</h2>
      {items.map((k) => (
        <div key={k.label} className={`card kpi ${k.tone || ''}`}>
          <p className="kpi-label">{k.label}</p>
          <p className="kpi-value">{k.value}</p>
          <p className="kpi-sub">{k.sub}</p>
        </div>
      ))}
    </section>
  );
}

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
};

function BudgetChart() {
  const data = costCodes.map((c) => ({
    ...c,
    label: c.code,
  }));
  return (
    <div className="card">
      <div className="card-head">
        <h3>Budget vs committed vs forecast</h3>
        <span className="muted">By cost division</span>
      </div>
      <div
        role="img"
        aria-label={`Grouped bar chart of budget, committed and forecast for ${costCodes.length} cost divisions. Total budget ${money(kpis.budget)}, committed ${money(kpis.committed)}, forecast ${money(kpis.forecast)}. A data table follows.`}
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--grid)" vertical={false} />
            <XAxis dataKey="label" stroke="var(--muted)" tickLine={false} />
            <YAxis
              stroke="var(--muted)"
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
              width={52}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => money(v)}
              labelFormatter={(l) => {
                const c = costCodes.find((x) => x.code === l);
                return `${l} ${c ? c.name : ''}`;
              }}
              cursor={{ fill: 'var(--grid)', opacity: 0.4 }}
            />
            <Legend />
            <Bar dataKey="budget" name="Budget" fill="var(--c-budget)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="committed" name="Committed" fill="var(--c-committed)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="forecast" name="Forecast" fill="var(--c-forecast)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="table-toggle">
        <summary>View chart data as a table</summary>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Cost by division</caption>
            <thead>
              <tr>
                <th scope="col">Division</th>
                <th scope="col" className="num">Budget</th>
                <th scope="col" className="num">Committed</th>
                <th scope="col" className="num">Forecast</th>
                <th scope="col" className="num">Over / (under)</th>
              </tr>
            </thead>
            <tbody>
              {costCodes.map((c) => {
                const d = c.forecast - c.budget;
                return (
                  <tr key={c.code}>
                    <th scope="row">{c.code} {c.name}</th>
                    <td className="num">{money(c.budget)}</td>
                    <td className="num">{money(c.committed)}</td>
                    <td className="num">{money(c.forecast)}</td>
                    <td className={`num ${d > 0 ? 'neg' : ''}`}>{d > 0 ? money(d) : `(${money(-d)})`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function BurnChart() {
  return (
    <div className="card">
      <div className="card-head">
        <h3>General conditions burn curve</h3>
        <span className="muted">Week {burn.todayWeek} of {burn.totalWeeks}</span>
      </div>
      <div
        role="img"
        aria-label={`Line chart of cumulative general conditions spend. Spent ${money(burn.spent)} of a ${money(burn.cap)} cap at week ${burn.todayWeek}. Projected final ${money(burn.projectedFinal)} at the current run rate.`}
      >
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={burnSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--grid)" vertical={false} />
            <XAxis dataKey="week" stroke="var(--muted)" tickLine={false} interval={9} />
            <YAxis
              stroke="var(--muted)"
              tickLine={false}
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
              width={64}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => money(v)}
              labelFormatter={(w) => `Week ${w}`}
            />
            <Legend />
            <ReferenceLine y={burn.cap} stroke="var(--c-cap)" strokeDasharray="6 4" label={{ value: 'Budget cap', fill: 'var(--c-cap)', position: 'insideTopLeft', fontSize: 12 }} />
            <ReferenceLine x={burn.todayWeek} stroke="var(--muted)" strokeDasharray="2 4" />
            <Line type="monotone" dataKey="planned" name="Planned pace" stroke="var(--muted)" strokeDasharray="4 4" dot={false} strokeWidth={2} />
            <Line type="monotone" dataKey="actual" name="Actual" stroke="var(--c-actual)" dot={false} strokeWidth={3} />
            <Line type="monotone" dataKey="projected" name="Projected at run rate" stroke="var(--c-forecast)" strokeDasharray="6 4" dot={false} strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PaceCard() {
  // gauge spans 0.5x to 1.5x
  const min = 0.5;
  const max = 1.5;
  const pos = Math.min(Math.max((burn.pace - min) / (max - min), 0), 1) * 100;
  const allowPos = ((1 - min) / (max - min)) * 100;
  const over = burn.pace > 1;
  return (
    <div className="card">
      <div className="card-head">
        <h3>Spend pace</h3>
        <span className={`badge ${over ? 'bad' : 'good'}`}>{over ? 'Over pace' : 'On pace'}</span>
      </div>
      <p className="pace-value">
        {burn.pace.toFixed(2)}×<span className="muted"> current ÷ allowable run rate</span>
      </p>
      <div className="gauge" role="img" aria-label={`Pace ${burn.pace.toFixed(2)} times the allowable rate`}>
        <div className="gauge-track" />
        <div className="gauge-allow" style={{ left: `${allowPos}%` }} />
        <div className="gauge-marker" style={{ left: `${pos}%` }} />
      </div>
      <div className="gauge-scale" aria-hidden="true">
        <span>0.5×</span>
        <span>1.0× allowable</span>
        <span>1.5×</span>
      </div>
      <dl className="stats">
        <div>
          <dt>Time elapsed</dt>
          <dd>{burn.timeElapsedPct.toFixed(0)}%</dd>
        </div>
        <div>
          <dt>Budget spent</dt>
          <dd>{burn.spentPct.toFixed(0)}%</dd>
        </div>
        <div>
          <dt>Run rate</dt>
          <dd>{money(burn.weeklyRunRate)}/wk</dd>
        </div>
        <div>
          <dt>Allowable</dt>
          <dd>{money(burn.allowableRate)}/wk</dd>
        </div>
      </dl>
      <p className="muted small">
        Projected final {money(burn.projectedFinal)} vs cap {money(burn.cap)}.
      </p>
    </div>
  );
}

function ChangeOrders() {
  const groups = ['pending', 'approved', 'rejected'].map((status) => {
    const rows = changeOrders.filter((c) => c.status === status);
    return { status, rows, total: rows.reduce((s, r) => s + r.amount, 0) };
  });
  const grand = groups.reduce((s, g) => s + g.total, 0);
  return (
    <section id="changes" aria-labelledby="changes-h">
      <h2 id="changes-h">Change order pipeline</h2>
      <div className="co-cards">
        {groups.map((g) => (
          <div key={g.status} className={`card co co-${g.status}`}>
            <p className="kpi-label">{g.status}</p>
            <p className="kpi-value">{money(g.total)}</p>
            <p className="kpi-sub">{g.rows.length} items</p>
          </div>
        ))}
      </div>
      <div className="pipeline" role="img" aria-label={`Pipeline by value: ${groups.map((g) => `${g.status} ${money(g.total)}`).join(', ')}`}>
        {groups.map((g) => (
          <div key={g.status} className={`seg seg-${g.status}`} style={{ width: `${(g.total / grand) * 100}%` }} />
        ))}
      </div>
      <div className="card table-card">
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Potential change orders</caption>
            <thead>
              <tr>
                <th scope="col">PCO</th>
                <th scope="col">Description</th>
                <th scope="col">Subcontractor</th>
                <th scope="col" className="num">Amount</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">Days open</th>
              </tr>
            </thead>
            <tbody>
              {[...changeOrders]
                .sort((a, b) => ['pending', 'approved', 'rejected'].indexOf(a.status) - ['pending', 'approved', 'rejected'].indexOf(b.status) || b.days - a.days)
                .map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.id}</th>
                    <td>{c.title}</td>
                    <td>{c.sub}</td>
                    <td className="num">{money(c.amount)}</td>
                    <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                    <td className="num">{c.days}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Items() {
  const overdueSubs = submittals.filter((s) => s.overdue).length;
  const overdueRfis = rfis.filter((r) => r.dueIn < 0).length;
  return (
    <section id="items" aria-labelledby="items-h">
      <h2 id="items-h">Open RFIs and submittals</h2>
      <div className="two-col">
        <div className="card table-card">
          <div className="card-head pad">
            <h3>RFIs</h3>
            <span className={`badge ${overdueRfis ? 'bad' : 'good'}`}>{overdueRfis} overdue</span>
          </div>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Open RFIs</caption>
              <thead>
                <tr>
                  <th scope="col">RFI</th>
                  <th scope="col">Subject</th>
                  <th scope="col">Ball in court</th>
                  <th scope="col" className="num">Age</th>
                  <th scope="col">Due</th>
                </tr>
              </thead>
              <tbody>
                {rfis.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">{r.id}</th>
                    <td>{r.title}</td>
                    <td>{r.ball}</td>
                    <td className="num">{r.opened} d</td>
                    <td>
                      {r.dueIn < 0 ? (
                        <span className="badge bad">Overdue {-r.dueIn} d</span>
                      ) : (
                        <span className={`badge ${r.dueIn <= 2 ? 'pending' : 'neutral'}`}>In {r.dueIn} d</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card table-card">
          <div className="card-head pad">
            <h3>Submittals</h3>
            <span className={`badge ${overdueSubs ? 'bad' : 'good'}`}>{overdueSubs} overdue</span>
          </div>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Open submittals</caption>
              <thead>
                <tr>
                  <th scope="col">Spec</th>
                  <th scope="col">Item</th>
                  <th scope="col">Ball in court</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {submittals.map((s) => (
                  <tr key={s.id}>
                    <th scope="row">{s.id}</th>
                    <td>{s.title}</td>
                    <td>{s.ball}</td>
                    <td>
                      {s.overdue ? (
                        <span className="badge bad">{s.returned} d since returned</span>
                      ) : (
                        <span className="badge neutral">In review {s.inReview} d</span>
                      )}
                      <span className="muted small block">{s.note}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function SyncFeed() {
  return (
    <div className="card">
      <div className="card-head">
        <h3>Procore and email sync</h3>
        <span className="muted">Latest activity</span>
      </div>
      <ul className="feed">
        {syncFeed.map((f) => (
          <li key={f.id}>
            <span className={`src src-${f.source.toLowerCase()}`}>{f.source}</span>
            <div>
              <p>{f.text}</p>
              <p className="muted small">
                {f.time}
                {f.flag === 'not-in-procore' && <span className="badge pending inline">Not in Procore yet</span>}
                {f.flag === 'overdue' && <span className="badge bad inline">Overdue</span>}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AiDrafts() {
  const [tab, setTab] = useState('rfi');
  const [copied, setCopied] = useState(false);
  const draft = aiDrafts[tab];
  const text = `${draft.title}\n\n${draft.body.join('\n')}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="card">
      <div className="card-head">
        <h3>AI draft for review</h3>
        <span className="badge pending">Draft, needs PM review</span>
      </div>
      <div role="tablist" aria-label="Draft type" className="seg-tabs">
        {Object.entries(aiDrafts).map(([key, d]) => (
          <button
            key={key}
            role="tab"
            id={`tab-${key}`}
            aria-selected={tab === key}
            aria-controls="draft-panel"
            className={tab === key ? 'active' : ''}
            onClick={() => setTab(key)}
            type="button"
          >
            {d.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="draft-panel" aria-labelledby={`tab-${tab}`} className="draft">
        <h4>{draft.title}</h4>
        <p className="muted small">{draft.source}</p>
        <div className="draft-body">
          {draft.body.map((line, i) => (line ? <p key={i}>{line}</p> : <br key={i} />))}
        </div>
      </div>
      <div className="draft-actions">
        <button type="button" className="btn" onClick={copy}>
          {copied ? 'Copied' : 'Copy draft'}
        </button>
        <button type="button" className="btn ghost" disabled title="Demo only">
          Send to Procore (demo)
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  return (
    <>
      <a href="#summary" className="skip">Skip to content</a>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main>
        <DemoBanner />
        <Kpis />
        <section id="cost" aria-labelledby="cost-h">
          <h2 id="cost-h">Cost</h2>
          <BudgetChart />
          <div className="two-col burn-row">
            <BurnChart />
            <PaceCard />
          </div>
        </section>
        <ChangeOrders />
        <Items />
        <section id="activity" aria-labelledby="activity-h">
          <h2 id="activity-h">Activity and AI drafts</h2>
          <div className="two-col">
            <SyncFeed />
            <AiDrafts />
          </div>
        </section>
      </main>
      <footer className="foot">
        Demo with sample data. All names, firms and figures are fictional.
      </footer>
    </>
  );
}
