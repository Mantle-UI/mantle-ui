# Expanded Mantle CSS packaging experiment

Not a default shipping path. This isolated package experiment preserves every
record from the exact published candidate CSS, and leaves original full static
paths plus runtime JS/engine definitions available. No Vite app configuration,
component stylesheet imports, or compilation flags are required.

## Reproduction and bounded scope

- Original exact extracted v11 candidate SHA `42FD8C58FD30A0131C1B77A339C3EF034FD42627008F5A4573A4ECEDE478B50E`.
- Ownership audit uses policy `mantle-appearance-ownership-audit-1` and canonical build ID `3ddfc98f2a5ae67109a1f4392f90c0488a07f59e5ec7a0fce3c38c77c0990254`. Exact independent form audit SHA `EC91D3519C1ECE43D97EBD3826A812E4F888E4E9DB7A9794AE38CDD5859C2752`. Supply these original audit JSONs to `build-expanded-css-prototype.mjs`, then use `generate-compatible-css-package-draft.mjs <isolated-package> --expanded-static-assets` and pack. The activation flag affects this experiment's package generator, not the consumer.
- Expanded packed SHA `817EAD30CE366A7162A343AA1D2377DFE09C79378588C5EF8A5721144956DDB6`. Eight test paths automatically load CSS: AutoComplete, Calendar, DataTable, InputMask, InputNumber, InputOtp, InputTextarea, and RadioButton. 257 single-owner reviewed-candidate records are moved; 1,581 others stay shared in original relative order, including globally scoped, ambiguous, mixed, and whole conditional wrappers. InputGroup, raw FloatLabel, generic Button/ButtonGroup, Checkbox and InputText are shared. Calendar's mobile padding and earlier equally specific base declarations remain together. Concatenating the exact emitted record slices in original ordinal order reconstructs all 1,838 records byte for byte.
- Fixtures: direct CLI installed candidate under `apps/installed-mixed-expanded`, full v11 under `apps/installed-mixed-full`, same Vite 8.4.1 + React 19.2.8 dependency versions; run `test-expanded-css-consumer.mjs <lab>` with documented Vite/Playwright dependency roots and `MANTLE_TEST_BROWSER_ENGINE`. `test-expanded-css-eager-order.mjs` tests the counterexample with an eager Calendar import, using `MANTLE_PILOT_EAGER_ORDER=before|after`.

## Actual outcomes

- Mixed DataTable + InputGroup/Dropdown/InputNumber/Textarea + lazy Calendar:
  initial gzip JS+CSS full **239,460 B** → experimental **236,755 B** (−2,705 B, −1.13%). Lazy Calendar includes **1,246 B gzip** CSS separate from initial. No touch to legacy runtime architecture.
- 12/12 settled ordinary pairs match in Chromium, Firefox and WebKit across
  light/dark, LTR/RTL, 550 px/880 px widths. Tests used real table row selection,
  amount and dropdown actions, lazy calendar, portal/open/dismiss, and recorded
  calculated paint, focus and geometry. No browser JS errors.
- Author override changed in **3/3** engines when lazy Calendar CSS is inserted after authored CSS. The equally specific custom selected-day color won in the full v11 build but lost to the dynamically linked Calendar rules. Real eager controls (both source import order variants in Chromium) restore the original author behavior. This is a general CSS insertion-order obstacle, not a component selector ownership bug. Do not waive it by keeping only these three properties eager.
- Separately, the sealed Button-family pack SHA `88FB9ACB685F3E74645FCEAF5BBC5A982EFD719B825716F244060D99B440AF3E` passed the 8-case cold SelectButton/late actual Button fixture where the previous closed pack failed. Shared styles now load from SelectButton's actual ESM definition, not an eager Button JS import. Scoped runtime alternate prefix/layer, unstyled author markup and package-wide fallback remain separate compatibility gates.
- `measure-unused-appearance-families.mjs` labels exact, positively anchored CSS records from absent media/uploader/chart/overlay/navigation/tree families in the 1,581 shared records. It identifies 658 rules / 187,156 raw bytes taken together, representing 13,043 incremental source gzip bytes out of 34,369 shared CSS gzip. It does **not** make those bytes mover-approved; after the actual author precedence failure the safe default permits zero further lazy relocation without a different contract/ordering mechanism.

## Decision

Keep full CSS and the original runtime as defaults. The initial result confirms
automatic conditional CSS is possible for bounded opt-in cases and can help
minimal consumers. With broader mixed usage the conservative gain is modest,
and unconditional lazy CSS has a confirmed compatibility regression. Require
author cascade, scoped fallbacks, first paint and full library parity before
changing defaults.
