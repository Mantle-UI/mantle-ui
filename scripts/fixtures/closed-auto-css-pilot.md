# Closed zero-config automatically delivered CSS pilot

This is an isolated technical experiment, not a package proposal, a supported replacement for the full v11 stylesheet, or an exhaustive component audit. It starts at Mantle commit `ec1e1a11428a018dafdb509ca5076d58c626ae21`. Do not push this checkpoint to the shared repository.

## Reproduction

1. Unpack the exact v11 package once as `v11-full/package` and once as `candidate/package` under a temporary lab directory. The tested starting v11 archive SHA256 was `42FD8C58FD30A0131C1B77A339C3EF034FD42627008F5A4573A4ECEDE478B50E`.
2. Unpack npm's Mantle v10.14.1 tarball as `v10-lara/package`. Provide React 19.2.8, ReactDOM, and the package's dependencies as normal ancestor dependencies. The fixtures link the unpacked packages at the normal `@mantle-ui/react` package name, not a Vite alias. On Windows, equivalent temporary self-name junctions beside each unpacked package may be needed because these archives predate package self-reference through a root exports map.
3. Run `node scripts/build-css-prototype.mjs <lab>/candidate/package`; then `node scripts/build-css-prototype-consumers.mjs <lab>` with `MANTLE_TEST_VITE_FROM` set to the external Vite install. The consumer receives no Vite define, plugins, aliases, or manual per-component CSS.
4. Run `node scripts/test-css-prototype-consumers.mjs <lab>` with `MANTLE_TEST_PLAYWRIGHT_FROM` set to a Playwright install. Outputs `browser-chromium.json` and optional alternate-engine reports. To run `test-css-prototype-prepaint.cjs`, copy it to `<lab>/apps/prototype-runtime-base` first so its bare package imports resolve through that app. This precompute test deliberately serves no client JS and cannot establish hydration parity.

## Verified subset

- Browser-specific ESM definitions import CSS at the actual Button and lazy Dialog definitions, avoiding pure export forwarding. Existing CJS sources remain JavaScript only.
- Browser runtime token engine still supports user-supplied preset CSS and the tested token overrides; it does not carry the full default component rule template. The canonical CSS comes from curated blocks documented in the prototype script. Full fallback CSS copies remain accessible in the lab package; published path compatibility is not established by this transformation.
- Eight Chromium static/runtime before-after pairs matched tested settled paints (including Button default, disabled, hover, pressed, keyboard focus, joined InputGroup and SplitButton, unstyled, and portaled RTL Dialog/header/footer). Five static first-render RAF samples also matched. Lazy Dialog CSS requests were observed only after activation even with delayed CSS assets. Runtime-only Button first frame can precede preset CSS in both; it differs until scope settles. The separate explicit server-precomputed token test succeeds under nonce-only inline style CSP in light and dark.
- Closed package SHA256 `AFC3FD35447D483219E4442FAD6F5E2CF0BE6643E1626B4CCA9A8B445B8FBD1E`. Initial gzip with the same React fixture: Aura CSS 156,673 → 123,795 bytes; runtime 154,760 → 113,541 bytes. Same Lara Light subpath fixture: v10.14.1 111,224 bytes, full v11 153,229 bytes, pilot 120,334 bytes. The separately lazy Dialog CSS costs 597 gzip bytes with a direct Button import; the temporary Windows junctions could duplicate one shared stylesheet in root-import builds, showing 1,695 gzip bytes for that chunk.
- Alternative prefix, explicit CSS layering, standard SSR hydration, shadow-style container and complex nested scopes, nonvetted components and presets, unlisted consumer frameworks, or a full explicit barrel are not certified by these tests.

## Release gate

Use a complete reviewed dependency/ownership manifest and keep unreviewed rules as shared, never silently prune based on class regex alone. Resolve stable rule placement across fresh and lazy assets. Verify first paint and aliases with actual installed npm package root and subpaths in Vite, framework browser + SSR builds, and raw Node CJS/ESM. Preserve static CSS URLs and existing `createPresetCss` behavior before any default change. The optional runtime engine, custom scope fallback and static defaults remain separate and must not apply overlapping incompatible rules.
