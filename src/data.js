// ALL DATA IN THIS FILE IS FICTIONAL. Project, firms, people and numbers are invented for demo purposes.

export const project = {
  name: 'Harbor Street Community Hall',
  number: 'DEMO-001',
  owner: 'Harbor Unified School District (fictional)',
  architect: 'Studio North Architects (fictional)',
  asOf: 'Fri, Nov 27',
  syncs: [
    { label: 'Procore', time: '7:42 AM', ok: true },
    { label: 'Inbox', time: '7:40 AM', ok: true },
  ],
};

// ---- Schedule & GC burn (weekly, cumulative $) ----
const TOTAL_WEEKS = 60;
const TODAY_WEEK = 24;
const GC_CAP = 760000;
const ACTUAL_AT_TODAY = 349600;
const WEEKLY_RUN_RATE = 13500;

const planned = (w) => {
  const t = w / TOTAL_WEEKS;
  return GC_CAP * (3 * t * t - 2 * t * t * t);
};
const k = ACTUAL_AT_TODAY / planned(TODAY_WEEK);

export const burnSeries = Array.from({ length: TOTAL_WEEKS + 1 }, (_, w) => {
  const row = { week: w, planned: Math.round(planned(w)) };
  if (w <= TODAY_WEEK) {
    // small deterministic wobble so the actual line looks like real weekly spend
    const wobble = 1 + 0.03 * Math.sin(w * 1.7);
    row.actual = w === TODAY_WEEK ? ACTUAL_AT_TODAY : Math.round(planned(w) * k * wobble);
  }
  if (w >= TODAY_WEEK) {
    row.projected = Math.round(ACTUAL_AT_TODAY + (w - TODAY_WEEK) * WEEKLY_RUN_RATE);
  }
  return row;
});

export const burn = {
  totalWeeks: TOTAL_WEEKS,
  todayWeek: TODAY_WEEK,
  cap: GC_CAP,
  spent: ACTUAL_AT_TODAY,
  timeElapsedPct: (TODAY_WEEK / TOTAL_WEEKS) * 100,
  spentPct: (ACTUAL_AT_TODAY / GC_CAP) * 100,
  weeklyRunRate: WEEKLY_RUN_RATE,
  projectedFinal: ACTUAL_AT_TODAY + (TOTAL_WEEKS - TODAY_WEEK) * WEEKLY_RUN_RATE,
  allowableRate: Math.round((GC_CAP - ACTUAL_AT_TODAY) / (TOTAL_WEEKS - TODAY_WEEK)),
};
burn.pace = burn.weeklyRunRate / burn.allowableRate;

// ---- Cost by division ----
export const costCodes = [
  { code: '01', name: 'General Conditions', budget: GC_CAP, committed: 505000, forecast: burn.projectedFinal },
  { code: '03', name: 'Concrete', budget: 1150000, committed: 1120000, forecast: 1185000 },
  { code: '05', name: 'Metals', budget: 780000, committed: 765000, forecast: 802000 },
  { code: '06', name: 'Wood & Millwork', budget: 920000, committed: 905000, forecast: 958000 },
  { code: '07', name: 'Roofing & Waterproofing', budget: 640000, committed: 612000, forecast: 655000 },
  { code: '08', name: 'Openings & Glazing', budget: 1050000, committed: 1010000, forecast: 1096000 },
  { code: '09', name: 'Finishes', budget: 560000, committed: 440000, forecast: 575000 },
  { code: '22', name: 'Plumbing', budget: 430000, committed: 418000, forecast: 430000 },
  { code: '23', name: 'HVAC', budget: 880000, committed: 860000, forecast: 905000 },
  { code: '26', name: 'Electrical', budget: 940000, committed: 915000, forecast: 962000 },
  { code: '32', name: 'Site & Landscape', budget: 690000, committed: 600000, forecast: 720000 },
];

const sum = (arr, key) => arr.reduce((s, r) => s + r[key], 0);
const CONTINGENCY_BUDGET = 440000;

export const kpis = (() => {
  const budget = sum(costCodes, 'budget');
  const committed = sum(costCodes, 'committed');
  const forecast = sum(costCodes, 'forecast');
  const overUnder = forecast - budget;
  const contingencyUsed = Math.max(overUnder, 0);
  return {
    budget,
    committed,
    forecast,
    overUnder,
    contingencyBudget: CONTINGENCY_BUDGET,
    contingencyRemaining: CONTINGENCY_BUDGET - contingencyUsed,
    committedPct: (committed / budget) * 100,
  };
})();

