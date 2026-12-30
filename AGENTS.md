# `nz-parental-pay` — Project Agent Rules

- **Model / Region**: `M05` (L2) · `NZ` (`Pacific/Auckland`), `calculator-kit v1.1.0`.
- **Truth-First**: All statutory rates and rules are pinned in `docs/LAW-SPEC.md` (`R0-VERIFIED`). Never modify statutory calculation rules without first updating `docs/LAW-SPEC.md` through the Change Verification Gate.
- **Single Source of Truth**: `tools/calculator-kit/descriptor.json` and `calc-descriptor.js` must remain identical.
- **Privacy**: Strict `storage: "optIn"` (0 `localStorage` writes before opt-in, including language switch). Never delete `.state.v2.lock`.
- **Verification**: Run `node --test tools/verify.mjs`, `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs nz-parental-pay --smoke --require-law-spec`, `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\nz-parental-pay --strict`, and `node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs nz-parental-pay --require-r0-verified`.
