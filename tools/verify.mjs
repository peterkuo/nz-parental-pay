import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const require = createRequire(import.meta.url);

const CK = require(join(root, 'calc-kit.js'));
const calc = require(join(root, 'calc.js'));
const descriptor = JSON.parse(readFileSync(join(root, 'tools/calculator-kit/descriptor.json'), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(join(root, 'tools/oracles/index.json'), 'utf8'));
const engine = CK.createCalculatorEngine(descriptor);

test('descriptor & calc-descriptor.js are identical single source of truth', () => {
  const jsDesc = require(join(root, 'calc-descriptor.js'));
  assert.deepEqual(jsDesc, descriptor);
});

test('all 28 independent hand-calculated oracles match exact BigInt engine', () => {
  assert.ok(oracleDoc.cases.length >= 26);
  const defaults = Object.fromEntries(descriptor.inputs.filter(i => i.default !== undefined).map(i => [i.id, i.default]));
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = engine.evaluate({ ...defaults, ...c.input }, { evaluationDate: c.evaluationDate });
    assert.equal(res.actionsAllowed, true, `${c.id} failed: ${res.reason}`);
    assert.equal(res.snapshot.ruleSetId, c.ruleVersion, `${c.id} ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const got = res.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(got, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(got), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('calc.js enforces signed self-employed loss, preterm 28d exemption, separate preterm KIT breach & cross-field rejection', () => {
  // Signed self-employed business loss -> floored at NZ$239.50/wk
  const seLoss = calc.computeNzParental({
    ratePeriod: '2026/27',
    employmentType: 'self_employed',
    netIncome12mNzd: '-5000.00',
    netIncome6mNzd: '-2500.00',
    weeksWorkedIn52: 35,
    avgHoursTenths: 200
  });
  assert.equal(seLoss.ok, true);
  assert.equal(seLoss.weeklyGrossPplCents, 23950);
  assert.equal(seLoss.payableTotalPplCents, 622700);

  // Employee negative pay rejected
  const negEmp = calc.computeNzParental({ ordinaryWeeklyPayNzd: '-100.00' });
  assert.equal(negEmp.ok, false);

  // Preterm birth exempt from 28-day KIT ban (§71CE(4), §71DB(1)(b))
  const preOk = calc.computeNzParental({
    ratePeriod: '2026/27',
    ordinaryWeeklyPayCents: 90000,
    isPretermBirth: '1',
    pretermWeeks: 6,
    workedWithinFirst28Days: '1',
    kitMutuallyAgreed: '1',
    pretermKitHours: 18,
    standardKitHours: 64
  });
  assert.equal(preOk.ok, true);
  assert.equal(preOk.ban28DayBreached, false);
  assert.equal(preOk.payableTotalPplCents, 2595360);

  // Preterm KIT breach preserves standard 26w PPL (§71DB(4)(a)–(c))
  const preBreach = calc.computeNzParental({
    ratePeriod: '2026/27',
    ordinaryWeeklyPayCents: 90000,
    isPretermBirth: '1',
    pretermWeeks: 6,
    pretermKitHours: 19,
    pretermKitBreachWeek: 4,
    standardKitHours: 40
  });
  assert.equal(preBreach.ok, true);
  assert.equal(preBreach.pretermKitBreached, true);
  assert.equal(preBreach.standardKitBreached, false);
  assert.equal(preBreach.payableStandardCents, 2108730);
  assert.equal(preBreach.payablePretermCents, 243315);
  assert.equal(preBreach.payableTotalPplCents, 2352045);

  // Cross-field contradictions rejected cleanly in BOTH calc.js AND native descriptor engine (no silent clamp!)
  const defaults = Object.fromEntries(descriptor.inputs.filter(i => i.default !== undefined).map(i => [i.id, i.default]));
  const badCombos = [
    [{ isPretermBirth: '0', pretermWeeks: 3 }, { isPretermBirth: '0', pretermWeeks: '3' }],
    [{ isPretermBirth: '1', pretermWeeks: 0, pretermKitHours: 2 }, { isPretermBirth: '1', pretermWeeks: '0', pretermKitHours: '2' }],
    [{ isPretermBirth: '1', pretermWeeks: 4, pretermKitBreachWeek: 5 }, { isPretermBirth: '1', pretermWeeks: '4', pretermKitBreachWeek: '5' }],
    [{ standardWeeks: 10, standardKitBreachWeek: 11 }, { standardWeeks: '10', standardKitBreachWeek: '11' }],
    [{ standardWeeks: 10, employerTopUpWeeks: 11 }, { standardWeeks: '10', employerTopUpWeeks: '11' }]
  ];
  for (const [calcIn, descIn] of badCombos) {
    assert.equal(calc.computeNzParental(calcIn).ok, false);
    assert.equal(engine.evaluate({ ...defaults, ...descIn }, { evaluationDate: '2026-07-15' }).actionsAllowed, false);
  }

  // P1-01: All 6 boundary evaluationDate values resolve cleanly via parseStrictIsoDate().value.iso
  for (const [iso, expectedPeriod, expectedRule] of [
    ['2025-07-01', '2025/26', 'nz-ppl-2025-26'],
    ['2026-03-31', '2025/26', 'nz-ppl-2025-26'],
    ['2026-04-01', '2026-Q2', 'nz-ppl-2026-q2'],
    ['2026-06-30', '2026-Q2', 'nz-ppl-2026-q2'],
    ['2026-07-01', '2026/27', 'nz-ppl-2026-27'],
    ['2027-06-30', '2026/27', 'nz-ppl-2026-27']
  ]) {
    const r = calc.computeNzParental({ ordinaryWeeklyPayCents: 120000 }, { evaluationDate: iso });
    assert.equal(r.ok, true, iso);
    assert.equal(r.state.ratePeriod, expectedPeriod, iso);
    assert.equal(r.ruleSetId, expectedRule, iso);
  }

  // P1-04: Work test failure yields 0 payable weeks
  const wtFail = calc.computeNzParental({ weeksWorkedIn52: 20, isPretermBirth: '1', pretermWeeks: 4 });
  assert.equal(wtFail.ok, true);
  assert.equal(wtFail.eligiblePPL, false);
  assert.equal(wtFail.payableStandardWeeks, 0);
  assert.equal(wtFail.payablePretermWeeks, 0);

  // P2-02: Omitted netIncome6mNzd defaults to 0 when netIncome12mNzd is supplied (never leaks $22,500)
  const se12Only = calc.computeNzParental({ ratePeriod: '2026-Q2', employmentType: 'self_employed', netIncome12mNzd: '0.00' });
  assert.equal(se12Only.ok, true);
  assert.equal(se12Only.weeklyGrossPplCents, 23500);
  assert.equal(se12Only.payableTotalPplCents, 611000);

  // Hash roundtrip & strict rejection
  const hash = calc.encodeScenarioHash(calc.SCENARIO_PRESETS.selfEmpLossFloor);
  const parsed = calc.parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.netIncome12mCents, -500000);
  assert.equal(calc.parseScenarioHashStatus('#ip=0&pw=5').status, 'invalid');
  assert.equal(calc.parseScenarioHashStatus('#unknown=1').status, 'invalid');
});

test('real app.js DOM lifecycle: 0-write opt-in, cross-tab fence, corrupt storage recovery, editingDomId & clean share URL', async () => {
  const elements = new Map();
  const makeEl = id => {
    const listeners = {};
    const attrs = {};
    const classes = new Set();
    return {
      id,
      value: '',
      textContent: '',
      hidden: false,
      disabled: false,
      open: false,
      dataset: {},
      style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: k => attrs[k] ?? null,
      addEventListener: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
      dispatch: (ev, evt = {}) => { for (const fn of (listeners[ev] || [])) fn({ target: elements.get(id), ...evt }); },
      querySelector: () => null,
      showModal() { this.open = true; },
      close() { this.open = false; }
    };
  };

  const ids = [
    'heroTotalOut', 'heroSubOut', 'barStdVal', 'barPretermVal', 'barTopUpVal', 'barKsVal',
    'barStdFill', 'barPretermFill', 'barTopUpFill', 'barKsFill',
    'weeklyOut', 'weeklySub', 'fortnightOut', 'fortnightSub', 'ksOut', 'ksSub', 'kitOut', 'kitSub',
    'workTestOut', 'scheduleOut', 'kitDetailOut', 'periodDeltaOut', 'traceRuleVal',
    'statusPill', 'validationMsg', 'policyNotice', 'storageBanner', 'errorBanner', 'lawReview',
    'ratePeriodIn', 'employmentTypeIn', 'kiwiSaverOptInIn', 'isPretermBirthIn',
    'workedWithinFirst28DaysIn', 'kitMutuallyAgreedIn', 'language',
    'ordPayField', 'avgPayField', 'se12mField', 'se6mField',
    'ordinaryWeeklyPayIn', 'averageWeeklyIncomeIn', 'netIncome12mIn', 'netIncome6mIn',
    'weeksWorkedIn', 'avgHoursIn', 'standardWeeksIn', 'pretermWeeksIn',
    'pretermKitHoursIn', 'pretermKitBreachWeekIn', 'standardKitHoursIn', 'standardKitBreachWeekIn',
    'employerTopUpWeeksIn', 'employerTopUpTargetPctIn',
    'presetEmpCapBtn', 'presetPartTimeBtn', 'presetSeLossBtn', 'presetPretermBtn',
    'undoStepBtn', 'redoStepBtn', 'saveLocalBtn', 'clearSavedBtn', 'recoverStorageBtn',
    'shareBtn', 'share', 'shareIncludeScenarioBtn', 'copySummaryBtn', 'exportCsvBtn', 'printBtn',
    'resetBtn', 'errorReset', 'undoBtn', 'toast', 'toastText', 'help', 'helpDialog', 'closeHelpBtn',
    'pretermDetails', 'kitDetails', 'version', 'activeVersion'
  ];
  for (const id of ids) elements.set(id, makeEl(id));

  const store = new Map();
  let setItemCalls = 0;
  const localStorageMock = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { setItemCalls++; store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
    clear: () => { store.clear(); }
  };

  let sharedPayloads = [];
  const winListeners = {};
  const ctx = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    RELEASE: 'v001',
    localStorage: localStorageMock,
    location: { href: 'https://example.test/nz-parental-pay/?utm=1#rp=2026%2F27', protocol: 'https:', pathname: '/nz-parental-pay/', search: '?utm=1', hash: '' },
    history: { state: null, replaceState() {} },
    navigator: {
      share: async p => { sharedPayloads.push(p); }
    },
    document: {
      title: 'NZ Paid Parental Leave',
      documentElement: { lang: 'en', dir: 'ltr' },
      getElementById: id => elements.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => []
    },
    window: {
      addEventListener: (ev, fn) => { (winListeners[ev] ||= []).push(fn); },
      print() {}
    }
  };
  ctx.globalThis = ctx;
  const vmCtx = vm.createContext(ctx);
  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    vm.runInContext(readFileSync(join(root, file), 'utf8'), vmCtx);
  }

  // 1. Strict opt-in: 0 localStorage writes on boot & language switch
  assert.equal(setItemCalls, 0, '0 writes on boot');
  elements.get('language').value = 'zh-TW';
  elements.get('language').dispatch('change');
  assert.equal(setItemCalls, 0, '0 writes on language switch before opt-in');
  elements.get('language').value = 'en';
  elements.get('language').dispatch('change');

  // 2. Active editingDomId guard: mid-typing value is NOT overwritten by render()
  const ordInp = elements.get('ordinaryWeeklyPayIn');
  ordInp.dispatch('focus');
  ordInp.value = '500';
  ordInp.dispatch('input');
  assert.equal(ordInp.value, '500', 'mid-typing value not reformatted to 500.00');
  ordInp.dispatch('blur');
  assert.equal(ordInp.value, '500.00', 'formatted cleanly on blur');

  // 3. Clean share URL strips BOTH search & hash
  await elements.get('shareBtn').onclick();
  assert.equal(sharedPayloads[0].url, 'https://example.test/nz-parental-pay/');

  // 4. Opt-in + cross-tab OPTIN_GEN_KEY fence + P1-02 generation-fenced opt-out (2-tab ON -> OFF -> ON -> stale-tab opt-out)
  elements.get('saveLocalBtn').dispatch('click');
  assert.ok(setItemCalls > 0);
  assert.equal(store.get('nz-parental-pay.storageOptIn'), '1');
  const prevWrites = setItemCalls;
  // Simulate Tab B rotating to a newer generation with its own saved state
  store.set('nz-parental-pay.storageOptInGen', 'tab-b-gen-2');
  store.set('nz-parental-pay.state.v2', '{"tabB":true}');
  // Stale Tab A clicks opt-out -> must NOT wipe Tab B's newer keys, must show conflict banner & dismiss cleanly
  elements.get('saveLocalBtn').dispatch('click');
  assert.equal(store.get('nz-parental-pay.storageOptIn'), '1', 'Tab B opt-in survives stale Tab A opt-out');
  assert.equal(store.get('nz-parental-pay.storageOptInGen'), 'tab-b-gen-2', 'Tab B gen survives stale Tab A opt-out');
  assert.equal(store.get('nz-parental-pay.state.v2'), '{"tabB":true}', 'Tab B state survives stale Tab A opt-out');
  assert.equal(elements.get('storageBanner').hidden, false, 'conflict banner shown');
  elements.get('recoverStorageBtn').dispatch('click');
  assert.equal(elements.get('storageBanner').hidden, true, 'conflict banner dismissed');
  assert.equal(store.get('nz-parental-pay.state.v2'), '{"tabB":true}', 'dismissing conflict banner NEVER deletes Tab B data');
  // Re-enable in Tab A, then rotate gen again and verify stale write is blocked
  elements.get('saveLocalBtn').dispatch('click');
  const writesAfterReOn = setItemCalls;
  store.set('nz-parental-pay.storageOptInGen', 'tab-b-gen-3');
  elements.get('presetPartTimeBtn').dispatch('click');
  assert.equal(setItemCalls, writesAfterReOn, 'cross-tab gen mismatch blocks stale tab write');

  // 5. Corrupt storage detection & recovery on boot
  store.clear();
  store.set('nz-parental-pay.storageOptIn', '1');
  store.set('nz-parental-pay.storageOptInGen', 'g1');
  store.set('nz-parental-pay.state.v2', '{"bad":true}');
  store.set('nz-parental-pay.state.v2.lock', 'keep-me');
  vm.runInContext(readFileSync(join(root, 'app.js'), 'utf8'), vmCtx);
  assert.equal(elements.get('storageBanner').hidden, false);
  assert.equal(elements.get('heroTotalOut').textContent, '—');
  assert.equal(elements.get('traceRuleVal').textContent, '—');
  elements.get('recoverStorageBtn').dispatch('click');
  assert.equal(elements.get('storageBanner').hidden, true);
  assert.equal(store.get('nz-parental-pay.state.v2.lock'), 'keep-me', 'NEVER delete .state.v2.lock');
  assert.equal(elements.get('heroTotalOut').textContent, 'NZ$21,087.30');
});

test('required files exist', () => {
  for (const f of ['index.html', 'style.css', 'calc.js', 'app.js', 'calc-kit.js', 'calc-descriptor.js', 'locales.js', 'manifest.webmanifest', 'docs/LAW-SPEC.md']) {
    assert.ok(existsSync(join(root, f)), `missing ${f}`);
  }
});
