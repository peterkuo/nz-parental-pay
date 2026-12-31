# HANDOFF — `nz-parental-pay`

- **Status**: Live on GitHub Pages (`v003`), `sw.js` upgraded to dual-cache `webapp-kit/template/sw.js` isolation (`manual` / `browser`).
- **Law Spec**: `docs/LAW-SPEC.md` (`R0-VERIFIED`, 8 official primary sources, 10 independent hand-calculated spot checks, 0 errors/warnings).
- **GH Publish Status**: Live at `https://peterkuo.github.io/nz-parental-pay/` (pushed to `origin/main`, queued via `publish-app.mjs nz-parental-pay --sync --queue`).

## 2026-12-30 — Codex R2 PASS (98/100, 0 P0 / 0 P1)
- Codex Session: `01a2c741-f1d6-79e3-9eab-237f39371da6`
- Verdict: **R2-PASS (98/100, 0 P0 / 0 P1)** — `check-law-spec --require-r0-verified` PASS (8 sources, 10 spot checks), `stability-lint --strict` 0/0, `verify.mjs` 5/5, 28/28 Independent Oracles, 15 R230 probes, 8/8 smoke.
- Release Status: Ready for GH Publisher single-line queue (`tools/directory-names.json` verified, local commit on main, catalog registered, lock released).

## 2027-01-01 — P0 `sw.js` 404 Fix & Dual-Cache Alignment (`v003`)
- Background: `v002` CI run `52984475242` failed due to missing `sw.js` (404), swapped `downloadCsvSnapshot` argument order, and `<44px` mobile tap targets (`#share`, `#help`, `#shareIncludeScenarioBtn`).
- Prior commit `e44d018` (`v003`, pushed & Pages-deployed, CI run `53033323192` green) restored a single-cache `sw.js` (HTTP 200), fixed `downloadCsvSnapshot(buildCsvRows(), csvFilename)`, enlarged mobile tap targets to 44px, and rebuilt `offline.html` (without archiving `history/v002.html`).
- Follow-up fix (this commit): Replaced the single-cache `importScripts('./version.js')` `sw.js` with canonical `webapp-kit/template/sw.js` (dual-cache `webapp:<scope>:manual` / `webapp:<scope>:browser` isolation, atomic `cache.addAll` with `cache:'reload'`, `?__assets=` subresource tagging, `from=webApps` support, full 18-file asset list including `calc-kit.js`, `calc-descriptor.js`, `calc.js`). `offline.html` verified exact match with `tools/offline.mjs`.
- Note: `tools/test-profile.json` still reports `scope-unconfirmed` / `version-mismatch` (info only, non-blocking). Single-cache `sw.js` pattern observed in sibling NZ calc-kit apps (`nz-accommodation-js`, `nz-kiwi-topup`, `nz-pie-fif-tax`, `nz-public-holiday`, `nz-ruc-distance`) is reported via `audit.mjs submit`.
