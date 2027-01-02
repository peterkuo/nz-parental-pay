'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof NzParentalCalc !== 'undefined' ? NzParentalCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('NzParentalCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeNzParental,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'nz-parental-pay.storageOptIn';
  const OPTIN_GEN_KEY = 'nz-parental-pay.storageOptInGen';
  const STORAGE_V2_KEY = 'nz-parental-pay.state.v2';
  const STORAGE_V1_KEY = 'nz-parental-pay.state.v1';
  const STORAGE_MIRROR_KEY = 'nz-parental-pay.state.v2.mirror';
  const LANG_KEY = 'nz-parental-pay.language';

  // R266 guardrail: EVERY derived output node (including #traceRuleVal) retracts to '—' on invalid state/draft/hash/corrupt storage.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barStdVal', 'barPretermVal', 'barTopUpVal', 'barKsVal',
    'weeklyOut', 'weeklySub',
    'fortnightOut', 'fortnightSub',
    'ksOut', 'ksSub',
    'kitOut', 'kitSub',
    'workTestOut', 'scheduleOut', 'kitDetailOut', 'periodDeltaOut',
    'traceRuleVal'
  ]);

  // Strict v1.1.0 schema using `options: [...]` for all enum fields
  const stateSchema = CK.createStrictStateSchema({
    ratePeriod: { type: 'enum', options: [...VALID_RATE_PERIODS], default: DEFAULT_STATE.ratePeriod },
    employmentType: { type: 'enum', options: [...VALID_EMPLOYMENT_TYPES], default: DEFAULT_STATE.employmentType },
    ordinaryWeeklyPayCents: { type: 'int', min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, default: DEFAULT_STATE.ordinaryWeeklyPayCents, v2String: true },
    averageWeeklyIncomeCents: { type: 'int', min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, default: DEFAULT_STATE.averageWeeklyIncomeCents, v2String: true },
    netIncome12mCents: { type: 'int', min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, default: DEFAULT_STATE.netIncome12mCents, v2String: true },
    netIncome6mCents: { type: 'int', min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, default: DEFAULT_STATE.netIncome6mCents, v2String: true },
    weeksWorkedIn52: { type: 'int', min: 0, max: 52, default: DEFAULT_STATE.weeksWorkedIn52 },
    avgHoursTenths: { type: 'int', min: 0, max: 1680, default: DEFAULT_STATE.avgHoursTenths },
    standardWeeks: { type: 'int', min: 1, max: 26, default: DEFAULT_STATE.standardWeeks },
    isPretermBirth: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.isPretermBirth },
    pretermWeeks: { type: 'int', min: 0, max: 13, default: DEFAULT_STATE.pretermWeeks },
    workedWithinFirst28Days: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.workedWithinFirst28Days },
    kitMutuallyAgreed: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.kitMutuallyAgreed },
    pretermKitHours: { type: 'int', min: 0, max: 100, default: DEFAULT_STATE.pretermKitHours },
    pretermKitBreachWeek: { type: 'int', min: 1, max: 13, default: DEFAULT_STATE.pretermKitBreachWeek },
    standardKitHours: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.standardKitHours },
    standardKitBreachWeek: { type: 'int', min: 1, max: 26, default: DEFAULT_STATE.standardKitBreachWeek },
    kiwiSaverOptIn: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.kiwiSaverOptIn },
    employerTopUpWeeks: { type: 'int', min: 0, max: 26, default: DEFAULT_STATE.employerTopUpWeeks },
    employerTopUpTargetPct: { type: 'int', min: 0, max: 100, default: DEFAULT_STATE.employerTopUpTargetPct }
  });

  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let storageBannerMode = null; // 'corrupt' | 'conflict' | null
  let shareIncludeScenario = false;
  let currentLang = 'en';
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const all = typeof messages !== 'undefined' ? messages : {};
    const dict = all[currentLang] || all.en || {};
    return dict[key] ?? (all.en && all.en[key]) ?? key;
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.getAttribute('data-text');
      if (key) node.textContent = t(key);
    }
  }

  function newGenToken() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function showStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    const msgSpan = banner.querySelector('span');
    if (mode === 'conflict') {
      if (msgSpan) msgSpan.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    } else if (mode === 'corrupt') {
      if (msgSpan) msgSpan.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  // Per-generation storage controller + cross-tab OPTIN_GEN_KEY fence
  function createStorageCtrl(ctrlGen) {
    return {
      canWrite() {
        if (!storageOptIn || !optInGen || optInGen !== ctrlGen) return false;
        try {
          const liveOpt = localStorage.getItem(OPTIN_KEY);
          const liveGen = localStorage.getItem(OPTIN_GEN_KEY);
          if (liveOpt !== '1' || liveGen !== ctrlGen) {
            storageOptIn = false;
            optInGen = null;
            storageCtrl = null;
            if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
            resetHistory(state);
            return false;
          }
          return true;
        } catch {
          return false;
        }
      },
      writeState(st) {
        if (!this.canWrite()) return;
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(st)));
        } catch { /* ignore quota errors */ }
      },
      writeLang(lang) {
        if (!this.canWrite()) return;
        try {
          localStorage.setItem(LANG_KEY, lang);
        } catch { /* ignore */ }
      }
    };
  }

  let storageCtrl = null;

  function saveStateIfOptIn() {
    if (!storageOptIn || !storageCtrl || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return;
    storageCtrl.writeState(state);
  }

  // NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    try {
      for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  function loadInitialStorageAndHash() {
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        optInGen = localStorage.getItem(OPTIN_GEN_KEY) || newGenToken();
        storageCtrl = createStorageCtrl(optInGen);
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang && typeof matchLanguage === 'function') {
          const matched = matchLanguage(savedLang);
          if (matched) currentLang = matched;
        }
        const raw = localStorage.getItem(STORAGE_V2_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (stateSchema.isValidV2(parsed)) {
            state = { ...stateSchema.v2ToRuntime(parsed) };
          } else {
            storageCorruptError = true;
            showStorageBanner('corrupt');
          }
        }
      }
    } catch {
      storageCorruptError = true;
      showStorageBanner('corrupt');
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  const historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function resetHistory(cleanState) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['empCapped2026', 'presetEmpCapBtn'],
    ['empPartTime2026', 'presetPartTimeBtn'],
    ['selfEmpLossFloor', 'presetSeLossBtn'],
    ['preterm6wKitOk', 'presetPretermBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('ratePeriodIn', state.ratePeriod);
    setSel('employmentTypeIn', state.employmentType);
    setSel('kiwiSaverOptInIn', state.kiwiSaverOptIn);
    setSel('isPretermBirthIn', state.isPretermBirth);
    setSel('workedWithinFirst28DaysIn', state.workedWithinFirst28Days);
    setSel('kitMutuallyAgreedIn', state.kitMutuallyAgreed);
    if (el('language')) el('language').value = currentLang;

    const isEmp = state.employmentType === 'employee';
    if (el('ordPayField')) el('ordPayField').hidden = !isEmp;
    if (el('avgPayField')) el('avgPayField').hidden = !isEmp;
    if (el('se12mField')) el('se12mField').hidden = isEmp;
    if (el('se6mField')) el('se6mField').hidden = isEmp;

    const syncMoney = (domId, draftKey, valCents) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(valCents);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncTenths = (domId, draftKey, valTenths) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatTenthsForInput(valTenths);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncMoney('ordinaryWeeklyPayIn', 'ordinaryWeeklyPayNzd', state.ordinaryWeeklyPayCents);
    syncMoney('averageWeeklyIncomeIn', 'averageWeeklyIncomeNzd', state.averageWeeklyIncomeCents);
    syncMoney('netIncome12mIn', 'netIncome12mNzd', state.netIncome12mCents);
    syncMoney('netIncome6mIn', 'netIncome6mNzd', state.netIncome6mCents);
    syncInt('weeksWorkedIn', 'weeksWorkedIn52', state.weeksWorkedIn52);
    syncTenths('avgHoursIn', 'avgHoursPerWeek', state.avgHoursTenths);
    syncInt('standardWeeksIn', 'standardWeeks', state.standardWeeks);
    syncInt('pretermWeeksIn', 'pretermWeeks', state.pretermWeeks);
    syncInt('pretermKitHoursIn', 'pretermKitHours', state.pretermKitHours);
    syncInt('pretermKitBreachWeekIn', 'pretermKitBreachWeek', state.pretermKitBreachWeek);
    syncInt('standardKitHoursIn', 'standardKitHours', state.standardKitHours);
    syncInt('standardKitBreachWeekIn', 'standardKitBreachWeek', state.standardKitBreachWeek);
    syncInt('employerTopUpWeeksIn', 'employerTopUpWeeks', state.employerTopUpWeeks);
    syncInt('employerTopUpTargetPctIn', 'employerTopUpTargetPct', state.employerTopUpTargetPct);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    CK.retractDerivedOutputs(DERIVED_OUTPUT_IDS);
    for (const barId of ['barStdFill', 'barPretermFill', 'barTopUpFill', 'barKsFill']) {
      if (el(barId)) el(barId).style.width = '0%';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    const vm = el('validationMsg');
    if (vm) {
      vm.textContent = message;
      vm.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      if (el(id)) el(id).disabled = true;
    }
    syncUndoButtons();
    return { ok: false, actionsAllowed: false, snapshot: null };
  }

  function reasonToMessage(reason) {
    switch (reason) {
      case 'preterm-weeks-without-preterm-birth': return t('errPretermNoBirth');
      case 'preterm-kit-without-preterm-weeks': return t('errPretermKitNoWeeks');
      case 'preterm-breach-week-exceeds-preterm-weeks': return t('errPretermBreachExceeds');
      case 'standard-breach-week-exceeds-standard-weeks': return t('errStdBreachExceeds');
      case 'employer-topup-exceeds-standard-weeks': return t('errTopUpExceeds');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    if (storageCorruptError) return setRetracted(t('errCorruptStorage'));
    if (activeHashError) return setRetracted(t('errInvalidHash'));
    if (Object.keys(drafts).length > 0) return setRetracted(t('errInvalidInput'));

    const res = computeNzParental(state);
    if (!res.ok) return setRetracted(reasonToMessage(res.reason));

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      if (el(id)) el(id).disabled = false;
    }

    const totalWeeksPayable = res.payablePretermWeeks + res.payableStandardWeeks;
    const anyBreach = res.pretermKitBreached || res.standardKitBreached;

    const pill = el('statusPill');
    if (pill) {
      if (!res.eligiblePPL) {
        pill.textContent = t('statusIneligible');
        pill.dataset.status = 'warn';
      } else if (anyBreach) {
        pill.textContent = t('statusBreach');
        pill.dataset.status = 'warn';
      } else {
        pill.textContent = t('statusEligible');
        pill.dataset.status = 'ok';
      }
    }

    el('heroTotalOut').textContent = fmtNzdCents(res.payableTotalPplCents);
    el('heroSubOut').textContent = res.eligiblePPL
      ? `${totalWeeksPayable}w × ${fmtNzdCents(res.weeklyGrossPplCents)}/wk · Fortnightly ${fmtNzdCents(res.fortnightlyGrossPplCents)}`
      : `Work test requires ≥26 of 52w & ≥10.0 h/wk`;

    const maxBar = Math.max(
      1,
      res.payableStandardCents,
      res.payablePretermCents,
      res.employerTopUpTotalCents,
      res.irdKiwiSaverTotalCents
    );
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barStdFill')) el('barStdFill').style.width = pct(res.payableStandardCents);
    if (el('barPretermFill')) el('barPretermFill').style.width = pct(res.payablePretermCents);
    if (el('barTopUpFill')) el('barTopUpFill').style.width = pct(res.employerTopUpTotalCents);
    if (el('barKsFill')) el('barKsFill').style.width = pct(res.irdKiwiSaverTotalCents);

    el('barStdVal').textContent = fmtNzdCents(res.payableStandardCents);
    el('barPretermVal').textContent = fmtNzdCents(res.payablePretermCents);
    el('barTopUpVal').textContent = fmtNzdCents(res.employerTopUpTotalCents);
    el('barKsVal').textContent = fmtNzdCents(res.irdKiwiSaverTotalCents);

    el('weeklyOut').textContent = fmtNzdCents(res.weeklyGrossPplCents);
    if (!res.eligiblePPL) {
      el('weeklySub').textContent = 'Ineligible (NZ$0.00/wk)';
    } else if (res.weeklyGrossPplCents === res.maxWeeklyCapCents) {
      el('weeklySub').textContent = `Capped at ${fmtNzdCents(res.maxWeeklyCapCents)}/wk`;
    } else if (state.employmentType === 'self_employed' && res.weeklyGrossPplCents === res.selfEmployedMinCents) {
      el('weeklySub').textContent = `Self-emp floor ${fmtNzdCents(res.selfEmployedMinCents)}/wk`;
    } else {
      el('weeklySub').textContent = state.employmentType === 'employee' ? 'Actual weekly earnings' : 'Self-emp net weekly avg';
    }

    el('fortnightOut').textContent = fmtNzdCents(res.fortnightlyGrossPplCents);
    el('fortnightSub').textContent = 'PAYE taxable · ACC exempt (§11(1)(aa))';

    const ksPctLabel = (res.kiwiSaverMatchBps / 100).toFixed(1);
    el('ksOut').textContent = fmtNzdCents(res.irdKiwiSaverTotalCents);
    el('ksSub').textContent = state.kiwiSaverOptIn === '1'
      ? `${ksPctLabel}% optional IRD match (gross)`
      : 'Not opted in';

    el('kitOut').textContent = state.employmentType === 'employee'
      ? (state.pretermWeeks > 0
        ? `${state.standardKitHours}/64h std · ${state.pretermKitHours}/${res.maxPretermKitHours}h pre`
        : `${state.standardKitHours} / 64h`)
      : 'N/A (self-employed)';
    el('kitSub').textContent = anyBreach
      ? `Forfeited ~${fmtNzdCents(res.forfeitedTotalCents)} (whole-wk est.)`
      : `Compliant · NZ$0.00 forfeited`;

    el('traceRuleVal').textContent = `${res.ruleSetId} (${res.evaluationDate})`;
    el('workTestOut').textContent = `${state.weeksWorkedIn52}/52w · ${formatTenthsForInput(state.avgHoursTenths)} h/wk · ${res.eligiblePPL ? 'Qualified' : 'Not met'}`;
    el('scheduleOut').textContent = `${res.payablePretermWeeks}/${state.pretermWeeks}w preterm · ${res.payableStandardWeeks}/${state.standardWeeks}w standard · ${totalWeeksPayable}w payable`;

    if (state.employmentType === 'self_employed') {
      el('kitDetailOut').textContent = 'Employee KIT rules do not apply (see §71CD oversight rules)';
    } else if (res.pretermKitBreached && res.standardKitBreached) {
      el('kitDetailOut').textContent = `Preterm breach wk ${state.pretermKitBreachWeek} & standard breach wk ${state.standardKitBreachWeek}`;
    } else if (state.isPretermBirth === '1') {
      const preNote = res.pretermKitBreached
        ? `Preterm breach wk ${state.pretermKitBreachWeek} (std 26w preserved!)`
        : (res.standardKitBreached
          ? `Preterm ok · standard breach wk ${state.standardKitBreachWeek}`
          : `Preterm exempt from 28-day ban · ${state.pretermKitHours}/${res.maxPretermKitHours}h`);
      el('kitDetailOut').textContent = preNote;
    } else {
      el('kitDetailOut').textContent = res.ban28DayBreached
        ? `28-day postnatal ban breached (whole-wk est. from wk ${state.standardKitBreachWeek})`
        : `Full-term · 28-day ban active · ${state.standardKitHours}/64h std`;
    }

    el('periodDeltaOut').textContent = `${fmtSignedNzdCents(res.deltaVsCompareTotalCents)} (${fmtSignedNzdCents(res.deltaVsCompareWeeklyCents)}/wk vs ${res.comparePeriod})`;

    const notice = el('policyNotice');
    if (notice) {
      const notes = [];
      if (anyBreach) {
        const extra = res.pretermKitBreached && !res.standardKitBreached
          ? ' Preterm KIT breach (§71DB(4)(a)–(c)) forfeits only remaining preterm weeks and preserves standard 26-week PPL.'
          : (res.pretermKitBreached && res.standardKitBreached
            ? ' Both preterm KIT and standard KIT breached; remaining weeks forfeited in each phase.'
            : '');
        notes.push(`Whole-week scenario estimate: under §71CE(3) & §71L, IRD cessation runs from the exact return-to-work date.${extra}`);
      }
      if (res.employerTopUpTotalCents > 0) {
        notes.push(`Includes optional non-statutory Employer Top-Up of ${fmtNzdCents(res.employerTopUpTotalCents)} (combined gross ${fmtNzdCents(res.combinedWithEmployerCents)}).`);
      }
      if (notes.length > 0) {
        notice.textContent = notes.join(' ');
        notice.hidden = false;
      } else {
        notice.hidden = true;
      }
    }

    syncUndoButtons();
    return { ok: true, actionsAllowed: true, snapshot: res.snapshot };
  }

  function buildCleanUrl() {
    if (typeof location === 'undefined' || !/^https?:$/i.test(location.protocol)) return '';
    const u = new URL(location.href);
    u.search = '';
    u.hash = '';
    return u.toString();
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const lines = [
      `NZ Paid Parental Leave (${state.ratePeriod} · ${r.ruleSetId})`,
      `Work Status: ${state.employmentType === 'employee' ? 'Employee' : 'Self-Employed'}`,
      `Work Test: ${state.weeksWorkedIn52}/52w, ${formatTenthsForInput(state.avgHoursTenths)} h/wk (${r.eligiblePPL ? 'Qualified' : 'Not Met'})`,
      `Weekly Gross PPL: ${fmtNzdCents(r.weeklyGrossPplCents)} (Fortnightly: ${fmtNzdCents(r.fortnightlyGrossPplCents)})`,
      `Payable Standard PPL (${r.payableStandardWeeks}w): ${fmtNzdCents(r.payableStandardCents)}`,
      `Payable Preterm PPL (${r.payablePretermWeeks}w): ${fmtNzdCents(r.payablePretermCents)}`,
      `Total Payable Gross PPL: ${fmtNzdCents(r.payableTotalPplCents)}`,
      `Optional IRD KiwiSaver (${(r.kiwiSaverMatchBps / 100).toFixed(1)}%): ${fmtNzdCents(r.irdKiwiSaverTotalCents)}`,
      `Optional Employer Top-Up: ${fmtNzdCents(r.employerTopUpTotalCents)}`,
      `Note: Gross before PAYE & SL; ACC earners' levy exempt (ACC Act 2001 §11(1)(aa)).`
    ];
    return lines.join('\n');
  }

  function buildCsvRows() {
    if (!lastValidResult) return [];
    const r = lastValidResult;
    return [
      ['Field', 'Value'],
      ['Rate Period', state.ratePeriod],
      ['Rule Set', r.ruleSetId],
      ['Work Status', state.employmentType],
      ['Work Test Qualified', r.eligiblePPL ? 'Yes' : 'No'],
      ['Weekly Gross PPL (NZD)', formatCentsForInput(r.weeklyGrossPplCents)],
      ['Fortnightly Gross PPL (NZD)', formatCentsForInput(r.fortnightlyGrossPplCents)],
      ['Payable Standard Weeks', String(r.payableStandardWeeks)],
      ['Payable Standard PPL (NZD)', formatCentsForInput(r.payableStandardCents)],
      ['Payable Preterm Weeks', String(r.payablePretermWeeks)],
      ['Payable Preterm PPL (NZD)', formatCentsForInput(r.payablePretermCents)],
      ['Forfeited KIT Est. (NZD)', formatCentsForInput(r.forfeitedTotalCents)],
      ['Total Payable Gross PPL (NZD)', formatCentsForInput(r.payableTotalPplCents)],
      ['Optional IRD KiwiSaver Match (NZD)', formatCentsForInput(r.irdKiwiSaverTotalCents)],
      ['Optional Employer Top-Up (NZD)', formatCentsForInput(r.employerTopUpTotalCents)],
      ['Combined With Employer Top-Up (NZD)', formatCentsForInput(r.combinedWithEmployerCents)]
    ];
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const csvFilename = `nz-parental-pay-${state.ratePeriod.replace('/', '-')}.csv`;
    CK.downloadCsvSnapshot(buildCsvRows(), csvFilename);
    showToast(t('csvDownloaded'));
  }

  async function copyTextSafe(text, okMsg) {
    const ok = await CK.copyTextWithFallback(text);
    showToast(ok ? okMsg : t('shareFailed'));
  }

  function commitStatePatch(patch, label) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    historyStack.push({ state: { ...state }, drafts: { ...drafts } }, label);
    const out = render();
    if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
  }

  function wireMoneyInput(domId, draftKey, stateKey, { min = 0, max = MAX_WEEKLY_EARNINGS_CENTS, signed = false } = {}) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', () => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const parsed = parseNzdCentsStrict(inp.value, { min, max, signed });
      if (parsed === null) {
        drafts[draftKey] = inp.value;
        render();
      } else {
        delete drafts[draftKey];
        state = { ...state, [stateKey]: parsed };
        historyStack.push({ state: { ...state }, drafts: { ...drafts } }, stateKey);
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      }
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      render();
    });
  }

  function wireTenthsInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', () => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const parsed = parseHoursTenthsStrict(inp.value, { min, max });
      if (parsed === null) {
        drafts[draftKey] = inp.value;
        render();
      } else {
        delete drafts[draftKey];
        state = { ...state, [stateKey]: parsed };
        historyStack.push({ state: { ...state }, drafts: { ...drafts } }, stateKey);
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      }
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      render();
    });
  }

  function wireIntInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', () => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const parsed = parseIntStrict(inp.value, { min, max });
      if (parsed === null) {
        drafts[draftKey] = inp.value;
        render();
      } else {
        delete drafts[draftKey];
        state = { ...state, [stateKey]: parsed };
        historyStack.push({ state: { ...state }, drafts: { ...drafts } }, stateKey);
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      }
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      render();
    });
  }

  function wireEvents() {
    el('ratePeriodIn')?.addEventListener('change', e => commitStatePatch({ ratePeriod: e.target.value }, 'ratePeriod'));
    el('employmentTypeIn')?.addEventListener('change', e => commitStatePatch({ employmentType: e.target.value }, 'employmentType'));
    el('kiwiSaverOptInIn')?.addEventListener('change', e => commitStatePatch({ kiwiSaverOptIn: e.target.value }, 'kiwiSaverOptIn'));
    el('isPretermBirthIn')?.addEventListener('change', e => commitStatePatch({ isPretermBirth: e.target.value }, 'isPretermBirth'));
    el('workedWithinFirst28DaysIn')?.addEventListener('change', e => commitStatePatch({ workedWithinFirst28Days: e.target.value }, 'workedWithinFirst28Days'));
    el('kitMutuallyAgreedIn')?.addEventListener('change', e => commitStatePatch({ kitMutuallyAgreed: e.target.value }, 'kitMutuallyAgreed'));

    // Language switch: NEVER writes localStorage before opt-in!
    el('language')?.addEventListener('change', e => {
      const nextLang = typeof matchLanguage === 'function' ? matchLanguage(e.target.value) : 'en';
      currentLang = nextLang || 'en';
      applyTranslations();
      render();
      if (storageOptIn && storageCtrl) storageCtrl.writeLang(currentLang);
    });

    wireMoneyInput('ordinaryWeeklyPayIn', 'ordinaryWeeklyPayNzd', 'ordinaryWeeklyPayCents', { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    wireMoneyInput('averageWeeklyIncomeIn', 'averageWeeklyIncomeNzd', 'averageWeeklyIncomeCents', { min: 0, max: MAX_WEEKLY_EARNINGS_CENTS, signed: false });
    wireMoneyInput('netIncome12mIn', 'netIncome12mNzd', 'netIncome12mCents', { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    wireMoneyInput('netIncome6mIn', 'netIncome6mNzd', 'netIncome6mCents', { min: -MAX_ANNUAL_NET_CENTS, max: MAX_ANNUAL_NET_CENTS, signed: true });
    wireIntInput('weeksWorkedIn', 'weeksWorkedIn52', 'weeksWorkedIn52', 0, 52);
    wireTenthsInput('avgHoursIn', 'avgHoursPerWeek', 'avgHoursTenths', 0, 1680);
    wireIntInput('standardWeeksIn', 'standardWeeks', 'standardWeeks', 1, 26);
    wireIntInput('pretermWeeksIn', 'pretermWeeks', 'pretermWeeks', 0, 13);
    wireIntInput('pretermKitHoursIn', 'pretermKitHours', 'pretermKitHours', 0, 100);
    wireIntInput('pretermKitBreachWeekIn', 'pretermKitBreachWeek', 'pretermKitBreachWeek', 1, 13);
    wireIntInput('standardKitHoursIn', 'standardKitHours', 'standardKitHours', 0, 200);
    wireIntInput('standardKitBreachWeekIn', 'standardKitBreachWeek', 'standardKitBreachWeek', 1, 26);
    wireIntInput('employerTopUpWeeksIn', 'employerTopUpWeeks', 'employerTopUpWeeks', 0, 26);
    wireIntInput('employerTopUpTargetPctIn', 'employerTopUpTargetPct', 'employerTopUpTargetPct', 0, 100);

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        if (state.isPretermBirth === '1' && el('pretermDetails')) el('pretermDetails').open = true;
        if ((state.pretermKitHours > 0 || state.standardKitHours > 0) && el('kitDetails')) el('kitDetails').open = true;
        historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev.state };
      drafts = { ...(prev.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next.state };
      drafts = { ...(next.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      if (!storageOptIn) {
        storageOptIn = true;
        storageBannerMode = null;
        showStorageBanner(null);
        el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        optInGen = newGenToken();
        storageCtrl = createStorageCtrl(optInGen);
        try {
          localStorage.setItem(OPTIN_KEY, '1');
          localStorage.setItem(OPTIN_GEN_KEY, optInGen);
        } catch {}
        saveStateIfOptIn();
        storageCtrl.writeLang(currentLang);
      } else {
        // Generation-fenced opt-out: NEVER wipe keys if another tab rotated to a newer generation!
        let liveOpt = null;
        let liveGen = null;
        try {
          liveOpt = localStorage.getItem(OPTIN_KEY);
          liveGen = localStorage.getItem(OPTIN_GEN_KEY);
        } catch {}
        const staleConflict = liveOpt === '1' && liveGen !== null && liveGen !== optInGen;
        storageOptIn = false;
        optInGen = null;
        storageCtrl = null;
        el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (staleConflict) {
          showStorageBanner('conflict');
        } else {
          clearAllAppStorage();
        }
        resetHistory(state);
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    if (el('exportCsvBtn')) el('exportCsvBtn').onclick = () => exportCsv();
    if (el('printBtn')) el('printBtn').onclick = () => CK.triggerGuardedPrint(() => Boolean(lastValidResult));

    const doReset = () => {
      editingDomId = null;
      storageCorruptError = false;
      if (el('storageBanner')) el('storageBanner').hidden = true;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
      showToast(t('toastReset'), { withUndo: true });
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
    });

    const clearSaved = () => {
      editingDomId = null;
      storageOptIn = false;
      optInGen = null;
      storageCtrl = null;
      storageCorruptError = false;
      clearAllAppStorage();
      if (el('storageBanner')) el('storageBanner').hidden = true;
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      resetHistory(state);
      render();
      showToast(t('toastSavedClear'));
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        showStorageBanner(null);
        return;
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
    el('closeHelpBtn')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    });

    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        resetHistory(state);
        render();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        resetHistory(state);
        render();
      } else if (status.status === 'valid' && status.state) {
        activeHashError = null;
        editingDomId = null;
        drafts = {};
        state = { ...status.state };
        resetHistory(state);
        render();
      }
    });

    let printSavedDetails = null;
    window.addEventListener('beforeprint', () => {
      if (printSavedDetails) return;
      const list = [...document.querySelectorAll('main details')];
      printSavedDetails = list.map(d => ({ el: d, open: d.open }));
      for (const d of list) d.open = true;
    });
    window.addEventListener('afterprint', () => {
      if (!printSavedDetails) return;
      for (const item of printSavedDetails) item.el.open = item.open;
      printSavedDetails = null;
    });

    window.addEventListener('error', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
    window.addEventListener('unhandledrejection', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
  }

  if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
  if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue();

  applyTranslations();
  wireEvents();
  render();
  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
}

if (isNodeCjs) {
  module.exports = {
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
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computeNzParental,
    evaluateRuntimeWithDrafts
  };
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
