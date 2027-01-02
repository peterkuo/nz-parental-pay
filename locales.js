'use strict';

const messages = {
  en: {
    name: 'English (NZ)',
    auto: 'Auto',
    appTitle: 'NZ Paid Parental Leave',
    regionBadge: 'NZ · 2026/27',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Payable Gross Paid Parental Leave (Statutory PPL)',
    barStdLabel: 'Standard PPL',
    barPretermLabel: 'Preterm PPL',
    barEmpTopUpLabel: 'Emp. Top-Up',
    barKsLabel: 'IRD KiwiSaver',
    kpiWeeklyLabel: 'Weekly Gross PPL',
    kpiFortnightLabel: 'Fortnightly (IRD Pay)',
    kpiKsLabel: 'IRD KiwiSaver Match',
    kpiKitLabel: 'KIT Compliance',
    compareTitle: 'Statutory Schedule, KIT & Policy Breakdown',
    traceLabel: 'Active Rule',
    copySummary: 'Copy Summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Earnings, Work Test, Preterm & KIT',
    reset: 'Reset',
    presetEmpCap: 'Employee Cap $1,200/wk',
    presetPartTime: 'Part-Time $210/wk',
    presetSeLoss: 'Self-Emp Loss Floor',
    presetPreterm: 'Preterm 6w + Day-10 KIT',
    ratePeriodLabel: 'Statutory Rate Period',
    ratePeriod2026: '2026/27 (1 Jul 2026–30 Jun 2027 · Max $811.05 · 3.5% KS)',
    ratePeriod2026Q2: '2026-Q2 Transitional (1 Apr–30 Jun 2026 · Max $788.66 · 3.5% KS)',
    ratePeriod2025: '2025/26 (1 Jul 2025–31 Mar 2026 · Max $788.66 · 3.0% KS)',
    empTypeLabel: 'Work Status',
    empEmployee: 'Employee (no statutory floor)',
    empSelfEmployed: 'Self-Employed ($239.50 / $235.00 floor)',
    ordPayLabel: 'Ordinary Weekly Pay (NZ$/wk)',
    avgPayLabel: 'Highest 26-Week Average (NZ$/wk)',
    se12mLabel: '12-Month Net Business Income (NZ$, − for loss)',
    se6mLabel: '6-Month Net Business Income (NZ$, − for loss)',
    weeksWorkedLabel: 'Qualifying Weeks Worked in 52w (0–52)',
    avgHoursLabel: 'Avg Hours/Wk Across Best 26 of 52 Weeks',
    stdWeeksLabel: 'Standard PPL Weeks (1–26)',
    ksOptInLabel: 'Optional IRD KiwiSaver Matching on PPL',
    ksYes: 'Opted In (3.5% / 3.0%)',
    ksNo: 'Not Opted In ($0.00)',
    pretermSectionTitle: 'Preterm Baby Payments (§71DA · Up to 13 Weeks)',
    isPretermLabel: 'Born Live Preterm (≤ Day 252 / End of Wk 36)?',
    pretermNo: 'No — Full-term birth',
    pretermYes: 'Yes — Preterm (exempt from 28-day KIT ban)',
    pretermWeeksLabel: 'Whole Preterm Payment Weeks (0–13)',
    kitSectionTitle: 'Keeping in Touch (KIT) Hours (§71CE & §71DB · Employees)',
    worked28Label: 'Paid Work in First 28 Days Post-Birth?',
    worked28No: 'No',
    worked28Yes: 'Yes (exempt if preterm; forfeits if full-term)',
    kitAgreedLabel: 'Mutually Agreed with Employer?',
    kitAgreedYes: 'Yes — Mutual agreement (multi-employer combined)',
    kitAgreedNo: 'No — Unagreed work (deemed return to work)',
    pretermKitHoursLabel: 'Preterm KIT Hours Used (max 3h × preterm wks)',
    pretermBreachWeekLabel: 'Preterm KIT Breach Week (whole-week est.)',
    stdKitHoursLabel: 'Standard PPL KIT Hours Used (max 64h)',
    stdBreachWeekLabel: 'Standard KIT Breach Week (whole-week est.)',
    topUpSectionTitle: 'Employer Top-Up Policy (Optional · Non-Statutory)',
    topUpWeeksLabel: 'Employer Top-Up Weeks (0–26)',
    topUpPctLabel: 'Target % of Ordinary Weekly Pay (0–100%)',
    legalNote: 'Gross statutory PPL before PAYE income tax & Student Loan (SL); ACC earners’ levy is NOT deducted (ACC Act 2001 §11(1)(aa)). KIT breach forfeiture is a whole-week scenario estimate (actual IRD cessation under §71CE(3)/§71L runs from return-to-work date). Employer top-up is non-statutory.',
    lawReviewText: 'NZ 2026/27 PPL ($811.05/wk max, $239.50/wk self-employed floor from 1 Jul 2026; 3.5% IRD KiwiSaver from 1 Apr 2026). Verify 2027/28 rates on ird.govt.nz.',
    storageRecoveryMsg: 'Saved settings used a newer or unreadable format. Running on safe defaults.',
    storageRecoverBtn: 'Reset saved data',
    storageConflictMsg: 'Another tab updated device storage settings. This tab has been switched to memory-only without deleting the newer tab’s data.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    helpTitle: 'Help, Sources & Privacy Settings',
    sourcesHeading: 'Official New Zealand Primary Sources',
    sourcesBody: 'Parental Leave and Employment Protection Act 1987 (§2BA(4)–(6), §71CA–71CB work test; §71CE 64h KIT & 28-day ban with preterm exemption; §71DA–71DB up to 13w preterm payments & separate preterm KIT forfeiture preserving standard 26w PPL; §71L(1)(a) 26w max; §71M(1)–(1A)(b)(ii) & §71N(4) rates & self-employed floor); Accident Compensation Act 2001 §11(1)(aa) (ACC levy exempt); IRD Paid Parental Leave & KiwiSaver guidance; Employment NZ Minimum Wage Rates ($23.50/hr 1 Apr 2025; $23.95/hr 1 Apr 2026).',
    assumptionsHeading: 'Statutory Rules & Disclosures',
    assumptionsBody: 'Signed self-employed net income accepts business losses (e.g. -5000.00) and floors weekly PPL at $239.50 (2026/27) or $235.00 (2025/26 & 2026-Q2). Employees have no statutory minimum floor. Preterm births (gestation day ≤ 252 / EDD − 28 days inclusive) are exempt from the 28-day KIT ban (§71CE(4), §71DB(1)(b)), and exceeding preterm KIT forfeits only remaining preterm weeks while preserving standard 26w PPL (§71DB(4)(a)–(c)). KIT breach calculations are whole-week scenario estimates.',
    saveLocalLabel: 'Save inputs on this device (off by default)',
    saveLocalBtn: 'Save on this device',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates when online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that works offline.',
    copied: 'Summary copied',
    csvDownloaded: 'CSV exported',
    shareCopied: 'Link copied',
    shareFailed: 'Copy failed',
    toastReset: 'Reset to default scenario',
    toastSavedClear: 'Saved data cleared',
    undoBtn: 'Undo',
    statusEligible: 'Eligible for PPL',
    statusBreach: 'KIT Breach (Whole-Wk Est.)',
    statusIneligible: 'Work Test Not Met',
    statusInvalid: 'Check inputs',
    errInvalidInput: 'Check highlighted inputs — derived totals retracted.',
    errInvalidHash: 'Invalid URL scenario parameters. Edit any input or click Reset.',
    errCorruptStorage: 'Saved device data is unreadable. Click "Reset saved data" to continue.',
    errPretermNoBirth: 'Preterm payment weeks require "Born Live Preterm" = Yes.',
    errPretermKitNoWeeks: 'Preterm KIT hours require at least 1 Preterm Payment Week.',
    errPretermBreachExceeds: 'Preterm KIT breach week cannot exceed Preterm Payment Weeks.',
    errStdBreachExceeds: 'Standard KIT breach week cannot exceed Standard PPL Weeks.',
    errTopUpExceeds: 'Employer top-up weeks cannot exceed Standard PPL Weeks.',
    moreAppsAria: 'All TaiOne WebApps',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  },
  'zh-TW': {
    name: '繁體中文',
    auto: '自動',
    appTitle: '紐西蘭育嬰假津貼 (PPL)',
    regionBadge: 'NZ · 2026/27',
    tabResult: '結果',
    tabInput: '輸入',
    tabDetail: '明細',
    heroLabel: '法定育嬰假津貼總額（稅前 PPL）',
    barStdLabel: '標準 26 週 PPL',
    barPretermLabel: '早產額外 PPL',
    barEmpTopUpLabel: '雇主補差（可選）',
    barKsLabel: 'IRD KiwiSaver',
    kpiWeeklyLabel: '每週稅前 PPL',
    kpiFortnightLabel: '雙週發放（IRD）',
    kpiKsLabel: 'IRD KiwiSaver 配對',
    kpiKitLabel: 'KIT 工時合規',
    compareTitle: '法定給付明細、KIT 與政策拆解',
    traceLabel: '現行規則',
    copySummary: '複製摘要',
    exportCsv: '匯出 CSV',
    printBtn: '列印 A4',
    shareBtn: '分享',
    shareIncludeLabel: '附帶試算情境',
    inputsTitle: '所得、工作測試、早產與 KIT 設定',
    reset: '重設',
    presetEmpCap: '受僱上限 $1,200/週',
    presetPartTime: '兼職受僱 $210/週',
    presetSeLoss: '自僱虧損下限',
    presetPreterm: '早產 6 週 + 第 10 天 KIT',
    ratePeriodLabel: '法定費率期間',
    ratePeriod2026: '2026/27（2026-07-01 起 · 上限 $811.05 · 3.5% KS）',
    ratePeriod2026Q2: '2026-Q2 過渡期（2026-04-01–06-30 · 上限 $788.66 · 3.5% KS）',
    ratePeriod2025: '2025/26（2025-07-01–2026-03-31 · 上限 $788.66 · 3.0% KS）',
    empTypeLabel: '工作身分',
    empEmployee: '受僱員工（無自僱下限）',
    empSelfEmployed: '自僱人士（下限 $239.50 / $235.00）',
    ordPayLabel: '平常週薪（NZ$/週）',
    avgPayLabel: '最高 26 週平均週薪（NZ$/週）',
    se12mLabel: '12 個月營業淨利（NZ$，虧損填負數）',
    se6mLabel: '6 個月營業淨利（NZ$，虧損填負數）',
    weeksWorkedLabel: '前 52 週內符合週數（0–52）',
    avgHoursLabel: '52 週中任 26 週平均每週工時',
    stdWeeksLabel: '標準 PPL 週數（1–26）',
    ksOptInLabel: '可選 IRD KiwiSaver 配對提撥',
    ksYes: '選擇提撥（2026-04-01 起 3.5%／此前 3.0%）',
    ksNo: '不提撥（$0.00）',
    pretermSectionTitle: '早產兒額外給付（§71DA · 最多 13 週）',
    isPretermLabel: '是否為早產兒（≤ 第 252 天／滿 36 週前活產）？',
    pretermNo: '否 — 足月生產',
    pretermYes: '是 — 早產（免除產後 28 天 KIT 禁令）',
    pretermWeeksLabel: '早產額外給付整週數（0–13）',
    kitSectionTitle: 'Keeping in Touch (KIT) 工時（§71CE & §71DB）',
    worked28Label: '產後前 28 天內有無有薪工作？',
    worked28No: '無',
    worked28Yes: '有（早產兒免除；足月則喪失資格）',
    kitAgreedLabel: '是否經勞資雙方合意？',
    kitAgreedYes: '是 — 雙方合意（多雇主合併計算）',
    kitAgreedNo: '否 — 未合意工作（視同復職）',
    pretermKitHoursLabel: '早產期間 KIT 時數（上限 3h × 早產週數）',
    pretermBreachWeekLabel: '早產 KIT 違規起始週（整週情境估算）',
    stdKitHoursLabel: '標準 PPL KIT 時數（上限 64h）',
    stdBreachWeekLabel: '標準 KIT 違規起始週（整週情境估算）',
    topUpSectionTitle: '雇主補差政策（可選 · 非法定）',
    topUpWeeksLabel: '雇主補差週數（0–26）',
    topUpPctLabel: '目標週薪比例（0–100%）',
    legalNote: '本試算為稅前法定 PPL（需課 PAYE 所得稅與學貸 SL，依 ACC Act 2001 §11(1)(aa) 免扣 ACC 費率）。KIT 違規扣減為整週情境估算（IRD 實際按復職日計算）。雇主補差屬非法定政策。',
    lawReviewText: '紐西蘭 2026/27 PPL（2026-07-01 起上限 $811.05/週、自僱下限 $239.50/週；2026-04-01 起 IRD KiwiSaver 3.5%）。請於 ird.govt.nz 確認最新費率。',
    storageRecoveryMsg: '已儲存資料格式過舊或損毀，已切換回安全預設值。',
    storageRecoverBtn: '重設已儲存資料',
    storageConflictMsg: '另一個分頁已更新本機儲存設定。本分頁已切回僅限記憶體模式，不會刪除較新分頁的資料。',
    storageDismissBtn: '關閉提示',
    errorRecovery: '發生未預期錯誤，請重設輸入或重新整理。',
    helpTitle: '說明、官方法源與隱私設定',
    sourcesHeading: '紐西蘭一次官方法源',
    sourcesBody: 'Parental Leave and Employment Protection Act 1987（§2BA(4)–(6)、§71CA–71CB、§71CE、§71DA–71DB、§71L(1)(a)、§71M(1)–(1A)(b)(ii)、§71N(4)）；Accident Compensation Act 2001 §11(1)(aa)；IRD 與 Employment NZ 官方公告。',
    assumptionsHeading: '法規規則與揭露',
    assumptionsBody: '自僱營業淨利接受負數虧損並適用下限（$239.50 / $235.00）；受僱無下限。早產兒免除產後 28 天 KIT 禁令，且早產 KIT 超時僅扣剩餘早產週數、完整保留標準 26 週 PPL。',
    saveLocalLabel: '在此裝置保存輸入（預設關閉）',
    saveLocalBtn: '在此裝置保存',
    clearSavedBtn: '清除已保存資料',
    updates: '更新與離線',
    updateBtn: '檢查更新',
    browserUpdates: '連線時自動檢查更新。',
    downloadOffline: '下載離線 HTML',
    downloadHelp: '下載單檔離線版 HTML，無網路亦可使用。',
    copied: '已複製摘要',
    csvDownloaded: '已匯出 CSV',
    shareCopied: '已複製連結',
    shareFailed: '複製失敗',
    toastReset: '已重設為預設情境',
    toastSavedClear: '已清除本機資料',
    undoBtn: '復原',
    statusEligible: '符合 PPL 資格',
    statusBreach: 'KIT 違規（整週估算）',
    statusIneligible: '未達工作測試',
    statusInvalid: '請檢查輸入',
    errInvalidInput: '請檢查標示的輸入欄位 — 已撤回估算結果。',
    errInvalidHash: '網址情境參數無效，請修改任一欄位或點選重設。',
    errCorruptStorage: '本機儲存資料無法讀取，請點選「重設已儲存資料」。',
    errPretermNoBirth: '填寫早產額外週數時，必須將「是否為早產兒」設為「是」。',
    errPretermKitNoWeeks: '填寫早產 KIT 時數前，至少須有 1 週早產額外給付。',
    errPretermBreachExceeds: '早產 KIT 違規起始週不得大於早產給付週數。',
    errStdBreachExceeds: '標準 KIT 違規起始週不得大於標準 PPL 週數。',
    errTopUpExceeds: '雇主補差週數不得大於標準 PPL 週數。',
    moreAppsAria: '所有 TaiOne 應用',
    author: "TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。",
    shareApp: "分享這個 App"
  }
};

function matchLanguage(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const norm = raw.trim().toLowerCase();
  if (norm === 'en' || norm.startsWith('en-')) return 'en';
  if (norm === 'zh-tw' || norm === 'zh-hk' || norm === 'zh-hant' || norm === 'zh') return 'zh-TW';
  return null;
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage };
}
