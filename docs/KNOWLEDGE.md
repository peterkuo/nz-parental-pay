# KNOWLEDGE — `nz-parental-pay`

## 🎯 願景、憲法與真人原話
- Truth-First Constitution (`R274 r3`): 沒有經過查核的真實知識規格不開發；Oracle 必須獨立推導自一次官方法源。
- New Zealand Paid Parental Leave (`2025/26`, `2026-Q2` transitional, `2026/27`) exact BigInt offline workbench.

## 💡 給人看的技術真相與決策依據
- **2026-Q2 過渡期 (`2026-04-01`–`2026-06-30`)**：紐西蘭 KiwiSaver 預設提撥率於 2026 年 4 月 1 日自 3% 調升至 3.5%，但 PPL 上限（`$788.66` → `$811.05`）與自僱下限（`$235.00` → `$239.50`）於 7 月 1 日調整，因此必須拆出第三個過渡費率區間。
- **早產兒 KIT 例外 (`§71CE(4)`, `§71DB(1)(b)`, `§71DB(4)(a)–(c)`)**：早產兒免除產後 28 天 KIT 禁令，且早產 KIT 超時僅扣剩餘早產給付、完整保留標準 26 週 PPL；必須獨立追蹤 `isPretermBirth` 與 `pretermKitHours`／`standardKitHours`。
- **自僱營業虧損**：自僱淨利必須支援負數（例如 `-5000.00`），且不可被全域負數檢核拒絕，直接套用自僱下限。

## ⭐ 核心決策與踩坑解法
- `createStrictStateSchema` 所有 enum 欄位必須使用 `options: [...]`。
- KIT 違規扣減明確標示為「整週情境估算（whole-week scenario estimate）」，避免宣稱等同 IRD 實際按日追回金額。

## 📥 近期收件區
- `2026-12-30`: 完成 R0-VERIFIED 與 v1.1.0 建置。
