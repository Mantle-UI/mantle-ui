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

## Regenerate the audit inputs

The versioned tools in `scripts/fixtures/css-pilot-audits/` do not require
pre-existing temporary reports. Using the source checkout's normal dependency
installation and the exact unpacked full package, run:

```text
node scripts/fixtures/css-pilot-audits/check-appearance-ownership.mjs "$SOURCE" --full "--package-css=$FULL/themes/components.css" > canonical-audit.json
node scripts/fixtures/css-pilot-audits/audit-form-ownership.mjs "$SOURCE" canonical-audit.json > form-audit.json
node scripts/build-expanded-css-prototype.mjs "$EXPANDED" canonical-audit.json form-audit.json
node scripts/generate-compatible-css-package-draft.mjs "$EXPANDED" --expanded-static-assets
```

JSON byte hashes can differ with checkout dependency versions or shell newline
serialization; generate the base and form audit together so their exact link
is preserved. The canonical CSS build ID, per-record source hashes and
expanded record mapping must stay identical. The archived full input tarball
is still required because the package comparison starts with real built
artifacts, not source aliases.

## Button-only and framework economics

- Conservative expanded static pack on the same real stock Vite Button-only +
  unused lazy Dialog fixture: full **156,674 B** → **151,640 B** initial gzip
  (−3.21%). The more aggressive sealed Button/Dialog-only experiment achieved
  **123,796 B** (−21%), but did not cover all consumers and is not the expanded
  package. On the mixed consumer the expanded saving was only **−1.13%**.
- Stock Next App Router 16.3.3 production, with the separate narrower closed
  package: safe full root initial CSS **64.8 kB gzip**, closed named-root
  **32.2 kB**, closed direct Button **31.8 kB**. All three painted with JS off.
  The closed named-root CSS nevertheless carried unused Dialog-only rules;
  direct Button's initial CSS did not. This confirms root compatibility, not
  whole-library CSS tree-shaking in Next.
- Retaining canonical eager CSS guarantees the currently supported relative
  order in the demonstrated authored-override scenario. Do not select lazy CSS
  as a default on these results.

