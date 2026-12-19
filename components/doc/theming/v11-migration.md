
# Mantle v11 theming migration

The default styled setup imports a generated CSS file, without a preset or theming engine:

```
import '@mantle-ui/react/themes/aura.css';
import { Button } from '@mantle-ui/react/button';
```

Aura follows the OS color scheme. A named variant such as `lara-light-blue.css` has a fixed scheme. Each of the 58 previously shipped CSS names has a corresponding generated CSS file and runtime preset, plus an alias at the previous `resources/themes/<name>/theme.css` path. The alias points to the generated stylesheet, not the legacy v10 rule set.

For runtime changes, import `Aura` and helpers from `@mantle-ui/react/themes`. Other variants have dedicated entries, for example:

```
import { LunaAmber } from '@mantle-ui/react/themes/luna-amber';
import { MantleProvider } from '@mantle-ui/react/api';

export function Root({ children }) {
    return <MantleProvider value={{ theme: { preset: LunaAmber } }}>{children}</MantleProvider>;
}
```

- Remove the old `__MANTLE_UI_RUNTIME_APPEARANCE__` flag. Imports determine whether the optional runtime is included.
- Keep one styling path for the same components. Static CSS already includes the preset's values, and does not use a provider preset or runtime `dt`.
- Existing runtime API imports move from the package root to `/themes`; type-only imports remain available from the root. Without a runtime import, configuring a provider preset reports a clear error.
- Load `themes/<name>.fonts.css` with a runtime preset if its matching web fonts are needed. Static imports already load these assets. When serving files without a bundler, preserve the relative `themes/` and `resources/` paths.
- For SSR, deliver the static stylesheet before first paint or render `createPresetCss` on the server for the selected runtime preset. Do not rely on a client effect alone for first-paint styling.
- The standalone CDN bundle can use static CSS, or load its optional `themes/themes.min.js` after the main MantleUI script for runtime Aura. Individually importable fixed variants are available through package entry points.
- `unstyled` continues to suppress Mantle's styled appearance; do not load a static theme if you want no default styling.

## Component class names

Mantle's own selectors now use the `mantle-*` namespace. Built-in class names
also retain their `p-*` aliases in rendered HTML so that existing application
CSS overrides still match. For example, a selected MultiSelect chip renders
`mantle-multi-select-token` alongside `p-multiselect-token`. Use the new
classes for new selectors. The `--mantle-*` design tokens and `data-pc-*`
attributes are unchanged. The old names for markup helpers such as
`p-float-label`, `p-input-filled` and `p-fluid` also still work when used
directly in application markup.

## Optional: migrate PrimeReact imports

If you're moving an app from PrimeReact, install the Mantle version you want to use, then preview the import changes from the app's root:

```sh
npx --no-install mantleui migrate --dir . --dry-run
```

Run the same command without `--dry-run` to apply the changes, then review the diff. The command rewrites JavaScript, TypeScript, and CSS imports; it does not change your dependencies or cascade layer order. If your app already uses Mantle, you don't need this command to adopt v11 theming.

## Cascade layers with static CSS

If your Tailwind setup imports the theme with `layer(primereact)`, keep one theme import and put app overrides in a later layer:

```css
@layer tailwind-base, primereact, tailwind-utilities, app-overrides;
@import '@mantle-ui/react/themes/lara-light-blue.css' layer(primereact);

@layer app-overrides {
    :root {
        --mantle-button-root-border-radius: 0.5rem;
    }
}
```

The old v10 stylesheet nested its component rules inside the import layer. The generated v11 stylesheet does not, so an equal-specificity override in the same layer can now lose if it loads before the theme. A later app layer avoids relying on that order. The legacy theme path continues to resolve, but it does not restore v10 cascade behavior.

## Validation

- `npm run test:legacy-themes` verifies the 56 legacy variants, deterministic generation, fixed schemes, source font paths and custom preset overrides. `node scripts/test-legacy-presets.mjs --browser` adds the Chromium comparison against v10 with Playwright available through `MANTLE_TEST_PLAYWRIGHT_FROM`.
- `node scripts/check-v11-packaged-presets.mjs <installed-v11-package> <v10-package>` verifies the actual packed variants, type declarations, CSS and assets. The installed v11 path should be the library's real `node_modules/@mantle-ui/react` directory.
- `node scripts/test-v11-theme-browser.mjs <installed-v11-package>` uses Vite and Playwright installed in a consumer directory referenced by `MANTLE_TEST_VITE_FROM`.
- `node scripts/check-v11-theme-bundles.mjs <v10-package> <installed-v11-package>` measures initial and lazy JS and CSS separately. The v10 sample uses the merged v10 optional build flag for its static mode and the normal runtime for its runtime mode.

Browser comparisons cover Button (including focused styling), InputText and key Dialog surfaces across the full variant inventory. Legacy declarations that cannot be mapped confidently to reusable tokens use the common v11 rules. The comparison is not a guarantee of pixel parity for every state of every Mantle component, and custom CSS should be tested before upgrading.

The `aura-button-dialog.css` asset is an experimental, deliberately limited component set used to compare full CSS against a small static app. It is not a general-purpose theme.


### Packed consumer result

Vite 8.4.1, identical Button + MantleProvider app with a lazy Dialog, with React dependencies externalized. Sizes are bytes (minified / gzip, summed per served asset). The static v10 row uses the light sheet; v11's Aura CSS contains both schemes. The runtime rows exercise imperative preset application and include the appearance as JS. The lazy Dialog sizes are excluded from the initial column.

| Setup | Initial JS | Initial CSS | Initial JS + CSS | With lazy Dialog |
| --- | ---: | ---: | ---: | ---: |
| v10 static with build flag | 129,586 / 37,055 | 758,303 / 72,387 | 887,889 / 109,442 | 932,516 / 122,695 |
| v11 static, full Aura | 117,770 / 33,838 | 667,331 / 62,229 | 785,101 / 96,067 | 829,728 / 109,320 |
| v11 static, experimental component set | 117,770 / 33,838 | 82,181 / 9,169 | 199,951 / 43,007 | 244,578 / 56,260 |
| v10 runtime Aura | 326,231 / 98,604 | 0 / 0 | 326,231 / 98,604 | 378,645 / 112,805 |
| v11 runtime Aura | 270,294 / 93,488 | 0 / 0 | 270,294 / 93,488 | 314,927 / 106,743 |

The packed static v11 graphs contain no theming engine or runtime skin fragments, including lazy chunks. The Luna Amber runtime fixture includes only that named legacy delta. No real application payload estimate is implied.
