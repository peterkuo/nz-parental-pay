'use strict';

// Single-source-of-truth adapter delegating all New Zealand 2025/26, 2026-Q2 Transitional &
// 2026/27 Paid Parental Leave (PPL), Preterm Baby Payments, Keeping in Touch (KIT),
// optional IRD KiwiSaver matching & optional Employer Top-Up exact BigInt calculations
// to calculator-kit v1.1.0 + calc-descriptor.js.
const NzParentalCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const NZ_2026 = DESCRIPTOR.params.nz2026_27;
const NZ_2026_Q2 = DESCRIPTOR.params.nz2026_q2;
const NZ_2025 = DESCRIPTOR.params.nz2025_26;

const LAW_META = Object.freeze({
  region: 'NZ',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-NZ', {
      timeZone: LAW_META.timeZone || 'Pacific/Auckland',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_WEEKLY_EARNINGS_CENTS = Number(NZ_2026.maxWeeklyEarningsCents); // 50000000 (NZ$500,000.00/wk)
const MAX_ANNUAL_NET_CENTS = Number(NZ_2026.maxAnnualNetIncomeCents); // 500000000 (NZ$5,000,000.00)
const MAX_CAP_2026_CENTS = Number(NZ_2026.maxWeeklyCapCents); // 81105 (NZ$811.05/wk)
const MAX_CAP_2025_CENTS = Number(NZ_2025.maxWeeklyCapCents); // 78866 (NZ$788.66/wk)
const SE_MIN_2026_CENTS = Number(NZ_2026.selfEmployedMinCents); // 23950 (NZ$239.50/wk)
const SE_MIN_2025_CENTS = Number(NZ_2025.selfEmployedMinCents); // 23500 (NZ$235.00/wk)
const KS_BPS_2026 = Number(NZ_2026.kiwiSaverMatchBps); // 350 (3.5%)
const KS_BPS_2026_Q2 = Number(NZ_2026_Q2.kiwiSaverMatchBps); // 350 (3.5%)
const KS_BPS_2025 = Number(NZ_2025.kiwiSaverMatchBps); // 300 (3.0%)

const VALID_RATE_PERIODS = Object.freeze(['2026/27', '2026-Q2', '2025/26']);
const VALID_EMPLOYMENT_TYPES = Object.freeze(['employee', 'self_employed']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

const EVAL_DATE_BY_PERIOD = Object.freeze({
  '2026/27': '2026-07-15',
  '2026-Q2': '2026-05-15',
  '2025/26': '2025-10-15'
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'ratePeriod',
  'employmentType',
  'ordinaryWeeklyPayCents',
  'averageWeeklyIncomeCents',
  'netIncome12mCents',
  'netIncome6mCents',
  'weeksWorkedIn52',
  'avgHoursTenths',
  'standardWeeks',
  'isPretermBirth',
  'pretermWeeks',
  'workedWithinFirst28Days',
  'kitMutuallyAgreed',
  'pretermKitHours',
  'pretermKitBreachWeek',
  'standardKitHours',
  'standardKitBreachWeek',
  'kiwiSaverOptIn',
  'employerTopUpWeeks',
  'employerTopUpTargetPct'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'ordinaryWeeklyPayNzd',
  'averageWeeklyIncomeNzd',
  'netIncome12mNzd',
  'netIncome6mNzd',
  'weeksWorkedIn52',
  'avgHoursPerWeek',
  'standardWeeks',
  'pretermWeeks',
  'pretermKitHours',
  'pretermKitBreachWeek',
  'standardKitHours',
  'standardKitBreachWeek',
  'employerTopUpWeeks',
  'employerTopUpTargetPct'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'ordinaryWeeklyPayNzd',
  'averageWeeklyIncomeNzd',
  'netIncome12mNzd',
  'netIncome6mNzd',
  'avgHoursPerWeek',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'rp', 'et', 'ow', 'aw', 'n12', 'n6', 'ww', 'ah',
  'sw', 'ip', 'pw', 'w28', 'ka', 'pkh', 'pkb', 'skh', 'skb',
  'ks', 'tuw', 'tup'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  ratePeriod: '2026/27',
  employmentType: 'employee',
  ordinaryWeeklyPayCents: 120000,
  averageWeeklyIncomeCents: 115000,
  netIncome12mCents: 4500000,
  netIncome6mCents: 2250000,
  weeksWorkedIn52: 52,
  avgHoursTenths: 400,
  standardWeeks: 26,
  isPretermBirth: '0',
  pretermWeeks: 0,
  workedWithinFirst28Days: '0',
  kitMutuallyAgreed: '1',
  pretermKitHours: 0,
  pretermKitBreachWeek: 1,
  standardKitHours: 0,
  standardKitBreachWeek: 1,
  kiwiSaverOptIn: '1',
  employerTopUpWeeks: 0,
  employerTopUpTargetPct: 100
});

const SCENARIO_PRESETS = Object.freeze({
  empCapped2026: DEFAULT_STATE,
  empPartTime2026: Object.freeze({
    ...DEFAULT_STATE,
    ordinaryWeeklyPayCents: 18000,
    averageWeeklyIncomeCents: 21000,
    weeksWorkedIn52: 30,
    avgHoursTenths: 120
  }),
  selfEmpLossFloor: Object.freeze({
    ...DEFAULT_STATE,
    employmentType: 'self_employed',
    ordinaryWeeklyPayCents: 0,
    averageWeeklyIncomeCents: 0,
    netIncome12mCents: -500000,
    netIncome6mCents: -250000,
    weeksWorkedIn52: 35,
    avgHoursTenths: 200
  }),
  preterm6wKitOk: Object.freeze({
    ...DEFAULT_STATE,
    ordinaryWeeklyPayCents: 90000,
    averageWeeklyIncomeCents: 90000,
    weeksWorkedIn52: 52,
    avgHoursTenths: 380,
    isPretermBirth: '1',
    pretermWeeks: 6,
    workedWithinFirst28Days: '1',
    kitMutuallyAgreed: '1',
    pretermKitHours: 18,
    pretermKitBreachWeek: 1,
    standardKitHours: 64,
    standardKitBreachWeek: 1
  })
});

function fmtNzdCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'NZ$',
    symbolPosition: 'prefix',
    space: '',
    signed: false
  });
}

function fmtSignedNzdCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'NZ$',
    symbolPosition: 'prefix',
    space: '',
    signed: true
  });
}

function fmtNzd(major) {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtNzdCents(minor);
}

function fmtSignedNzd(major) {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtSignedNzdCents(minor);
}

function formatCentsForInput(cents) {
  return CK.formatMinorToDecimalString(BigInt(cents), 2, '.');
}

function formatTenthsForInput(tenths) {
  const n = BigInt(tenths);
  const whole = n / 10n;
  const frac = n % 10n;
  return `${whole}.${frac}`;
}

function parseNzdCentsStrict(raw, { min = 0, max = MAX_WEEKLY_EARNINGS_CENTS, signed = false } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(raw, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseHoursTenthsStrict(raw, { min = 0, max = 1680 } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 1,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = 0, max = 520 } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function assertEnum(val, validList, label) {
  if (typeof val !== 'string' || !validList.includes(val)) {
    throw new RangeError(`${label} must be one of [${validList.join(', ')}]`);
  }
  return val;
}

function normalizeStateRuntime(raw) {
  if (raw === undefined || raw === null) return { ...DEFAULT_STATE };
  CK.assertPlainObjectKeys(raw, RUNTIME_STATE_KEY_SET, 'nz-parental-pay state');
  const s = { ...DEFAULT_STATE, ...raw };
  return {
    ratePeriod: assertEnum(s.ratePeriod, VALID_RATE_PERIODS, 'ratePeriod'),
    employmentType: assertEnum(s.employmentType, VALID_EMPLOYMENT_TYPES, 'employmentType'),
    ordinaryWeeklyPayCents: assertSafeIntInRange(s.ordinaryWeeklyPayCents, 0, MAX_WEEKLY_EARNINGS_CENTS, 'ordinaryWeeklyPayCents'),
    averageWeeklyIncomeCents: assertSafeIntInRange(s.averageWeeklyIncomeCents, 0, MAX_WEEKLY_EARNINGS_CENTS, 'averageWeeklyIncomeCents'),
    netIncome12mCents: assertSafeIntInRange(s.netIncome12mCents, -MAX_ANNUAL_NET_CENTS, MAX_ANNUAL_NET_CENTS, 'netIncome12mCents'),
    netIncome6mCents: assertSafeIntInRange(s.netIncome6mCents, -MAX_ANNUAL_NET_CENTS, MAX_ANNUAL_NET_CENTS, 'netIncome6mCents'),
    weeksWorkedIn52: assertSafeIntInRange(s.weeksWorkedIn52, 0, 52, 'weeksWorkedIn52'),
    avgHoursTenths: assertSafeIntInRange(s.avgHoursTenths, 0, 1680, 'avgHoursTenths'),
    standardWeeks: assertSafeIntInRange(s.standardWeeks, 1, 26, 'standardWeeks'),
    isPretermBirth: assertEnum(s.isPretermBirth, VALID_BOOL_FLAGS, 'isPretermBirth'),
    pretermWeeks: assertSafeIntInRange(s.pretermWeeks, 0, 13, 'pretermWeeks'),
    workedWithinFirst28Days: assertEnum(s.workedWithinFirst28Days, VALID_BOOL_FLAGS, 'workedWithinFirst28Days'),
    kitMutuallyAgreed: assertEnum(s.kitMutuallyAgreed, VALID_BOOL_FLAGS, 'kitMutuallyAgreed'),
    pretermKitHours: assertSafeIntInRange(s.pretermKitHours, 0, 100, 'pretermKitHours'),
    pretermKitBreachWeek: assertSafeIntInRange(s.pretermKitBreachWeek, 1, 13, 'pretermKitBreachWeek'),
    standardKitHours: assertSafeIntInRange(s.standardKitHours, 0, 200, 'standardKitHours'),
    standardKitBreachWeek: assertSafeIntInRange(s.standardKitBreachWeek, 1, 26, 'standardKitBreachWeek'),
    kiwiSaverOptIn: assertEnum(s.kiwiSaverOptIn, VALID_BOOL_FLAGS, 'kiwiSaverOptIn'),
    employerTopUpWeeks: assertSafeIntInRange(s.employerTopUpWeeks, 0, 26, 'employerTopUpWeeks'),
    employerTopUpTargetPct: assertSafeIntInRange(s.employerTopUpTargetPct, 0, 100, 'employerTopUpTargetPct')
  };
}

function validateCrossFields(s) {
  if (s.isPretermBirth === '0' && s.pretermWeeks > 0) {
    return { ok: false, errorField: 'pretermWeeks', reason: 'preterm-weeks-without-preterm-birth' };
  }
  if (s.pretermWeeks === 0 && s.pretermKitHours > 0) {
    return { ok: false, errorField: 'pretermKitHours', reason: 'preterm-kit-without-preterm-weeks' };
  }
  if (s.pretermWeeks > 0 && s.pretermKitBreachWeek > s.pretermWeeks) {
    return { ok: false, errorField: 'pretermKitBreachWeek', reason: 'preterm-breach-week-exceeds-preterm-weeks' };
  }
  if (s.standardKitBreachWeek > s.standardWeeks) {
    return { ok: false, errorField: 'standardKitBreachWeek', reason: 'standard-breach-week-exceeds-standard-weeks' };
  }
  if (s.employerTopUpWeeks > s.standardWeeks) {
    return { ok: false, errorField: 'employerTopUpWeeks', reason: 'employer-topup-exceeds-standard-weeks' };
  }
  return { ok: true };
}

function toDescriptorInput(s) {
  return {
    employmentType: s.employmentType,
    ordinaryWeeklyPayNzd: formatCentsForInput(s.ordinaryWeeklyPayCents),
    averageWeeklyIncomeNzd: formatCentsForInput(s.averageWeeklyIncomeCents),
    netIncome12mNzd: formatCentsForInput(s.netIncome12mCents),
    netIncome6mNzd: formatCentsForInput(s.netIncome6mCents),
    weeksWorkedIn52: String(s.weeksWorkedIn52),
    avgHoursTenths: String(s.avgHoursTenths),
    standardWeeks: String(s.standardWeeks),
    isPretermBirth: s.isPretermBirth,
    pretermWeeks: String(s.pretermWeeks),
    workedWithinFirst28Days: s.workedWithinFirst28Days,
    kitMutuallyAgreed: s.kitMutuallyAgreed,
    pretermKitHours: String(s.pretermKitHours),
    pretermKitBreachWeek: String(s.pretermKitBreachWeek),
    standardKitHours: String(s.standardKitHours),
    standardKitBreachWeek: String(s.standardKitBreachWeek),
    kiwiSaverOptIn: s.kiwiSaverOptIn,
    employerTopUpWeeks: String(s.employerTopUpWeeks),
    employerTopUpTargetPct: String(s.employerTopUpTargetPct)
  };
}

function resolvePeriodFromDate(isoDate) {
  if (isoDate >= '2026-07-01' && isoDate < '2027-07-01') return '2026/27';
  if (isoDate >= '2026-04-01' && isoDate < '2026-07-01') return '2026-Q2';
  if (isoDate >= '2025-07-01' && isoDate < '2026-04-01') return '2025/26';
  return null;
}

function computeNzParental(input = {}, options = {}) {
  CK.assertPlainObjectKeys(input, COMPUTE_INPUT_KEY_SET, 'computeNzParental input');
  CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, 'computeNzParental options');

  const merged = { ...DEFAULT_STATE };
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (input[k] !== undefined) merged[k] = input[k];
  }
  const has12m = input.netIncome12mNzd !== undefined || input.netIncome12mCents !== undefined;
  const has6m = input.netIncome6mNzd !== undefined || input.netIncome6mCents !== undefined;
  if (has12m && !has6m) merged.netIncome6mCents = 0;
  if (has6m && !has12m) merged.netIncome12mCents = 0;
  const hasOrd = input.ordinaryWeeklyPayNzd !== undefined || input.ordinaryWeeklyPayCents !== undefined;
  const hasAvg = input.averageWeeklyIncomeNzd !== undefined || input.averageWeeklyIncomeCents !== undefined;
  if (hasOrd && !hasAvg) merged.averageWeeklyIncomeCents = 0;
  if (hasAvg && !hasOrd) merged.ordinaryWeeklyPayCents = 0;
  if (input.ordinaryWeeklyPayNzd !== undefined) {
    const p = parseNzdCentsStrict(String(input.ordinaryWeeklyPayNzd), { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    if (p === null) return { ok: false, errorField: 'ordinaryWeeklyPayNzd', reason: 'invalid-ordinary-weekly-pay' };
    merged.ordinaryWeeklyPayCents = p;
  }
  if (input.averageWeeklyIncomeNzd !== undefined) {
    const p = parseNzdCentsStrict(String(input.averageWeeklyIncomeNzd), { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    if (p === null) return { ok: false, errorField: 'averageWeeklyIncomeNzd', reason: 'invalid-average-weekly-income' };
    merged.averageWeeklyIncomeCents = p;
  }
  if (input.netIncome12mNzd !== undefined) {
    const p = parseNzdCentsStrict(String(input.netIncome12mNzd), { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    if (p === null) return { ok: false, errorField: 'netIncome12mNzd', reason: 'invalid-net-income-12m' };
    merged.netIncome12mCents = p;
  }
  if (input.netIncome6mNzd !== undefined) {
    const p = parseNzdCentsStrict(String(input.netIncome6mNzd), { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    if (p === null) return { ok: false, errorField: 'netIncome6mNzd', reason: 'invalid-net-income-6m' };
    merged.netIncome6mCents = p;
  }
  if (input.avgHoursPerWeek !== undefined) {
    const p = parseHoursTenthsStrict(String(input.avgHoursPerWeek), { min: 0, max: 1680 });
    if (p === null) return { ok: false, errorField: 'avgHoursPerWeek', reason: 'invalid-avg-hours' };
    merged.avgHoursTenths = p;
  }

  let s;
  try {
    s = normalizeStateRuntime(merged);
  } catch (err) {
    return { ok: false, errorField: 'state', reason: err.message };
  }

  const cross = validateCrossFields(s);
  if (!cross.ok) return cross;

  const explicitDate = options.evaluationDate ?? input.evaluationDate ?? null;
  let evalDate;
  if (explicitDate !== null) {
    const parsedDate = CK.parseStrictIsoDate(String(explicitDate));
    if (parsedDate.status !== 'ok') {
      return { ok: false, errorField: 'evaluationDate', reason: 'invalid-evaluation-date' };
    }
    evalDate = parsedDate.value.iso;
    const inferredPeriod = resolvePeriodFromDate(evalDate);
    if (!inferredPeriod) {
      return { ok: false, errorField: 'evaluationDate', reason: 'unsupported-evaluation-date' };
    }
    s = { ...s, ratePeriod: inferredPeriod };
  } else {
    evalDate = EVAL_DATE_BY_PERIOD[s.ratePeriod];
  }

  const descInput = toDescriptorInput(s);
  const res = kitEngine.evaluate(descInput, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return {
      ok: false,
      errorField: res.errorField || 'engine',
      reason: res.reason || 'engine-rejected'
    };
  }

  const out = res.snapshot.outputs;
  const toNum = v => {
    if (typeof v === 'bigint') return CK.toSafeIntegerOrThrow(v);
    if (typeof v === 'string' && /^-?\d+$/.test(v)) return Number(v);
    return v;
  };

  // Compute comparison period (2025/26 vs 2026/27) for indexation delta visibility
  const comparePeriod = s.ratePeriod === '2026/27' ? '2025/26' : '2026/27';
  const compareRes = kitEngine.evaluate(descInput, { evaluationDate: EVAL_DATE_BY_PERIOD[comparePeriod] });
  const compareTotalCents = compareRes.actionsAllowed && compareRes.snapshot
    ? toNum(compareRes.snapshot.outputs.payableTotalPplCents)
    : 0;
  const compareWeeklyCents = compareRes.actionsAllowed && compareRes.snapshot
    ? toNum(compareRes.snapshot.outputs.weeklyGrossPplCents)
    : 0;

  const payableTotalPplCents = toNum(out.payableTotalPplCents);
  const weeklyGrossPplCents = toNum(out.weeklyGrossPplCents);
  const deltaVsCompareTotalCents = s.ratePeriod === '2026/27'
    ? payableTotalPplCents - compareTotalCents
    : compareTotalCents - payableTotalPplCents;
  const deltaVsCompareWeeklyCents = s.ratePeriod === '2026/27'
    ? weeklyGrossPplCents - compareWeeklyCents
    : compareWeeklyCents - weeklyGrossPplCents;

  return {
    ok: true,
    state: s,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    eligiblePPL: Boolean(out.eligiblePPL),
    ban28DayBreached: Boolean(out.ban28DayBreached),
    pretermKitBreached: Boolean(out.pretermKitBreached),
    standardKitBreached: Boolean(out.standardKitBreached),
    maxWeeklyCapCents: toNum(out.maxWeeklyCapCents),
    selfEmployedMinCents: toNum(out.selfEmployedMinCents),
    kiwiSaverMatchBps: toNum(out.kiwiSaverMatchBps),
    maxPretermKitHours: toNum(out.maxPretermKitHours),
    pretermForfeitedWeeks: toNum(out.pretermForfeitedWeeks),
    standardForfeitedWeeks: toNum(out.standardForfeitedWeeks),
    payablePretermWeeks: toNum(out.payablePretermWeeks),
    payableStandardWeeks: toNum(out.payableStandardWeeks),
    weeklyGrossPplCents,
    fortnightlyGrossPplCents: toNum(out.fortnightlyGrossPplCents),
    undisqualifiedPretermCents: toNum(out.undisqualifiedPretermCents),
    undisqualifiedStandardCents: toNum(out.undisqualifiedStandardCents),
    undisqualifiedTotalCents: toNum(out.undisqualifiedTotalCents),
    payablePretermCents: toNum(out.payablePretermCents),
    payableStandardCents: toNum(out.payableStandardCents),
    payableTotalPplCents,
    forfeitedPretermCents: toNum(out.forfeitedPretermCents),
    forfeitedStandardCents: toNum(out.forfeitedStandardCents),
    forfeitedTotalCents: toNum(out.forfeitedTotalCents),
    irdKiwiSaverTotalCents: toNum(out.irdKiwiSaverTotalCents),
    employerTopUpTotalCents: toNum(out.employerTopUpTotalCents),
    combinedWithEmployerCents: toNum(out.combinedWithEmployerCents),
    comparePeriod,
    compareTotalCents,
    compareWeeklyCents,
    deltaVsCompareTotalCents,
    deltaVsCompareWeeklyCents,
    snapshot: res.snapshot
  };
}

function evaluateRuntimeWithDrafts(runtimeState, drafts = {}, options = {}) {
  CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, 'drafts');
  const badKeys = Object.keys(drafts);
  if (badKeys.length > 0) {
    return { ok: false, errorField: badKeys[0], reason: 'invalid-draft-input' };
  }
  return computeNzParental(runtimeState, options);
}

function encodeScenarioHash(rawState) {
  const s = normalizeStateRuntime(rawState);
  const p = new URLSearchParams();
  p.set('rp', s.ratePeriod);
  p.set('et', s.employmentType);
  p.set('ow', formatCentsForInput(s.ordinaryWeeklyPayCents));
  p.set('aw', formatCentsForInput(s.averageWeeklyIncomeCents));
  p.set('n12', formatCentsForInput(s.netIncome12mCents));
  p.set('n6', formatCentsForInput(s.netIncome6mCents));
  p.set('ww', String(s.weeksWorkedIn52));
  p.set('ah', formatTenthsForInput(s.avgHoursTenths));
  p.set('sw', String(s.standardWeeks));
  p.set('ip', s.isPretermBirth);
  p.set('pw', String(s.pretermWeeks));
  p.set('w28', s.workedWithinFirst28Days);
  p.set('ka', s.kitMutuallyAgreed);
  p.set('pkh', String(s.pretermKitHours));
  p.set('pkb', String(s.pretermKitBreachWeek));
  p.set('skh', String(s.standardKitHours));
  p.set('skb', String(s.standardKitBreachWeek));
  p.set('ks', s.kiwiSaverOptIn);
  p.set('tuw', String(s.employerTopUpWeeks));
  p.set('tup', String(s.employerTopUpTargetPct));
  return '#' + p.toString();
}

function parseScenarioHashStatus(hashStr) {
  const parsed = CK.parseStrictScenarioHash(hashStr, HASH_KEY_SET);
  if (parsed.status === 'empty') return { status: 'empty', state: null, reason: null };
  if (parsed.status !== 'valid') return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };
  const p = parsed.params;
  const has = k => Object.prototype.hasOwnProperty.call(p, k);
  const next = { ...DEFAULT_STATE };

  if (has('rp')) {
    if (!VALID_RATE_PERIODS.includes(p.rp)) return { status: 'invalid', state: null, reason: 'invalid-rp' };
    next.ratePeriod = p.rp;
  }
  if (has('et')) {
    if (!VALID_EMPLOYMENT_TYPES.includes(p.et)) return { status: 'invalid', state: null, reason: 'invalid-et' };
    next.employmentType = p.et;
  }
  if (has('ow')) {
    const v = parseNzdCentsStrict(p.ow, { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-ow' };
    next.ordinaryWeeklyPayCents = v;
  }
  if (has('aw')) {
    const v = parseNzdCentsStrict(p.aw, { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-aw' };
    next.averageWeeklyIncomeCents = v;
  }
  if (has('n12')) {
    const v = parseNzdCentsStrict(p.n12, { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-n12' };
    next.netIncome12mCents = v;
  }
  if (has('n6')) {
    const v = parseNzdCentsStrict(p.n6, { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-n6' };
    next.netIncome6mCents = v;
  }
  if (has('ww')) {
    const v = parseIntStrict(p.ww, { min: 0, max: 52 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-ww' };
    next.weeksWorkedIn52 = v;
  }
  if (has('ah')) {
    const v = parseHoursTenthsStrict(p.ah, { min: 0, max: 1680 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-ah' };
    next.avgHoursTenths = v;
  }
  if (has('sw')) {
    const v = parseIntStrict(p.sw, { min: 1, max: 26 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-sw' };
    next.standardWeeks = v;
  }
  for (const [hk, sk] of [['ip', 'isPretermBirth'], ['w28', 'workedWithinFirst28Days'], ['ka', 'kitMutuallyAgreed'], ['ks', 'kiwiSaverOptIn']]) {
    if (has(hk)) {
      if (!VALID_BOOL_FLAGS.includes(p[hk])) return { status: 'invalid', state: null, reason: `invalid-${hk}` };
      next[sk] = p[hk];
    }
  }
  for (const [hk, sk, min, max] of [
    ['pw', 'pretermWeeks', 0, 13],
    ['pkh', 'pretermKitHours', 0, 100],
    ['pkb', 'pretermKitBreachWeek', 1, 13],
    ['skh', 'standardKitHours', 0, 200],
    ['skb', 'standardKitBreachWeek', 1, 26],
    ['tuw', 'employerTopUpWeeks', 0, 26],
    ['tup', 'employerTopUpTargetPct', 0, 100]
  ]) {
    if (has(hk)) {
      const v = parseIntStrict(p[hk], { min, max });
      if (v === null) return { status: 'invalid', state: null, reason: `invalid-${hk}` };
      next[sk] = v;
    }
  }

  const cross = validateCrossFields(next);
  if (!cross.ok) return { status: 'invalid', state: null, reason: cross.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const st = parseScenarioHashStatus(hashStr);
  return st.status === 'valid' ? st.state : null;
}

const api = Object.freeze({
  LAW_META,
  isLawReviewDue,
  MAX_WEEKLY_EARNINGS_CENTS,
  MAX_ANNUAL_NET_CENTS,
  MAX_CAP_2026_CENTS,
  MAX_CAP_2025_CENTS,
  SE_MIN_2026_CENTS,
  SE_MIN_2025_CENTS,
  KS_BPS_2026,
  KS_BPS_2026_Q2,
  KS_BPS_2025,
  VALID_RATE_PERIODS,
  VALID_EMPLOYMENT_TYPES,
  VALID_BOOL_FLAGS,
  EVAL_DATE_BY_PERIOD,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtNzd,
  fmtSignedNzd,
  fmtNzdCents,
  fmtSignedNzdCents,
  formatCentsForInput,
  formatTenthsForInput,
  parseNzdCentsStrict,
  parseHoursTenthsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  validateCrossFields,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeNzParental,
  evaluateRuntimeWithDrafts
});

if (isNodeCjs) module.exports = api;
return api;
})();
