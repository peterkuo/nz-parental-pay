# New Zealand Paid Parental Leave Calculator (`nz-parental-pay`)

Exact BigInt offline calculator for **New Zealand Paid Parental Leave (PPL)** covering `2025/26`, `2026-Q2` transitional (`2026-04-01`–`2026-06-30`), and `2026/27` (`2026-07-01`–`2027-06-30`) statutory rules under the *Parental Leave and Employment Protection Act 1987* (Part 7A) and *Accident Compensation Act 2001* `§11(1)(aa)`.

## Key Features
- **Three Statutory Periods**:
  - `2026/27` (`2026-07-01`–`2027-06-30`): Max `NZ$811.05/wk`, Self-Employed Floor `NZ$239.50/wk`, optional IRD KiwiSaver matching `3.5%`.
  - `2026-Q2` Transitional (`2026-04-01`–`2026-06-30`): Max `NZ$788.66/wk`, Self-Employed Floor `NZ$235.00/wk`, optional IRD KiwiSaver matching `3.5%`.
  - `2025/26` (`2025-07-01`–`2026-03-31`): Max `NZ$788.66/wk`, Self-Employed Floor `NZ$235.00/wk`, optional IRD KiwiSaver matching `3.0%`.
- **Signed Self-Employed Net Income**: Accepts business losses (e.g., `-NZ$5,000.00`) and applies the statutory `10 × adult minimum wage` self-employed floor. Employees have no statutory floor.
- **Preterm Baby Payments (`§71DA`) & Separate KIT Tracking (`§71CE` & `§71DB`)**:
  - Up to `13` additional continuous weeks for babies born live on or before gestation day 252 (`EDD - 28 days` inclusive).
  - Preterm births are statutorily exempt from the 28-day postnatal KIT ban (`§71CE(4)`, `§71DB(1)(b)`).
  - Exceeding preterm KIT (`3h × pretermWeeks`) forfeits only remaining preterm weeks and preserves standard 26-week PPL (`§71DB(4)(a)–(c)`).
- **100% Offline & Privacy-First**: Zero network calls, strict opt-in local storage (`0` writes before opt-in), clean URL sharing, CSV export, and A4 print layout.