// ---- Change orders ----
export const changeOrders = [
  { id: 'PCO-014', title: 'Added blocking at entry soffit', sub: 'Redwood Framing & Millwork', amount: 18450, status: 'approved', days: 41 },
  { id: 'PCO-017', title: 'Deepened footing at gridline 2', sub: 'Summit Concrete Co.', amount: 33615, status: 'approved', days: 35 },
  { id: 'PCO-019', title: 'Revised storefront anchors per ASI-4', sub: 'Clearline Glazing', amount: 12320, status: 'approved', days: 28 },
  { id: 'PCO-021', title: 'Upsized conduit at east service entry', sub: 'Cobalt Electric', amount: 31200, status: 'pending', days: 24 },
  { id: 'PCO-022', title: 'Added roof access ladder and guardrail', sub: 'Northgate Roofing', amount: 27860, status: 'pending', days: 19 },
  { id: 'PCO-023', title: 'Irrigation reroute around utility conflict', sub: 'Evergreen Landscape Works', amount: 14980, status: 'pending', days: 14 },
  { id: 'PCO-024', title: 'Fire line relocation at gridline 4', sub: 'Keystone Fire Protection', amount: 22640, status: 'pending', days: 9 },
  { id: 'PCO-025', title: 'Mechanical curb adaptors, revised unit', sub: 'Meridian Mechanical', amount: 9875, status: 'pending', days: 6 },
  { id: 'PCO-018', title: 'Owner-requested alternate door hardware', sub: 'Redwood Framing & Millwork', amount: 16400, status: 'rejected', days: 30 },
  { id: 'PCO-020', title: 'Added cleanout at east wall', sub: 'Tidewater Plumbing', amount: 5230, status: 'rejected', days: 22 },
];

// ---- RFIs and submittals ----
// dueIn: days until due (negative = overdue)
export const rfis = [
  { id: 'RFI-031', title: 'Fire-stopping at stair 2 shaft wall', ball: 'Architect', opened: 12, dueIn: -2 },
  { id: 'RFI-033', title: 'Entry beam camber tolerance', ball: 'Structural Engineer', opened: 9, dueIn: 1 },
  { id: 'RFI-034', title: 'Door 104 closer spec conflict', ball: 'Architect', opened: 6, dueIn: 4 },
  { id: 'RFI-035', title: 'Storm drain invert at north corner', ball: 'Civil Engineer', opened: 3, dueIn: 7 },
];

export const submittals = [
  { id: '03 30 00-2', title: 'Cast-in-place concrete mix design', ball: 'Summit Concrete Co.', note: 'Revise and resubmit', returned: 58, overdue: true },
  { id: '08 44 13-1', title: 'Storefront shop drawings', ball: 'Clearline Glazing', note: 'Revise and resubmit', returned: 44, overdue: true },
  { id: '22 40 00-1', title: 'Lavatory and water closet fixtures', ball: 'Tidewater Plumbing', note: 'Resubmittal owed', returned: 37, overdue: true },
  { id: '32 93 00-2', title: 'Shrub and groundcover plant list', ball: 'Evergreen Landscape Works', note: 'Resubmittal owed', returned: 29, overdue: true },
  { id: '26 05 19-1', title: 'Wire and cable product data', ball: 'Cobalt Electric', note: 'In review at architect', returned: 0, overdue: false, inReview: 5 },
  { id: '07 54 23-1', title: 'TPO roofing system', ball: 'Northgate Roofing', note: 'In review at architect', returned: 0, overdue: false, inReview: 3 },
];

// ---- Sync feed (fictional) ----
export const syncFeed = [
  { id: 1, source: 'Procore', time: '7:42 AM', text: 'RFI-031 response due date passed (2 days)', flag: 'overdue' },
  { id: 2, source: 'Email', time: '7:15 AM', text: 'Cobalt Electric sent updated panel schedule for PCO-021', flag: 'not-in-procore' },
  { id: 3, source: 'Procore', time: 'Yesterday', text: 'PCO-024 priced and sent to owner for review', flag: null },
  { id: 4, source: 'Email', time: 'Yesterday', text: 'Studio North replied on door 104 closer (RFI-034)', flag: 'not-in-procore' },
  { id: 5, source: 'Procore', time: 'Wed', text: 'Submittal 26 05 19-1 sent to architect for review', flag: null },
  { id: 6, source: 'Email', time: 'Wed', text: 'Northgate Roofing confirmed ladder lead time of 6 weeks', flag: 'not-in-procore' },
];

// ---- AI drafts (fictional) ----
export const aiDrafts = {
  rfi: {
    label: 'RFI',
    source: 'Source: field photo + email from Summit Concrete Co., Nov 25',
    title: 'RFI-036: Footing line C, abandoned utility',
    body: [
      'To: Studio North Architects; cc: Structural Engineer of Record',
      '',
      'Question: During excavation at footing line C, crews uncovered an abandoned 6-inch clay pipe crossing the footing alignment at about 30 inches below grade. It does not appear on the civil or utility drawings.',
      '',
      'Please advise whether (a) the pipe may be capped and abandoned in place with the footing bearing over it, or (b) it must be removed and the trench backfilled with engineered fill.',
      '',
      'Impact: Footing pour for line C is on hold. Response requested within 3 business days to protect the concrete schedule.',
    ],
  },
  pco: {
    label: 'PCO',
    source: 'Source: sub proposal (PDF), commitment SC-05, RFI-036',
    title: 'PCO-026: Abandoned utility removal, footing line C',
    body: [
      'Scope: Cut, cap and remove abandoned clay pipe at footing line C and backfill per RFI-036 response.',
      '',
      'Subcontractor proposal: $38,910.00 (labor, vac truck, haul-off, fill).',
      'Markup per contract: 5% overhead and profit, 1% bond.',
      'Total PCO amount: $41,244.60',
      '',
      'Contingency treatment: Request owner approval; if declined, fund from owner contingency per the contract.',
      'Schedule impact: 2 working days, not on the critical path at this time.',
    ],
  },
};
