# LAW-SPEC — `nz-parental-pay` (`New Zealand` `2025/26, 2026-Q2 Transitional & 2026/27`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `nz-parental-pay`
- **Primary Model / Region**: `M05` (L2) · `NZ` (`timeZone`: `Pacific/Auckland`)
- **Active Law Window**: `2026-07-01` to `2027-06-30` (`reviewDue`: `2027-05-01`)
  - *Three-Window Coverage*:
    - `2025/26` Pre-April (`2025-07-01` to `2026-03-31`): Max `NZ$788.66/wk`, self-employed floor `NZ$235.00/wk`, optional IRD KiwiSaver matching `3.0%`.
    - `2026-Q2` Transitional (`2026-04-01` to `2026-06-30`): Max `NZ$788.66/wk`, self-employed floor `NZ$235.00/wk` (updated on 1 July, not 1 April), optional IRD KiwiSaver matching **`3.5%`** (Budget 2025 default rate increase eff. `2026-04-01`).
    - `2026/27` Active (`2026-07-01` to `2027-06-30`, Default Active): Max `NZ$811.05/wk`, self-employed floor `NZ$239.50/wk` (`10 × NZ$23.95/hr` adult minimum wage eff. `2026-04-01`), optional IRD KiwiSaver matching **`3.5%`**.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `nz-ppl-2026-27` (`v2026.07.01`, in-force `2026-07-01`–`2027-06-30`, Parental Leave and Employment Protection Act 1987 Part 7A + 1 July 2026 annual indexation + 1 April 2026 Minimum Wage Order): Max `NZ$811.05/wk`; self-employed min `NZ$239.50/wk` (`§71M(1A)(b)(ii)` & `§71N(4)`); standard max `26 weeks` (`§71L(1)(a)`); preterm baby payments up to `13 additional weeks` (`§71DA`, born live on or before gestation day 252 / end of 36th week); employee KIT `64 hours` standard (`§71CE`) + `3 × pretermWeeks` preterm (`§71DB`), with mutual employer+employee agreement; **preterm births (`isPretermBirth === true`) are statutorily exempt from the 28-day postnatal KIT ban (`§71CE(4)` & `§71DB(1)(b)`)**; **exceeding preterm KIT forfeits ONLY remaining preterm payments and preserves standard 26-week PPL (`§71DB(4)(a)–(c)`)**; optional IRD KiwiSaver matching `3.5%` (eff. `2026-04-01`).
  - `nz-ppl-2026-q2` (`v2026.04.01`, transitional `2026-04-01`–`2026-06-30`): Max `NZ$788.66/wk`; self-employed min `NZ$235.00/wk`; optional IRD KiwiSaver matching `3.5%`.
  - `nz-ppl-2025-26` (`v2025.07.01`, historical `2025-07-01`–`2026-03-31`): Max `NZ$788.66/wk`; self-employed min `NZ$235.00/wk` (`10 × NZ$23.50/hr`); optional IRD KiwiSaver matching `3.0%`.
  - Scope exclusions: Gross statutory Paid Parental Leave (PPL) and preterm baby payments only (plus optional gross IRD KiwiSaver matching estimate and optional user-editable employer top-up). PAYE income tax withholding brackets, ESCT on KiwiSaver contributions, Student Loan (`SL`) deductions, Working for Families / Best Start tax credits, unpaid extended parental leave (up to 52 weeks job protection), mixed employee + self-employed combined work-test aggregation, deemed-worked-period special exceptions, self-employed occasional oversight rules (`§71CD`), and exact daily IRD recovery pro-ration on KIT return-to-work dates are out of scope (KIT breach forfeiture is explicitly disclosed as a **whole-week scenario estimate**, and preterm duration is modeled in whole weeks). Under the **Accident Compensation Act 2001 `§11(1)(aa)`**, PPL is excluded from "earnings as an employee", so **ACC earners' levy is NOT deducted**.
  - Signed self-employed net income: Negative net business income (business losses, e.g. `-NZ$5,000/yr`) is explicitly permitted for self-employed inputs and floors weekly PPL at the statutory self-employed minimum (`$235.00` or `$239.50`). Refuse calculation and retract outputs on negative employee wages, non-numeric inputs, unsupported periods, or cross-field contradictions (e.g., `pretermWeeks > 0` while `isPretermBirth === '0'`, `pretermKitHours > 0` while `pretermWeeks === 0`, breach week exceeding phase weeks, or employer top-up weeks exceeding `standardWeeks`).
