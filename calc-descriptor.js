'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nz-parental-pay",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NZ",
    "jurisdiction": "NZ-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-07-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-05-01",
    "authority": "New Zealand Parliament / Inland Revenue (IRD) / Employment New Zealand (MBIE) — Parental Leave and Employment Protection Act 1987 Part 7A (§2BA, §71CA–71CB, §71CE, §71DA–71DB, §71L, §71M, §71N) & Accident Compensation Act 2001 §11(1)(aa)",
    "officialUrl": "https://www.ird.govt.nz/paid-parental-leave",
    "checkedAt": "2026-12-30",
    "timeZone": "Pacific/Auckland",
    "sources": [
      "legislation.govt.nz — Parental Leave and Employment Protection Act 1987 (Public Act 1987 No. 129): §2BA(4)–(6), §71CA–71CB (26/52w & >=10h/wk work test), §71CE(1)–(4) (64h KIT cap, 28-day ban & preterm exemption), §71DA–71DB (up to 13w preterm payments & separate preterm KIT breach preserving standard PPL), §71L(1)(a) (26w max), §71M(1)–(1A)(b)(ii) & §71N(4) (weekly rate & self-employed floor).",
      "legislation.govt.nz — Accident Compensation Act 2001 (Public Act 2001 No. 49) §11(1)(aa) (excludes Part 7A parental leave payments from employee earnings — ACC earners' levy exempt).",
      "ird.govt.nz — Paid parental leave ($811.05/wk max & $239.50/wk self-employed floor from 1 Jul 2026; $788.66/wk & $235.00/wk for 1 Jul 2025–30 Jun 2026), Keeping in touch hours, Preterm baby payments, and KiwiSaver on paid parental leave (3.5% IRD matching from 1 Apr 2026, previously 3.0%).",
      "employment.govt.nz (MBIE) — Parental leave payment & Minimum wage rates ($23.50/hr eff. 1 Apr 2025; $23.95/hr eff. 1 Apr 2026)."
    ],
    "exclusions": [
      "Gross statutory Paid Parental Leave (PPL) and preterm baby payments only (plus optional gross IRD KiwiSaver matching estimate and optional user-editable employer top-up) — excludes PAYE income tax withholding brackets, ESCT, Student Loan (SL) thresholds, and Working for Families / Best Start tax credits.",
      "Under Accident Compensation Act 2001 §11(1)(aa), ACC earners' levy is NOT deducted from Paid Parental Leave payments.",
      "KIT breach forfeiture is modeled as a whole-week scenario estimate (actual IRD cessation under §71CE(3) & §71L runs from the exact return-to-work date); preterm duration is modeled in whole weeks; mixed employee+self-employed combined work test and self-employed §71CD oversight rules are excluded from v1."
    ],
    "assumptions": [
      "All currency arithmetic uses exact BigInt integer cents with HALF_UP rounding for weekly averages and optional KiwiSaver / employer top-up percentages.",
      "Three statutory periods are supported: 2025/26 (2025-07-01..2026-03-31: $788.66 max, $235.00 SE floor, 3.0% KS), 2026-Q2 transitional (2026-04-01..2026-06-30: $788.66 max, $235.00 SE floor, 3.5% KS), and 2026/27 active (2026-07-01..2027-06-30: $811.05 max, $239.50 SE floor, 3.5% KS).",
      "Preterm births (isPretermBirth = 1) are statutorily exempt from the 28-day postnatal KIT ban (§71CE(4), §71DB(1)(b)), and exceeding preterm KIT forfeits only remaining preterm payments while preserving standard 26-week PPL (§71DB(4)(a)–(c))."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "nz-ppl-2025-26",
      "from": "2025-07-01",
      "toExclusive": "2026-04-01",
      "paramsRef": "nz2025_26"
    },
    {
      "id": "nz-ppl-2026-q2",
      "from": "2026-04-01",
      "toExclusive": "2026-07-01",
      "paramsRef": "nz2026_q2"
    },
    {
      "id": "nz-ppl-2026-27",
      "from": "2026-07-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "nz2026_27"
    }
  ],
  "format": {
    "currency": "NZD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "employmentType",
      "type": "enum",
      "options": [
        "employee",
        "self_employed"
      ],
      "default": "employee",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ordinaryWeeklyPayNzd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1200.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "averageWeeklyIncomeNzd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1150.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netIncome12mNzd",
      "type": "money",
      "signed": true,
      "min": "-500000000",
      "max": "500000000",
      "default": "45000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netIncome6mNzd",
      "type": "money",
      "signed": true,
      "min": "-500000000",
      "max": "500000000",
      "default": "22500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeksWorkedIn52",
      "type": "integer",
      "min": "0",
      "max": "52",
      "default": "52",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "avgHoursTenths",
      "type": "integer",
      "min": "0",
      "max": "1680",
      "default": "400",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "standardWeeks",
      "type": "integer",
      "min": "1",
      "max": "26",
      "default": "26",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isPretermBirth",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pretermWeeks",
      "type": "integer",
      "min": "0",
      "max": "13",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workedWithinFirst28Days",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "kitMutuallyAgreed",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pretermKitHours",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pretermKitBreachWeek",
      "type": "integer",
      "min": "1",
      "max": "13",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "standardKitHours",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "standardKitBreachWeek",
      "type": "integer",
      "min": "1",
      "max": "26",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "kiwiSaverOptIn",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerTopUpWeeks",
      "type": "integer",
      "min": "0",
      "max": "26",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerTopUpTargetPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "100",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "empCapped2026",
      "kind": "official",
      "values": {
        "employmentType": "employee",
        "ordinaryWeeklyPayNzd": "1200.00",
        "averageWeeklyIncomeNzd": "1150.00",
        "netIncome12mNzd": "45000.00",
        "netIncome6mNzd": "22500.00",
        "weeksWorkedIn52": "52",
        "avgHoursTenths": "400",
        "standardWeeks": "26",
        "isPretermBirth": "0",
        "pretermWeeks": "0",
        "workedWithinFirst28Days": "0",
        "kitMutuallyAgreed": "1",
        "pretermKitHours": "0",
        "pretermKitBreachWeek": "1",
        "standardKitHours": "0",
        "standardKitBreachWeek": "1",
        "kiwiSaverOptIn": "1",
        "employerTopUpWeeks": "0",
        "employerTopUpTargetPct": "100"
      }
    },
    {
      "id": "empPartTime2026",
      "kind": "official",
      "values": {
        "employmentType": "employee",
        "ordinaryWeeklyPayNzd": "180.00",
        "averageWeeklyIncomeNzd": "210.00",
        "netIncome12mNzd": "0.00",
        "netIncome6mNzd": "0.00",
        "weeksWorkedIn52": "30",
        "avgHoursTenths": "120",
        "standardWeeks": "26",
        "isPretermBirth": "0",
        "pretermWeeks": "0",
        "workedWithinFirst28Days": "0",
        "kitMutuallyAgreed": "1",
        "pretermKitHours": "0",
        "pretermKitBreachWeek": "1",
        "standardKitHours": "0",
        "standardKitBreachWeek": "1",
        "kiwiSaverOptIn": "1",
        "employerTopUpWeeks": "0",
        "employerTopUpTargetPct": "100"
      }
    },
    {
      "id": "selfEmpLossFloor",
      "kind": "official",
      "values": {
        "employmentType": "self_employed",
        "ordinaryWeeklyPayNzd": "0.00",
        "averageWeeklyIncomeNzd": "0.00",
        "netIncome12mNzd": "-5000.00",
        "netIncome6mNzd": "-2500.00",
        "weeksWorkedIn52": "35",
        "avgHoursTenths": "200",
        "standardWeeks": "26",
        "isPretermBirth": "0",
        "pretermWeeks": "0",
        "workedWithinFirst28Days": "0",
        "kitMutuallyAgreed": "1",
        "pretermKitHours": "0",
        "pretermKitBreachWeek": "1",
        "standardKitHours": "0",
        "standardKitBreachWeek": "1",
        "kiwiSaverOptIn": "1",
        "employerTopUpWeeks": "0",
        "employerTopUpTargetPct": "100"
      }
    },
    {
      "id": "preterm6wKitOk",
      "kind": "official",
      "values": {
        "employmentType": "employee",
        "ordinaryWeeklyPayNzd": "900.00",
        "averageWeeklyIncomeNzd": "900.00",
        "netIncome12mNzd": "0.00",
        "netIncome6mNzd": "0.00",
        "weeksWorkedIn52": "52",
        "avgHoursTenths": "380",
        "standardWeeks": "26",
        "isPretermBirth": "1",
        "pretermWeeks": "6",
        "workedWithinFirst28Days": "1",
        "kitMutuallyAgreed": "1",
        "pretermKitHours": "18",
        "pretermKitBreachWeek": "1",
        "standardKitHours": "64",
        "standardKitBreachWeek": "1",
        "kiwiSaverOptIn": "1",
        "employerTopUpWeeks": "0",
        "employerTopUpTargetPct": "100"
      }
    }
  ],
  "params": {
    "nz2026_27": {
      "maxWeeklyCapCents": "81105",
      "selfEmployedMinCents": "23950",
      "kiwiSaverMatchBps": "350",
      "maxWeeklyEarningsCents": "50000000",
      "maxAnnualNetIncomeCents": "500000000"
    },
    "nz2026_q2": {
      "maxWeeklyCapCents": "78866",
      "selfEmployedMinCents": "23500",
      "kiwiSaverMatchBps": "350",
      "maxWeeklyEarningsCents": "50000000",
      "maxAnnualNetIncomeCents": "500000000"
    },
    "nz2025_26": {
      "maxWeeklyCapCents": "78866",
      "selfEmployedMinCents": "23500",
      "kiwiSaverMatchBps": "300",
      "maxWeeklyEarningsCents": "50000000",
      "maxAnnualNetIncomeCents": "500000000"
    }
  },
  "nodes": [
    {
      "id": "isEmployee",
      "op": "logic.eq",
      "args": [
        "$in.employmentType",
        "employee"
      ]
    },
    {
      "id": "meetsWeeks",
      "op": "logic.gte",
      "args": [
        "$in.weeksWorkedIn52",
        "26"
      ]
    },
    {
      "id": "meetsHours",
      "op": "logic.gte",
      "args": [
        "$in.avgHoursTenths",
        "100"
      ]
    },
    {
      "id": "eligiblePPL",
      "op": "logic.and",
      "args": [
        "$n.meetsWeeks",
        "$n.meetsHours"
      ]
    },
    {
      "id": "empBaseWeeklyCents",
      "op": "math.max",
      "args": [
        "$in.ordinaryWeeklyPayNzd",
        "$in.averageWeeklyIncomeNzd"
      ]
    },
    {
      "id": "empWeeklyCappedCents",
      "op": "math.min",
      "args": [
        "$n.empBaseWeeklyCents",
        "$p.maxWeeklyCapCents"
      ]
    },
    {
      "id": "net12mPosCents",
      "op": "math.max",
      "args": [
        "0",
        "$in.netIncome12mNzd"
      ]
    },
    {
      "id": "net6mPosCents",
      "op": "math.max",
      "args": [
        "0",
        "$in.netIncome6mNzd"
      ]
    },
    {
      "id": "seAvg12mCents",
      "op": "math.divRound",
      "args": [
        "$n.net12mPosCents",
        "52"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "seAvg6mCents",
      "op": "math.divRound",
      "args": [
        "$n.net6mPosCents",
        "26"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "seBaseWeeklyCents",
      "op": "math.max",
      "args": [
        "$n.seAvg12mCents",
        "$n.seAvg6mCents"
      ]
    },
    {
      "id": "seFlooredCents",
      "op": "math.max",
      "args": [
        "$n.seBaseWeeklyCents",
        "$p.selfEmployedMinCents"
      ]
    },
    {
      "id": "seWeeklyCappedCents",
      "op": "math.min",
      "args": [
        "$n.seFlooredCents",
        "$p.maxWeeklyCapCents"
      ]
    },
    {
      "id": "weeklyGrossRawCents",
      "op": "logic.if",
      "args": [
        "$n.isEmployee",
        "$n.empWeeklyCappedCents",
        "$n.seWeeklyCappedCents"
      ]
    },
    {
      "id": "weeklyGrossPplCents",
      "op": "logic.if",
      "args": [
        "$n.eligiblePPL",
        "$n.weeklyGrossRawCents",
        "0"
      ]
    },
    {
      "id": "fortnightlyGrossPplCents",
      "op": "math.mul",
      "args": [
        "$n.weeklyGrossPplCents",
        "2"
      ]
    },
    {
      "id": "undisqualifiedPretermCents",
      "op": "math.mul",
      "args": [
        "$in.pretermWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "undisqualifiedStandardCents",
      "op": "math.mul",
      "args": [
        "$in.standardWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "undisqualifiedTotalCents",
      "op": "math.add",
      "args": [
        "$n.undisqualifiedPretermCents",
        "$n.undisqualifiedStandardCents"
      ]
    },
    {
      "id": "isPreterm",
      "op": "logic.eq",
      "args": [
        "$in.isPretermBirth",
        "1"
      ]
    },
    {
      "id": "notPreterm",
      "op": "logic.not",
      "args": [
        "$n.isPreterm"
      ]
    },
    {
      "id": "worked28",
      "op": "logic.eq",
      "args": [
        "$in.workedWithinFirst28Days",
        "1"
      ]
    },
    {
      "id": "ban28Step",
      "op": "logic.and",
      "args": [
        "$n.notPreterm",
        "$n.worked28"
      ]
    },
    {
      "id": "ban28DayBreached",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.ban28Step"
      ]
    },
    {
      "id": "kitNotAgreed",
      "op": "logic.eq",
      "args": [
        "$in.kitMutuallyAgreed",
        "0"
      ]
    },
    {
      "id": "hasPretermKit",
      "op": "logic.gt",
      "args": [
        "$in.pretermKitHours",
        "0"
      ]
    },
    {
      "id": "hasStandardKit",
      "op": "logic.gt",
      "args": [
        "$in.standardKitHours",
        "0"
      ]
    },
    {
      "id": "unagreedPretermStep",
      "op": "logic.and",
      "args": [
        "$n.kitNotAgreed",
        "$n.hasPretermKit"
      ]
    },
    {
      "id": "unagreedPreterm",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.unagreedPretermStep"
      ]
    },
    {
      "id": "unagreedStandardStep",
      "op": "logic.and",
      "args": [
        "$n.kitNotAgreed",
        "$n.hasStandardKit"
      ]
    },
    {
      "id": "unagreedStandard",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.unagreedStandardStep"
      ]
    },
    {
      "id": "maxPretermKitHours",
      "op": "math.mul",
      "args": [
        "$in.pretermWeeks",
        "3"
      ]
    },
    {
      "id": "pretermOverCapStep",
      "op": "logic.gt",
      "args": [
        "$in.pretermKitHours",
        "$n.maxPretermKitHours"
      ]
    },
    {
      "id": "pretermOverCap",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.pretermOverCapStep"
      ]
    },
    {
      "id": "pretermKitBreached",
      "op": "logic.or",
      "args": [
        "$n.pretermOverCap",
        "$n.unagreedPreterm"
      ]
    },
    {
      "id": "standardOverCapStep",
      "op": "logic.gt",
      "args": [
        "$in.standardKitHours",
        "64"
      ]
    },
    {
      "id": "standardOverCap",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.standardOverCapStep"
      ]
    },
    {
      "id": "stdBreach1",
      "op": "logic.or",
      "args": [
        "$n.ban28DayBreached",
        "$n.standardOverCap"
      ]
    },
    {
      "id": "standardKitBreached",
      "op": "logic.or",
      "args": [
        "$n.stdBreach1",
        "$n.unagreedStandard"
      ]
    },
    {
      "id": "pretermPaidBeforeBreach",
      "op": "math.sub",
      "args": [
        "$in.pretermKitBreachWeek",
        "1"
      ]
    },
    {
      "id": "pretermForfRaw",
      "op": "math.sub",
      "args": [
        "$in.pretermWeeks",
        "$n.pretermPaidBeforeBreach"
      ]
    },
    {
      "id": "pretermForfClamp",
      "op": "math.max",
      "args": [
        "0",
        "$n.pretermForfRaw"
      ]
    },
    {
      "id": "pretermForfeitedWeeks",
      "op": "logic.if",
      "args": [
        "$n.pretermKitBreached",
        "$n.pretermForfClamp",
        "0"
      ]
    },
    {
      "id": "payablePretermWeeksRaw",
      "op": "math.sub",
      "args": [
        "$in.pretermWeeks",
        "$n.pretermForfeitedWeeks"
      ]
    },
    {
      "id": "payablePretermWeeks",
      "op": "logic.if",
      "args": [
        "$n.eligiblePPL",
        "$n.payablePretermWeeksRaw",
        "0"
      ]
    },
    {
      "id": "standardPaidBeforeBreach",
      "op": "math.sub",
      "args": [
        "$in.standardKitBreachWeek",
        "1"
      ]
    },
    {
      "id": "standardForfRaw",
      "op": "math.sub",
      "args": [
        "$in.standardWeeks",
        "$n.standardPaidBeforeBreach"
      ]
    },
    {
      "id": "standardForfClamp",
      "op": "math.max",
      "args": [
        "0",
        "$n.standardForfRaw"
      ]
    },
    {
      "id": "standardForfeitedWeeks",
      "op": "logic.if",
      "args": [
        "$n.standardKitBreached",
        "$n.standardForfClamp",
        "0"
      ]
    },
    {
      "id": "payableStandardWeeksRaw",
      "op": "math.sub",
      "args": [
        "$in.standardWeeks",
        "$n.standardForfeitedWeeks"
      ]
    },
    {
      "id": "payableStandardWeeks",
      "op": "logic.if",
      "args": [
        "$n.eligiblePPL",
        "$n.payableStandardWeeksRaw",
        "0"
      ]
    },
    {
      "id": "hasPretermWeeks",
      "op": "logic.gt",
      "args": [
        "$in.pretermWeeks",
        "0"
      ]
    },
    {
      "id": "zeroPretermWeeks",
      "op": "logic.eq",
      "args": [
        "$in.pretermWeeks",
        "0"
      ]
    },
    {
      "id": "badPretermNoBirth",
      "op": "logic.and",
      "args": [
        "$n.notPreterm",
        "$n.hasPretermWeeks"
      ]
    },
    {
      "id": "badPretermNoBirthNum",
      "op": "logic.if",
      "args": [
        "$n.badPretermNoBirth",
        "1",
        "0"
      ]
    },
    {
      "id": "guardPretermNoBirth",
      "op": "round.clamp",
      "args": [
        "$n.badPretermNoBirthNum"
      ],
      "hardMax": "0"
    },
    {
      "id": "badPretermKitNoWeeks",
      "op": "logic.and",
      "args": [
        "$n.zeroPretermWeeks",
        "$n.hasPretermKit"
      ]
    },
    {
      "id": "badPretermKitNoWeeksNum",
      "op": "logic.if",
      "args": [
        "$n.badPretermKitNoWeeks",
        "1",
        "0"
      ]
    },
    {
      "id": "guardPretermKitNoWeeks",
      "op": "round.clamp",
      "args": [
        "$n.badPretermKitNoWeeksNum"
      ],
      "hardMax": "0"
    },
    {
      "id": "pretermBreachExceeds",
      "op": "logic.gt",
      "args": [
        "$in.pretermKitBreachWeek",
        "$in.pretermWeeks"
      ]
    },
    {
      "id": "badPretermBreach",
      "op": "logic.and",
      "args": [
        "$n.hasPretermWeeks",
        "$n.pretermBreachExceeds"
      ]
    },
    {
      "id": "badPretermBreachNum",
      "op": "logic.if",
      "args": [
        "$n.badPretermBreach",
        "1",
        "0"
      ]
    },
    {
      "id": "guardPretermBreach",
      "op": "round.clamp",
      "args": [
        "$n.badPretermBreachNum"
      ],
      "hardMax": "0"
    },
    {
      "id": "badStdBreach",
      "op": "logic.gt",
      "args": [
        "$in.standardKitBreachWeek",
        "$in.standardWeeks"
      ]
    },
    {
      "id": "badStdBreachNum",
      "op": "logic.if",
      "args": [
        "$n.badStdBreach",
        "1",
        "0"
      ]
    },
    {
      "id": "guardStdBreach",
      "op": "round.clamp",
      "args": [
        "$n.badStdBreachNum"
      ],
      "hardMax": "0"
    },
    {
      "id": "badTopUpExceeds",
      "op": "logic.gt",
      "args": [
        "$in.employerTopUpWeeks",
        "$in.standardWeeks"
      ]
    },
    {
      "id": "badTopUpExceedsNum",
      "op": "logic.if",
      "args": [
        "$n.badTopUpExceeds",
        "1",
        "0"
      ]
    },
    {
      "id": "guardTopUpExceeds",
      "op": "round.clamp",
      "args": [
        "$n.badTopUpExceedsNum"
      ],
      "hardMax": "0"
    },
    {
      "id": "guardSum1",
      "op": "math.add",
      "args": [
        "$n.guardPretermNoBirth",
        "$n.guardPretermKitNoWeeks"
      ]
    },
    {
      "id": "guardSum2",
      "op": "math.add",
      "args": [
        "$n.guardPretermBreach",
        "$n.guardStdBreach"
      ]
    },
    {
      "id": "guardSum3",
      "op": "math.add",
      "args": [
        "$n.guardSum1",
        "$n.guardSum2"
      ]
    },
    {
      "id": "crossFieldGuardOk",
      "op": "math.add",
      "args": [
        "$n.guardSum3",
        "$n.guardTopUpExceeds"
      ]
    },
    {
      "id": "payablePretermCents",
      "op": "math.mul",
      "args": [
        "$n.payablePretermWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "payableStandardCents",
      "op": "math.mul",
      "args": [
        "$n.payableStandardWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "payableTotalPplCents",
      "op": "math.add",
      "args": [
        "$n.payablePretermCents",
        "$n.payableStandardCents"
      ]
    },
    {
      "id": "forfeitedPretermCents",
      "op": "math.mul",
      "args": [
        "$n.pretermForfeitedWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "forfeitedStandardCents",
      "op": "math.mul",
      "args": [
        "$n.standardForfeitedWeeks",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "forfeitedTotalCents",
      "op": "math.add",
      "args": [
        "$n.forfeitedPretermCents",
        "$n.forfeitedStandardCents"
      ]
    },
    {
      "id": "isKsOptIn",
      "op": "logic.eq",
      "args": [
        "$in.kiwiSaverOptIn",
        "1"
      ]
    },
    {
      "id": "irdKiwiSaverRawCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.payableTotalPplCents",
        "$p.kiwiSaverMatchBps",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "irdKiwiSaverTotalCents",
      "op": "logic.if",
      "args": [
        "$n.isKsOptIn",
        "$n.irdKiwiSaverRawCents",
        "0"
      ]
    },
    {
      "id": "empTopUpTargetCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.ordinaryWeeklyPayNzd",
        "$in.employerTopUpTargetPct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "empTopUpDiffCents",
      "op": "math.sub",
      "args": [
        "$n.empTopUpTargetCents",
        "$n.weeklyGrossPplCents"
      ]
    },
    {
      "id": "empTopUpWeeklyRawCents",
      "op": "math.max",
      "args": [
        "0",
        "$n.empTopUpDiffCents"
      ]
    },
    {
      "id": "empTopUpEligible",
      "op": "logic.and",
      "args": [
        "$n.isEmployee",
        "$n.eligiblePPL"
      ]
    },
    {
      "id": "empTopUpWeeklyCents",
      "op": "logic.if",
      "args": [
        "$n.empTopUpEligible",
        "$n.empTopUpWeeklyRawCents",
        "0"
      ]
    },
    {
      "id": "employerTopUpTotalCents",
      "op": "math.mul",
      "args": [
        "$in.employerTopUpWeeks",
        "$n.empTopUpWeeklyCents"
      ]
    },
    {
      "id": "combinedWithEmployerCents",
      "op": "math.add",
      "args": [
        "$n.payableTotalPplCents",
        "$n.employerTopUpTotalCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "maxWeeklyCapCents",
      "ref": "$p.maxWeeklyCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "selfEmployedMinCents",
      "ref": "$p.selfEmployedMinCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "kiwiSaverMatchBps",
      "ref": "$p.kiwiSaverMatchBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "eligiblePPL",
      "ref": "$n.eligiblePPL",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "ban28DayBreached",
      "ref": "$n.ban28DayBreached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "pretermKitBreached",
      "ref": "$n.pretermKitBreached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "standardKitBreached",
      "ref": "$n.standardKitBreached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "maxPretermKitHours",
      "ref": "$n.maxPretermKitHours",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "pretermForfeitedWeeks",
      "ref": "$n.pretermForfeitedWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "standardForfeitedWeeks",
      "ref": "$n.standardForfeitedWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "payablePretermWeeks",
      "ref": "$n.payablePretermWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "payableStandardWeeks",
      "ref": "$n.payableStandardWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "weeklyGrossPplCents",
      "ref": "$n.weeklyGrossPplCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fortnightlyGrossPplCents",
      "ref": "$n.fortnightlyGrossPplCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "undisqualifiedPretermCents",
      "ref": "$n.undisqualifiedPretermCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "undisqualifiedStandardCents",
      "ref": "$n.undisqualifiedStandardCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "undisqualifiedTotalCents",
      "ref": "$n.undisqualifiedTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "payablePretermCents",
      "ref": "$n.payablePretermCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "payableStandardCents",
      "ref": "$n.payableStandardCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "payableTotalPplCents",
      "ref": "$n.payableTotalPplCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "forfeitedPretermCents",
      "ref": "$n.forfeitedPretermCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "forfeitedStandardCents",
      "ref": "$n.forfeitedStandardCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "forfeitedTotalCents",
      "ref": "$n.forfeitedTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "irdKiwiSaverTotalCents",
      "ref": "$n.irdKiwiSaverTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "employerTopUpTotalCents",
      "ref": "$n.employerTopUpTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "combinedWithEmployerCents",
      "ref": "$n.combinedWithEmployerCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "crossFieldGuardOk",
      "ref": "$n.crossFieldGuardOk",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "nz-01-emp-cap-2026-27",
      "nz-02-emp-part-time-no-floor",
      "nz-03-emp-exact-cap",
      "nz-04-emp-just-below-cap",
      "nz-05-se-low-income-floor-2026",
      "nz-06-se-business-loss-signed",
      "nz-07-se-6m-beats-12m",
      "nz-08-se-12m-beats-6m",
      "nz-09-se-above-cap",
      "nz-10-se-half-up-rounding",
      "nz-11-2026-q2-transitional-se-floor-ks35",
      "nz-12-2026-q2-transitional-emp-cap-ks35",
      "nz-13-2025-26-pre-april-emp-cap-ks30",
      "nz-14-2025-26-pre-april-se-floor-ks30",
      "nz-15-preterm-6w-day10-kit-exempt",
      "nz-16-preterm-13w-max",
      "nz-17-preterm-kit-breach-preserves-std-26w",
      "nz-18-fullterm-28day-ban-breach",
      "nz-19-std-kit-65h-breach-wk15",
      "nz-20-std-kit-64h-exact-ok",
      "nz-21-unagreed-kit-std-breach",
      "nz-22-unagreed-kit-0h-ok",
      "nz-23-work-test-fail-25w",
      "nz-24-work-test-fail-9_9h",
      "nz-25-work-test-exact-26w-10h",
      "nz-26-employer-topup-12w-100pct",
      "nz-27-employer-topup-below-ppl-0",
      "nz-28-partial-14w-leave-boundary"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