- **Review**: Independently audited by Codex R0 (`01a2c741-f1d6-79e3-9eab-237f39371da6`) against primary New Zealand legislation (`legislation.govt.nz`), Inland Revenue (`ird.govt.nz`), and Employment New Zealand (`employment.govt.nz`); all P0/P1/P2 findings incorporated and verified.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | New Zealand Parliament — *Parental Leave and Employment Protection Act 1987* (Public Act 1987 No. 129): `§2BA(4)–(6)` (work test & deemed-worked hours), Part 7A `§71CA`–`§71CB` (eligibility), `§71CE(1)–(4)` (64h KIT cap, 28-day ban & preterm exemption), `§71DA`–`§71DB(1)(b),(4)(a)–(c)` (preterm baby payments up to 13w & separate preterm KIT forfeiture preserving standard PPL), `§71L(1)(a)` (26w max duration), `§71M(1)–(1A)(b)(ii)` & `§71N(4)` (weekly rate & self-employed minimum floor) | `1987-07-01` – `2027-06-30` | `in-force` | https://www.legislation.govt.nz/act/public/1987/0129/latest/DLM120435.html |
| S2 | New Zealand Parliament — *Accident Compensation Act 2001* (Public Act 2001 No. 49), `§11(1)(aa)` (excludes Part 7A parental leave payments from "earnings as an employee" — ACC earners' levy does not apply to PPL) | `2002-04-01` – `2027-06-30` | `in-force` | https://www.legislation.govt.nz/act/public/2001/0049/latest/DLM100105.html |
| S3 | Inland Revenue (IRD) — *Paid parental leave* (main hub: rates `$788.66/wk` 2025/26, `$811.05/wk` from 1 July 2026; self-employed floor `$235.00/wk` → `$239.50/wk`; 26w duration; eligibility work test) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.ird.govt.nz/paid-parental-leave |
| S4 | Inland Revenue (IRD) — *Keeping in touch hours* (`64 hours` cap for employees with employer agreement; multi-employer combined limit; 28-day postnatal prohibition & preterm exemption; `+3 hours × pretermWeeks` preterm KIT; return-to-work overpayment rules) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.ird.govt.nz/paid-parental-leave/keeping-in-touch-hours |
| S5 | Inland Revenue (IRD) — *Preterm baby payments* (born live before end of 36th week of gestation / on or before gestation day 252, `EDD - 28 days` inclusive; up to `13 continuous weeks` at same weekly PPL rate before standard 26w PPL begins) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.ird.govt.nz/paid-parental-leave/preterm-baby-payments |
| S6 | Inland Revenue (IRD) — *KiwiSaver and paid parental leave* (optional employee KiwiSaver deductions from PPL; IRD employer-equivalent contribution `3.0%` through `2026-03-31` increasing to **`3.5%`** from `2026-04-01`; PAYE tax codes & Student Loan `SL`) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.ird.govt.nz/kiwisaver/kiwisaver-individuals/making-changes-to-my-kiwisaver/kiwisaver-on-paid-parental-leave |
| S7 | Employment New Zealand (MBIE) — *Parental leave payment* (1 July annual indexation of maximum weekly rate & self-employed minimum rate, 26-week entitlement, employer top-up & KIT guidance) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.employment.govt.nz/leave-and-holidays/parental-leave/types-of-parental-leave/parental-leave-payment |
| S8 | Employment New Zealand (MBIE) — *Minimum wage rates and types* (Adult minimum wage `NZ$23.50/hr` effective `2025-04-01`; `NZ$23.95/hr` effective `2026-04-01`, governing the 1 July `10 × adult minimum wage` self-employed floor) | `2025-04-01` – `2027-03-31` | `in-force` | https://www.employment.govt.nz/pay-and-hours/pay-and-wages/minimum-wage/minimum-wage-rates-and-types |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

| Parameter | `2025/26` (`2025-07-01`–`2026-03-31`) | `2026-Q2` Transitional (`2026-04-01`–`2026-06-30`) | `2026/27` (`2026-07-01`–`2027-06-30`, Default Active) | Statutory Basis |
|---|---|---|---|---|
| **Maximum Weekly Gross PPL Rate** | `NZ$788.66/wk` | `NZ$788.66/wk` | `NZ$811.05/wk` | S1 (`§71M`), S3, S7 |
| **Adult Minimum Wage (Governing 1 July Floor)** | `NZ$23.50/hr` (eff. `2025-04-01`) | `NZ$23.50/hr` (1 July floor unchanged until `2026-07-01`) | `NZ$23.95/hr` (eff. `2026-04-01`) | S8 |
| **Self-Employed Minimum Weekly Gross PPL Floor** *(10 × adult min wage, updated 1 July)* | `NZ$235.00/wk` | `NZ$235.00/wk` | `NZ$239.50/wk` | S1 (`§71M(1A)(b)(ii)`, `§71N(4)`), S3, S7, S8 |
| **Employee Minimum Weekly PPL Floor** | None (`$0.00`) | None (`$0.00`) | None (`$0.00`) | S1 (`§71M(1)(a)`), S3 |
| **Standard PPL Maximum Duration** | `26 weeks` | `26 weeks` | `26 weeks` | S1 (`§71L(1)(a)`), S3 |
| **Preterm Baby Payment Maximum Duration** | Up to `13 additional weeks` (born live on/before gestation day 252 / `EDD - 28 days` inclusive) | Up to `13 additional weeks` | Up to `13 additional weeks` | S1 (`§71DA`), S5 |
| **Work Test (`§2BA(4)–(6)`, `§71CA`, `§71CB`)** | `>= 26` of `52` weeks before EDD/care, averaging `>= 10.0 hrs/wk` across those qualifying 26 weeks | Same | Same | S1 (`§2BA(4)–(6)`, `§71CA`, `§71CB`), S3 |
| **KIT — Standard PPL Cap** *(employees, mutual agreement, multi-employer combined)* | `64 hours` max | `64 hours` max | `64 hours` max | S1 (`§71CE`), S4 |
| **KIT — Preterm Extra Cap** *(separate from standard PPL)* | `+3 hours × pretermWeeks` (max `+39h`) | `+3 hours × pretermWeeks` | `+3 hours × pretermWeeks` | S1 (`§71DB`), S4 |
| **KIT 28-Day Postnatal Ban** | First `28 days` post-birth (**EXEMPT if `isPretermBirth === true`**) | Same | Same | S1 (`§71CE(2)(b),(4)`, `§71DB(1)(b)`), S4 |
| **Optional IRD KiwiSaver Matching Rate** *(when opted into PPL KiwiSaver)* | `3.0%` | **`3.5%`** (eff. `2026-04-01`) | **`3.5%`** | S6 |
| **ACC Earners' Levy on PPL** | `0%` (statutorily exempt) | `0%` (statutorily exempt) | `0%` (statutorily exempt) | S2 (`§11(1)(aa)`) |

### 3.2 Formula, Calculation Order & Exact BigInt Rounding

All currency arithmetic is performed in **exact `BigInt` integer cents** (`NZ$1.00 = 100n`), with half-up rounding to the nearest cent (`roundHalfUpDiv(num, den) = (num * 2n + den) / (2n * den)` for `num >= 0n, den > 0n`).

1. **Eligibility Work Test (`§2BA(4)–(6)`, `§71CA`, `§71CB`)**:
   - `weeksWorkedIn52` (`0..52` integer) and `avgHoursInBest26Weeks` (average hours/week across any qualifying 26 of the 52 weeks before EDD/care, stored in exact tenths `0..1680` representing `0.0..168.0 hrs/wk`, noting deemed-worked periods such as paid leave count toward the 26 weeks).
   - `eligible = (weeksWorkedIn52 >= 26) && (avgHoursTenths >= 100)`.
   - If `!eligible`: all PPL and KiwiSaver monetary outputs = `0n`.
2. **Weekly Gross PPL Rate (`§71M`, `§71N(4)`)**:
   - **Employee (`employmentType === 'employee'`)**:
     - Non-negative `ordinaryWeeklyPayCents` (`>= 0n`) and `averageWeeklyIncomeCents` (`>= 0n`, average of highest 26 weeks in preceding 52 weeks).
     - `baseWeeklyCents = max(ordinaryWeeklyPayCents, averageWeeklyIncomeCents)`.
     - `weeklyGrossPplCents = min(baseWeeklyCents, maxWeeklyCapCents)`. (No statutory minimum floor.)
   - **Self-Employed (`employmentType === 'self_employed'`)**:
     - **Signed** `netIncome12mCents` (may be `< 0n` for a business loss, e.g. `-500000n` = `-NZ$5,000.00`) and **signed** `netIncome6mCents` (may be `< 0n`).
     - `avg12mCents = netIncome12mCents > 0n ? roundHalfUpDiv(netIncome12mCents, 52n) : 0n`.
     - `avg6mCents = netIncome6mCents > 0n ? roundHalfUpDiv(netIncome6mCents, 26n) : 0n`.
     - `baseWeeklyCents = max(avg12mCents, avg6mCents)`.
     - `weeklyGrossPplCents = min(max(baseWeeklyCents, selfEmployedMinCents), maxWeeklyCapCents)` (business losses and low profits floor at `$235.00` or `$239.50`).
3. **Preterm Eligibility & Whole-Week Duration (`§71DA`, `§71L(1)(a)`)**:
   - Independent boolean `isPretermBirth` (`'0' | '1'`): true if baby is born live before the end of the 36th week of gestation (on or before gestation day 252, `EDD - 28 days` inclusive).
   - `pretermWeeks`: integer `0..13` (estimator uses whole weeks). Cross-field rule: if `isPretermBirth === '0'` and `pretermWeeks > 0`, **reject input** (contradiction — never silently clamp).
   - `standardWeeks`: integer `1..26` (default `26`).
   - `undisqualifiedPretermCents = BigInt(pretermWeeks) * weeklyGrossPplCents`.
   - `undisqualifiedStandardCents = BigInt(standardWeeks) * weeklyGrossPplCents`.
   - `undisqualifiedTotalCents = undisqualifiedPretermCents + undisqualifiedStandardCents`.
   - `fortnightlyGrossPplCents = 2n * weeklyGrossPplCents`.
4. **Split Preterm vs Standard KIT Compliance & Whole-Week Breach Estimation (`§71CE`, `§71DB`)**:
   - Applies to `employmentType === 'employee'` (multi-employer KIT hours combine; requires mutual employer+employee agreement via `kitMutuallyAgreed`).
   - **Preterm Exemption from 28-Day Postnatal Ban (`§71CE(4)` & `§71DB(1)(b)`)**:
     - `ban28DayBreached = (isPretermBirth === '0') && (workedWithinFirst28Days === '1')`.
     - When `isPretermBirth === '1'`, `workedWithinFirst28Days === '1'` is **statutorily permitted** (e.g., day 10 post-birth with mutual agreement) and does **NOT** trigger disqualification!
   - **Unagreed Work Flag (`§71CE(1)` / `§71DB(2)`)**:
     - If `kitMutuallyAgreed === '0'` and `(pretermKitHours > 0 || standardKitHours > 0)`: work is NOT valid KIT work (deemed return to work).
   - **Separate Preterm KIT vs Standard KIT Forfeiture (`§71DB(4)(a)–(c)` vs `§71CE(3)`)**:
     - `maxPretermKitHours = 3 * pretermWeeks`; `maxStandardKitHours = 64`.
     - Cross-field validation: if `pretermWeeks === 0` and `pretermKitHours > 0`, **reject cleanly**; if `pretermKitBreachWeek > pretermWeeks`, **reject cleanly**; if `standardKitBreachWeek > standardWeeks`, **reject cleanly**.
     - **Preterm KIT breach** (`pretermWeeks > 0` and (`pretermKitHours > maxPretermKitHours` or (`kitMutuallyAgreed === '0' && pretermKitHours > 0`))):
       - Forfeits **ONLY remaining preterm weeks** from `pretermKitBreachWeek` onward (`pretermForfeitedWeeks = pretermWeeks - (pretermKitBreachWeek - 1)`, whole-week scenario estimate).
       - **Standard 26-week PPL is PRESERVED (`§71DB(4)(a)–(c)`)!**
     - **Standard KIT breach** (`ban28DayBreached` or `standardKitHours > 64` or (`kitMutuallyAgreed === '0' && standardKitHours > 0`)):
       - Forfeits remaining standard PPL weeks from `standardKitBreachWeek` onward (`standardForfeitedWeeks = standardWeeks - (standardKitBreachWeek - 1)`, whole-week scenario estimate; if `ban28DayBreached` and no breach week > 1, starts from week 1).
     - `payablePretermCents = BigInt(pretermWeeks - pretermForfeitedWeeks) * weeklyGrossPplCents`.
     - `payableStandardCents = BigInt(standardWeeks - standardForfeitedWeeks) * weeklyGrossPplCents`.
     - `payableTotalCents = payablePretermCents + payableStandardCents`.
     - `forfeitedTotalCents = undisqualifiedTotalCents - payableTotalCents`.
     - *Statutory Disclosure*: Under `§71CE(3)` & `§71L`, actual IRD cessation runs from the exact return-to-work date; the calculator explicitly labels KIT breach forfeiture as a **whole-week scenario estimate**.
5. **Optional IRD KiwiSaver Matching Contribution Estimate (`S6`)**:
   - Rate: `300` bps (`3.0%`) for `2025/26`, **`350` bps (`3.5%`)** for `2026-Q2` transitional and `2026/27`.
   - When `kiwiSaverOptIn === '1'`: `irdKiwiSaverTotalCents = roundHalfUpDiv(payableTotalCents * ksRateBps, 10000n)` (gross estimate before any applicable ESCT).
6. **Optional Employer Top-Up (Non-Statutory Employer Policy — User-Editable)**:
   - Cross-field validation: `employerTopUpWeeks <= standardWeeks` (if exceeded, reject cleanly).
   - For employees only: `targetCents = roundHalfUpDiv(ordinaryWeeklyPayCents * BigInt(employerTopUpTargetPct), 100n)`; `topUpPerWeekCents = max(0n, targetCents - weeklyGrossPplCents)`; `employerTopUpTotalCents = BigInt(employerTopUpWeeks) * topUpPerWeekCents`.

### 3.3 Eligibility, Exceptions & Exclusions

- **Primary Carer Work Test (`§2BA(4)–(6)`, `§71CA`, `§71CB`)**: Average `>= 10.0 hours/week` across any `26` of the `52` weeks immediately preceding EDD / birth / permanent care of a child under 6 (deemed-worked periods such as paid leave count).
- **Taxation & Deductions**: PPL is PAYE-taxable income (Student Loan `SL` applies if over threshold); under the **Accident Compensation Act 2001 `§11(1)(aa)`**, **ACC earners' levy is NOT deducted**.
- **Exclusions**: Net take-home PAYE tax brackets, ESCT, Student Loan thresholds, Working for Families / Best Start tax credits, unpaid extended leave (up to 52w), mixed employee+self-employed combined work test, self-employed `§71CD` oversight rules, and exact daily IRD recovery pro-ration on return-to-work dates.

---

## 4. Independent Ground-Truth Spot Checks（10 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (2026/27 Employee Above Cap — 26w Standard PPL + Optional 3.5% IRD KiwiSaver)**: `ratePeriod = 2026/27` (`max = NZ$811.05/wk`, `ks = 3.5%`), `employmentType = employee`, `ordinaryWeeklyPay = NZ$1,200.00`, `averageWeeklyIncome = NZ$1,150.00`, `weeksWorkedIn52 = 52`, `avgHours = 40.0`, `standardWeeks = 26`, `isPretermBirth = 0`, `pretermWeeks = 0`, `standardKitHours = 40`, `kiwiSaverOptIn = 1` → Eligible; `weeklyGrossPPL = NZ$811.05`; Fortnightly = **`NZ$1,622.10`**; Total 26w Gross PPL = `26 × $811.05` = **`NZ$21,087.30`**; Optional 3.5% IRD KiwiSaver = `roundHalfUp($21,087.30 × 0.035)` = **`NZ$738.06`**.
2. **Case 2 (2026/27 Employee Below Cap — Highest 26w Avg Wins, No Statutory Floor)**: `ratePeriod = 2026/27`, `employmentType = employee`, `ordinaryWeeklyPay = NZ$180.00`, `averageWeeklyIncome = NZ$210.00`, `weeksWorkedIn52 = 30`, `avgHours = 12.0`, `standardWeeks = 26` → Eligible; `base = max($180.00, $210.00) = $210.00` (no `$239.50` floor for employees); Total 26w Gross PPL = `26 × $210.00` = **`NZ$5,460.00`**.
3. **Case 3 (2026/27 Self-Employed Low Income — Statutory Minimum Floor)**: `ratePeriod = 2026/27` (`min = NZ$239.50/wk`), `employmentType = self_employed`, `netIncome12m = NZ$5,200.00` (`$100.00/wk`), `netIncome6m = NZ$0.00`, `weeksWorkedIn52 = 40`, `avgHours = 15.0`, `standardWeeks = 26` → Floored at `10 × $23.95` = **`NZ$239.50/wk`**; Total 26w Gross PPL = `26 × $239.50` = **`NZ$6,227.00`**.
4. **Case 4 (2026/27 Self-Employed Business Loss — Negative Signed Net Income)**: `ratePeriod = 2026/27`, `employmentType = self_employed`, `netIncome12m = -NZ$5,000.00` (business loss), `netIncome6m = -NZ$2,500.00`, `weeksWorkedIn52 = 35`, `avgHours = 20.0`, `standardWeeks = 26` → Signed loss accepted (NOT rejected!); `avg = $0.00` → floored at **`NZ$239.50/wk`**; Total 26w Gross PPL = **`NZ$6,227.00`**.
5. **Case 5 (2026-Q2 Transitional Window `2026-04-01..2026-06-30` — `$235.00` Floor + `3.5%` KiwiSaver)**: `ratePeriod = 2026-Q2` (`max = NZ$788.66/wk`, `min = NZ$235.00/wk`, `ks = 3.5%`), `employmentType = self_employed`, `netIncome12m = NZ$0.00`, `netIncome6m = NZ$0.00`, `weeksWorkedIn52 = 30`, `avgHours = 12.0`, `standardWeeks = 26`, `kiwiSaverOptIn = 1` → Weekly = **`NZ$235.00/wk`**; Total 26w Gross PPL = **`NZ$6,110.00`**; Optional 3.5% IRD KiwiSaver = `roundHalfUp($6,110.00 × 0.035)` = **`NZ$213.85`** (vs `3.0%` = `NZ$183.30` in `2025/26` pre-April).
6. **Case 6 (2025/26 Historical Pre-April Window — Capped Employee + 3.0% KiwiSaver)**: `ratePeriod = 2025/26` (`max = NZ$788.66/wk`, `ks = 3.0%`), `employmentType = employee`, `ordinaryWeeklyPay = NZ$1,200.00`, `weeksWorkedIn52 = 52`, `avgHours = 40.0`, `standardWeeks = 26`, `kiwiSaverOptIn = 1` → Total 26w Gross PPL = `26 × $788.66` = **`NZ$20,505.16`** (delta vs 2026/27 Case 1 = **`+NZ$582.14`**); Optional 3.0% IRD KiwiSaver = `roundHalfUp($20,505.16 × 0.03)` = **`NZ$615.15`**.
7. **Case 7 (2026/27 Preterm Birth Exempt from 28-Day Postnatal KIT Ban — `§71CE(4)` & `§71DB(1)(b)`)**: `ratePeriod = 2026/27`, `employmentType = employee`, `ordinaryWeeklyPay = NZ$900.00`, `weeksWorkedIn52 = 52`, `avgHours = 38.0`, `isPretermBirth = 1`, `pretermWeeks = 6`, `standardWeeks = 26`, `workedWithinFirst28Days = 1` (e.g. day 10 post-birth), `kitMutuallyAgreed = 1`, `pretermKitHours = 18` (`<= 3 × 6`), `standardKitHours = 64` (`<= 64`) → **Compliant (`ban28DayBreached = false`!)**; Preterm PPL = `6 × $811.05 = NZ$4,866.30`; Standard PPL = `26 × $811.05 = NZ$21,087.30`; Combined 32w Gross PPL = **`NZ$25,953.60`**, Forfeited = **`NZ$0.00`**.
8. **Case 8 (2026/27 Preterm KIT Breach Preserves Standard 26w PPL — `§71DB(4)(a)–(c)`)**: Same as Case 7 except `pretermKitHours = 19` (`> 18` max!) triggered at `pretermKitBreachWeek = 4` (3 preterm weeks paid, 3 preterm weeks forfeited), `standardKitHours = 40` (`<= 64`) → Preterm payable = `3 × $811.05 = NZ$2,433.15`; Preterm forfeited = `3 × $811.05 = NZ$2,433.15`; **Standard 26w PPL PRESERVED** = **`NZ$21,087.30`**; Total Payable Gross PPL = `$2,433.15 + $21,087.30` = **`NZ$23,520.45`** (whole-week scenario estimate).
9. **Case 9 (2026/27 Full-Term 28-Day KIT Ban Breach & Standard 64h Breach)**: `ratePeriod = 2026/27`, `employmentType = employee`, `ordinaryWeeklyPay = NZ$811.05`, `weeksWorkedIn52 = 52`, `avgHours = 40.0`, `isPretermBirth = 0`, `pretermWeeks = 0`, `standardWeeks = 26` → (a) `standardKitHours = 65 > 64` at `standardKitBreachWeek = 15`: `14` weeks payable = **`NZ$11,354.70`**, `12` weeks forfeited = **`NZ$9,732.60`**; (b) `workedWithinFirst28Days = 1` on full-term birth at `standardKitBreachWeek = 1`: `0` weeks payable = **`NZ$0.00`**, `26` weeks forfeited = **`NZ$21,087.30`**.
10. **Case 10 (2026/27 Work Test Failure)**: `ratePeriod = 2026/27`, `employmentType = employee`, `ordinaryWeeklyPay = NZ$1,000.00`, `weeksWorkedIn52 = 25` (`< 26`) OR `avgHours = 9.5` (`< 10.0`) → `eligible = false`, Weekly = `NZ$0.00`, Total Gross PPL = **`NZ$0.00`**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline + Codex R0 dual-audit fixes (preterm exemption from 28-day KIT ban `§71CE(4)`/`§71DB(1)(b)`, separate preterm KIT breach preserving standard 26w PPL `§71DB(4)(a)–(c)`, signed self-employed losses, `2026-Q2` transitional window `3.5%` KiwiSaver + `$235` floor, mutual KIT agreement, whole-week breach disclosure, exact citations & live URLs) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8 | Updated `docs/LAW-SPEC.md` and marked `R0-VERIFIED`; cleared for build |
