# Aura token coverage and verification

Verified 2026-10-14 on `aura-token-foundation`. Aura exposes 94 component/shared groups, with 3,527 resolved light tokens and 3,531 resolved dark tokens. The styled suite consumes primitive, semantic and component tokens through the Aura CSS bridge. The actual documentation audit remains open; the checkpoints below cover the reported AutoComplete, Calendar, CascadeSelect, Checkbox, ColorPicker, Dropdown and shared invalid-focus cases. This records implementation coverage and concrete regression checks; it does not imply exhaustive testing of every combination of component props, templates and interaction states.

## Component mapping

| Source module         | Token consumers                                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AuraForms.js`        | InputText, InputMask, InputNumber, InputTextarea, InputOtp, Password, AutoComplete, Chips, Mention                                                                          |
| `AuraSelections.js`   | MultiSelect, ListBox, TreeSelect, CascadeSelect, Slider, Rating, Knob, TriStateCheckbox, MultiStateCheckbox, Checkbox, RadioButton, InputSwitch, SelectButton, ToggleButton |
| `AuraSpecialForms.js` | Button, SplitButton, FloatLabel, IconField, InputIcon, Calendar, ColorPicker, FileUpload, Editor                                                                            |
| `AuraOverlays.js`     | Dialog, Sidebar, OverlayPanel, Tooltip, ConfirmPopup, ConfirmDialog, Menu, TieredMenu, ContextMenu, SlideMenu, MobileNav, BlockUI                                           |
| `AuraContainers.js`   | Accordion, Card, Divider, Fieldset, Panel, ScrollPanel, Splitter, TabView, Toolbar                                                                                          |
| `AuraData.js`         | DataTable, TreeTable, DataView, DataScroller, Tree, OrderList, PickList, Paginator, VirtualScroller                                                                         |
| `AuraNavigation.js`   | BreadCrumb, Dock, MegaMenu, Menubar, PanelMenu, Steps, TabMenu                                                                                                              |
| `AuraFeedback.js`     | Badge, Chip, Message, Messages, Toast, ProgressBar, ProgressSpinner, Skeleton, Tag                                                                                          |
| `AuraMedia.js`        | Avatar, AvatarGroup, Carousel, Galleria, Image, Timeline, Inplace, Terminal                                                                                                 |
| `AuraAdvanced.js`     | MeterGroup, OrganizationChart, ScrollTop, SpeedDial, Stepper                                                                                                                |
| `AuraChart.js`        | Chart root plus canvas palette, axes, text, grid, borders and tooltip defaults                                                                                              |
| `Aura.js`             | Dropdown and shared semantic/overlay aliases; merges the modules above                                                                                                      |

The modules replace overlapping foundation groups, so the sum of module entries exceeds the distinct final group count. Structural utilities and data/model components do not need independent visual skins: API, ButtonGroup, Column, ColumnGroup, ComponentBase, CSSTransition, DeferredContent, FocusTrap, Hooks, IconBase/Icons, KeyFilter, MenuItem, OverlayService, Portal, Ripple, Row, SelectItem, StepperPanel, StyleClass, TerminalService, TreeNode and Utils. IconField and InputIcon do have token consumers.

Jest verifies that all new component token leaves are consumed directly or through aliases, that every consumed custom-prefix variable exists, and that both schemes resolve without missing or cyclic references. It also parses provider/static CSS and verifies primitive, semantic and component override recomputation. Real browser tests measure actual painted parts and public interaction paths; they do not add fake component state classes.

## Provider and portal isolation

Each MantleProvider owns its style nodes and component scope. Provider variable sheets do not target global `:root`; the separate imperative `applyPreset` API intentionally supports a document theme. Update provider themes with `MantleContext.setTheme` or replacement `value.theme` configuration. Root and subpath imports share the provider context and imperative Theme state.

All 24 built-in Portal call sites supply actual root refs. An inert template preserves declarative React origin without changing layout. Imperative overlays use current trigger ancestry. The shared hook propagates the originating light/dark state onto portal roots and watches local class changes, system preferences and shadow ancestry. It supports multiple roots and removes its attributes, observers and media listeners on cleanup. It does not clone component roots or change public refs.

| Pattern                         | Adopted consumers                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| Forwarded transition panel refs | AutoComplete, Dropdown, MultiSelect, Calendar, ColorPicker, TreeSelect                       |
| Component-owned refs            | Dialog, Sidebar, MobileNav, CascadeSelect, Password, Toast, BlockUI, Galleria, Image         |
| Imperative trigger ancestry     | Menu, TieredMenu, SlideMenu, ContextMenu, Tooltip, OverlayPanel, ConfirmPopup, ConfirmDialog |
| Direct DOM roots                | DataTable ColumnFilter and drag-selection helper; Calendar touch mask                        |
| Indirect/local paths            | ConfirmDialog delegates to Dialog with its origin; Mention remains self-mounted              |

Regression checks cover differently themed sibling providers, nested providers, body portals, local dark-class toggles, custom prefix and preset replacement, preserved refs, shadow-origin portals, SSR hydration and StrictMode/unmount cleanup. The overlay matrix includes self-mounted Calendar with a body mask, Tooltip retargeting and the originating DataTable drag row.

React 18/19 use server-stable provider IDs. The React 17 path assigns its scope after hydration, keeping the server and first client markup equal. `LegacyTheme.spec.js` exercises the absence of `React.useId`, including unthemed providers, sibling isolation, hydration and portal cleanup; it uses the installed React renderer rather than a separately installed React 17 runtime.

## Canvas and state regressions

Chart reads scoped renderer aliases, preserves explicit caller data/options and imperative instance changes, and updates existing instances when provider tokens, prefix, ancestor dark classes or system preferences change. Default modern CSS colors are normalized through an unattached sRGB canvas before Chart.js uses them, retaining alpha. Tests measure normal and hover pixels for mixed, translucent and display-P3 defaults. Caller-supplied colors retain caller/Chart.js behavior. Async imports and all theme observers are cleaned up.

The dedicated audit fixture reproduces default and direct-template menu painting, translucent backgrounds, nested ordinary Dialog inside ConfirmDialog, footerless Dialog radii with focus sentinels/resizers, Messages/Toast exit margins, Galleria entering/disabled navigator opacity, selected Steps/TabMenu hover, striped TreeTable context selection, and vertical Stepper final-slot spacing. Other state checks cover invalid/focus/disabled precedence, native pointer hover/press, selection states, advanced surfaces and component-specific overrides.

ProgressSpinner keeps its dash/rotation animation while using token color, and explicit passthrough stroke remains effective. Menubar responsive layout remains structural CSS. Disabled MobileNav/Inplace controls and SlideMenu back keyboard access now match their visual state. ScrollTop's public element ref and SpeedDial's sibling mask are covered.

## Earlier foundation checks

| Command/check                                                   | Result                                                                                                                      |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `npm run build:check`                                           | Lint, formatting and generated declaration type check passed                                                                |
| Explicit ESLint/Prettier checks on browser scripts and fixtures | Passed with zero warnings                                                                                                   |
| `node scripts/test-minify-plugin.mjs`                           | Four assertions for CJS/ESM/IIFE ordering, option isolation, global retention and source maps                               |
| `npm run test:check -- --runInBand --coverage=false`            | 39 suites, 370 tests, 145 snapshots passed                                                                                  |
| `npm run test:portal:browser`                                   | 44 Chrome computed-style/lifecycle assertions                                                                               |
| `npm run test:overlay:browser`                                  | 318 Chrome assertions                                                                                                       |
| `npm run test:scoped-tokens:browser`                            | 804 Chrome assertions: provider 369, global 369, nested/composition/options 66                                              |
| `npm run test:theme-regressions:browser`                        | 62 Chrome assertions                                                                                                        |
| `npm run test:ssr:browser`                                      | 14 hydration assertions; no recoverable mismatch                                                                            |
| `npm run test:chart:browser`                                    | 53 assertions including real canvas pixels and OS light/dark/light changes                                                  |
| `npm run test:skin-regressions:browser`                         | 131 assertions against actual React components and selected transitions                                                     |
| `npm run test:skins:browser`                                    | 520 assertions across eight bounded groups                                                                                  |
| Same skin command with `MANTLE_TEST_STATIC_THEME=light`         | 520 assertions                                                                                                              |
| Same skin command with `MANTLE_TEST_STATIC_THEME=dark`          | 520 assertions                                                                                                              |
| `npm run build:lib:windows`                                     | Full production Rollup, Gulp, API and web-types pipeline passed                                                             |
| Local `npm pack` from `dist`                                    | Tarball created for isolated consumption; no publication                                                                    |
| Isolated packed CJS and standalone IIFE consumer                | 24 runtime/SSR/export-identity checks                                                                                       |
| Isolated packed ESM browser consumer                            | 44 portal assertions using mixed root/subpath imports                                                                       |
| Isolated strict TypeScript consumer                             | All 94 styled components at root and subpath entrypoints, plus API/theme/Portal/FocusTrap, passed with `skipLibCheck=false` |
| Isolated packed scoped-token browser consumer                   | 804 assertions; packed independent review fixture also passed 62                                                            |

Skin group totals are containers 41, data 45, navigation 33, feedback 41, media 37, controls 201, advanced 41 and states 81. The default command runs each group in a bounded browser process. Set `MANTLE_TEST_GROUP` to one group for focused reruns. `MANTLE_TEST_REPORT` saves assertion JSON, console output and browser diagnostics; `MANTLE_TEST_BROWSER` selects an installed Chromium executable. Failed runs capture a screenshot.

The final package uses a CommonJS `main`, an ESM `module`, and generated root declarations. Module roots re-export subpackages so mixed imports share contexts and Theme state; the browser IIFE remains standalone. Declaration copying normalizes reference casing for portable package paths. The audit also repaired Portal/KeyFilter declaration coverage and the pre-existing missing FocusTrap declaration. Generated API metadata includes the theme helpers/options and portal bridge. Static Aura CSS in the package is hash-equal to generated public CSS; repeated theme/declaration generation is deterministic. Windows builds use the same Terser engine/options in the build process after repeated worker lifecycle caused native Node crashes; other platforms retain the Rollup Terser plugin. The supported production pipeline passed with this path.

## Limits of the evidence

Jest is jsdom/node coverage; CSS painting is established by the separate installed-Chrome checks. Firefox, WebKit and cross-document portal destinations have not been verified. The regressions exercise representative real component states and audit failures rather than every user template or animation. User-owned markup, inline data/value colors, passthrough styling and explicit Chart.js options can intentionally override theme defaults. Modern `color-mix` requires browser support; canvas fallback behavior is conservative when color normalization is unavailable. The generated static themes retain legacy compatibility CSS before the token bridge. Imperative document theming and provider theming remain separate APIs.

Local evidence is saved under `C:\Develop\codex\2026-10-12\task-2`: Jest/lint/type logs, per-suite browser JSON, production build log, packed consumer source/reports, package inspection and the local tarball. All pre-existing feature edits were preserved. At the user's request, local WIP commit `7d6f7d5ec0f10c372b69af31b0374f4939e224ed` saved the foundation and draft documentation audit. The later AutoComplete/Calendar corrections remain uncommitted. No branch switch, reset, push, PR or publication was performed. The package checks above predate those corrections and do not establish that the current package has been rebuilt.

## Independent review corrections

The five independently reproduced cases are covered by ReviewTheme.spec.js and test:theme-regressions:browser (62 real Chrome assertions). Runtime setTheme survives equivalent inline configurations; real token/option changes replace uncontrolled state, themeRevision explicitly reapplies equivalent inputs, and controlled mode with onThemeChange keeps props authoritative. Color-scheme markers belong to their provider and the closest owned marker wins; nested class-dark providers inside opposite-scheme portals retain their own colors. Structural primereact layers are declared before configurable theme layers, including an initially empty provider followed by a delayed Dialog. definePreset composes consuming CSS with additions, deduplicates repeated strings/callback identities, flattens global/component extend paths and executes CSS callbacks with a prefix-aware dt accessor. Provider/local identifiers encode punctuation injectively and independent server/hydrated roots retain distinct scopes.

Local dt applies a component token group to its real root and internal portal parts. Owned component defaults reset at component roots; per-instance declarations have higher specificity. Composite metadata carries ownership into detached menus while ordinary nested components keep independent defaults. Both schemes are emitted as CSS, so split parts follow their own origin state. Tests cover local Button extensions/callbacks, two Dropdown panels, Dialog/mask and nested ordinary Dialog, InputMask, VirtualScroller, standalone DataView layout controls, composite SplitButton menu, self Dialog, prefix/token replacement/removal, StrictMode cleanup, shadow mirrors/CSP nonce and local SSR/hydration geometry. Types expose dt on styled surfaces, not nonvisual model helpers. Provider custom CSS is confined to Mantle roots and descendants; custom markup should be inside a Mantle container.

A provider registry emits reset rules only for component types it uses and updates owned sheets for delayed mounts, avoiding duplicated unused declarations. Chart jsdom tests parse actual named variable rules rather than assume one declaration per scheme; separate Chrome canvas checks establish painting. After these fixes all eight groups passed in runtime/static light/static dark (520 each), and the final affected data group rerun passed 45 each. Full Jest passed 37 suites/358 tests/145 snapshots; portal 44, overlay 318, hydration 14, chart 53 and audit 131 browser assertions passed. Final evidence is recorded in review-*.json/logs under the existing evidence directory. Brief computer disconnects did not terminate observed commands.

## Second independent review corrections

Every styled public component now inherits the shared `ComponentThemeProps`. The source-derived strict consumer checks all 94 exports at both root and subpath entrypoints, including CSS callback contextual typing, extension tokens and generic components. It exposed missing root exports for ButtonGroup, InputIcon and InputOtp; these are now exported in JS and generated declarations. Nonvisual definition helpers are excluded. `npm run type:check` includes this 188-entrypoint guard; the fresh packed consumer repeats it with `skipLibCheck=false`.

SpeedDial's sibling mask carries its local instance as well as provider scope. MobileNav now captures its own provider context and supplies instance ownership to its multiline Portal. An AST regression audits all 24 built-in Portal call sites, plus the direct DataTable drag-selection bridge. The shared hook can infer an instance from real roots, and global portals track active preset/dark-selector changes even without `dt`.

Imperative `applyPreset` establishes default variables at actual styled component boundaries. Internal PT sections may also be named `root`, so the shared style lifecycle marks true boundaries with `data-mantle-theme-root` when a global preset is active. Each component resets its own token group: ordinary nested and sibling components receive their defaults, nested local instances stay independent, and composite children retain parent groups used for spacing (IconField/InputText/InputIcon). Global variable selectors and consuming rules exclude provider roots and descendants, including ordinary markup carrying a dark class. Providers with omitted theme options keep their own default prefix and system dark mode, independently of active global options. Mounted components acquire these boundaries when a global preset activates and remove them when it is removed; subscribers and owned sheets clean up in StrictMode.

The new browser fixture checks 29 actual overlay/mask/imperative cases in both provider and global modes: local paint, live dark-class changes, custom-prefix and token replacement, root/ref stability, `dt` removal and cleanup. Nested tests reproduce the outer Card leak, check distinct component defaults and internal body tokens, verify same-prefix provider isolation, and exercise runtime activation and dark-selector replacement. `test:scoped-tokens:browser` runs provider, two global batches and nested checks by default; use `MANTLE_TEST_GROUP=provider`, `global` or `nested` to isolate one. Final source and fresh packed ESM runs each passed 804 assertions. The final full suite passed 39 suites/365 tests/145 snapshots; all four 520-assertion skin runs (provider, global, static light and static dark) and the full production package build passed again. Latest evidence uses `audit2-*` files and `packed-consumer-audit2-complete` under the existing evidence directory.

## Custom imperative selector correction

All imperative selectors now receive component boundaries, rather than enabling resets only for `:root`. The rules stay within the selected region and exclude provider subtrees. Each styled root resets its own component group, while composite parent groups remain available to children. Class, ID, attribute, complex descendant/child, comma-list, `:is`, `:where` and component-root selectors are covered with custom prefixes, replacement/removal, local dark descendants, same/different component nesting, independent local instances, composite spacing and outside-region isolation.

The audit also normalized region grouping in consuming CSS and included dark-class descendants inside a custom region. Source and fresh packed ESM selector fixtures each pass 380 Chrome assertions; the existing scope matrix still passes 804 each. Five jsdom tests inspect the generated boundary declarations and cleanup; jsdom cannot evaluate these nested CSS4 selectors, so painting and matching are established by Chrome. Full Jest passes 39 suites/370 tests/145 snapshots. The production pipeline, strict 188-entrypoint packed type consumer and packed runtime checks pass. Latest evidence uses `audit3-*` and `packed-consumer-audit3` in the existing evidence directory.

## Actual docs checkpoint: AutoComplete and Calendar

The five user screenshots were materialized through Library and inspected. The documentation uses static Aura CSS with a provider that has no token preset, so the new audit runs the actual Next app at `/autocomplete/` and `/calendar/`. It selects Aura through the real configurator and switches light/dark through the topbar. The computer-use bridge exposed no usable browser surface; the checks use an isolated installed Chrome profile through CDP, without controlling the user's existing browser.

Icon-only Button labels previously remained invisible flex items, allowing the button gap to offset icons. They now leave flex layout. AutoComplete dropdown controls use one outer border and focus ring, including trigger keyboard focus; single and multiple fields keep their own token overrides. Invalid borders, disabled opacity, component refs and inner corner geometry remain covered. Calendar trigger controls retain square joined corners for both icon positions.

Calendar's dark hover/today/navigation/time backgrounds previously resolved to pale numeric surface colors, while the text stayed white. Component dark overrides now use dark surfaces. Selected day/month/year text uses the primary 950 token, and the complete primary scale includes 800/900/950. Calendar Today/Clear buttons were enabled but inherited low-contrast secondary text colors; dedicated Calendar buttonbar tokens now keep enabled, hover and active states readable.

Current source checks:

| Command/check                                                                          | Result                                                                                                                                   |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build:check`                                                                  | Repository lint, formatting and strict token types passed                                                                                |
| Focused Jest: Theme, SkinTheme, Calendar and Button                                    | 4 suites, 35 tests, 14 snapshots passed; jsdom/token-resolution coverage                                                                 |
| `node scripts/test-docs-controls.mjs` with the running Next docs                       | 122 real Chrome geometry, contrast and interaction assertions in light and dark                                                          |
| `node scripts/test-portal-theming.mjs docs-controls.jsx`                               | 75 real Chrome assertions for custom prefix/local tokens, single/multiple, invalid/disabled, refs, joined corners and StrictMode cleanup |
| Same compound fixture with `MANTLE_TEST_STATIC_THEME=light`, `MANTLE_TEST_GROUP=light` | 38 assertions with static CSS and no provider preset                                                                                     |
| Same compound fixture with `MANTLE_TEST_STATIC_THEME=dark`, `MANTLE_TEST_GROUP=dark`   | 38 assertions with static CSS and no provider preset                                                                                     |
| Explicit ESLint/Prettier for the two new/updated browser scripts                       | Passed                                                                                                                                   |

The live-docs checks cover body-portaled suggestion selection, complete focus borders, default/custom trigger icon centers and heights, normal hover/today/selected/focused dates, selected ranges, min/max disabled dates, buttonbar actions, navigation hover/press/focus, and time hover/press/focus/increment/decrement. Assertions use computed styles and real mouse/keyboard input where the behavior needs it; screenshots wait for popup entry transitions to finish. Text states are checked against a 4.5:1 contrast floor and control icons against 3:1.

Evidence for that first checkpoint is in `docs-batch-live.json` and its PNGs, `docs-batch-compound*.json`, `docs-batch-focused-jest.txt` and `docs-batch-build-check.txt` under the evidence directory. That run logged a Calendar list-key warning, fixed in the next checkpoint. The docs also load the landing-table Lara stylesheet globally, and the topbar dark-toggle icon has separate state wiring to investigate. These are recorded follow-ups, not claims that the entire documentation or component library is finished. No fresh production package build was performed for these source checkpoints.

## Actual docs checkpoint: compound focus, menus and invalid states

The October 14 follow-up preserves the restored AutoComplete and Calendar corrections. Calendar with `showIcon` now uses its existing outer span for one token border and focus ring across input and trigger, including the open-popup focus state. Stable keys on header, navigation, time and other factory slots remove the reproduced missing-key warning without adding DOM wrappers. The key regression renders and navigates eight built-in view configurations.

CascadeSelect uses matching Aura surfaces on its root and nested menus. Legacy list and item paint is cleared so the content owns selection and hover states. Option vertical padding aliases the component label padding, giving root, state and city rows approximately the field height. A custom-prefix browser fixture checks small, default, large and replacement custom padding in both schemes. This uses component tokens; CascadeSelect does not expose a `size` prop.

Checkbox retains its error fill, border, white checkmark and focus outline while checked, unchecked or hovered. Its invalid documentation example stays invalid while toggling. Shared form and selection rules resolve focused borders and rings from each control's error token. Keyboard focus remains visible, valid controls retain their primary indication, and local error colors win over explicitly primary-colored focus overrides. InputNumber and Chips use their public root error token for their internal input/container.

The refreshed `node scripts/test-docs-controls.mjs` run passes 189 Chrome assertions across seven actual documentation pages in light and dark. It includes all three CascadeSelect row heights, compound Calendar focus, persistent Checkbox error states and native/selector error focus. No Calendar missing-key warning is logged. Popup geometry is measured after entry transitions, and fresh navigation waits for the app to restore its saved Aura theme before using the real topbar toggle.

| Focused check                                                         | Result                                                                                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Theme, SkinTheme, PortalTheme, Calendar and CalendarKeys Jest suites  | 5 suites, 28 tests passed; jsdom coverage                                                                                    |
| `node scripts/test-portal-theming.mjs docs-controls.jsx`              | 113 Chrome assertions for local tokens, custom prefix, refs, joined geometry, invalid/disabled states and StrictMode cleanup |
| Compound fixture with static light/dark CSS                           | 57 assertions per scheme                                                                                                     |
| `node scripts/test-portal-theming.mjs invalid-focus.jsx`              | 241 Chrome assertions across 20 invalid/valid control pairs in light and dark with a custom prefix and local error tokens    |
| Invalid-focus fixture with static light/dark CSS                      | 121 assertions per scheme                                                                                                    |
| `node scripts/test-portal-theming.mjs cascade-sizing.jsx`             | 73 Chrome assertions across four token sizes and all three menu levels in both schemes                                       |
| Sizing fixture with static light/dark CSS                             | 10 assertions per scheme                                                                                                     |
| `npm run build:check` and explicit browser-fixture lint/format checks | Passed, including strict root/subpath types for all 94 styled components                                                     |

Evidence is in `docs-batch2-20261014` under the existing local evidence directory. Computed CSS painting and geometry are established by installed Chrome, separately from jsdom tests. The browser fixtures use real component markup and focus plus native pseudo-state forcing, without fabricated component state classes. Owned stylesheet cleanup is checked after StrictMode unmount. Firefox, WebKit and a fresh production package remain unverified for this batch. The installed dependency versions were not refreshed after merging main. The generated root declaration additionally synchronizes the existing `DialogMinimizeEvent` export from main. These fixes were later preserved by the requested local checkpoint `09f47fafe812a051c0fe5bf0d6e7915a745c54b2`; no push or publication was performed.

## Actual docs checkpoint: ColorPicker

The two supplied screenshots and the actual documentation reproduced a collapsed `.p-colorpicker-panel`, measuring only 23px high while its 150px gradient and hue controls were absolutely positioned outside it. The small rectangle was the panel frame, not a second swatch. Inline mode therefore reserved almost no layout height, and the following code example covered its controls. Token CSS now lays the existing content out with flex, a component gap token and controls in normal flow. The panel sizes to those controls; no wrapper or stacking override was added.

The real preview already reflected controlled values in the docs. Its fill remains selected data rather than a theme background. Hue selection now also updates the preview without a change handler. Pointer calculations use the rendered selector and hue dimensions, handles use percentages so resized tokens stay aligned, and mouse/touch coordinates share viewport space. The focused tests cover custom dimensions, hex/rgb/hsb callback values, controlled value/defaultColor replacements, disabled inline behavior, refs and StrictMode cleanup. The browser fixture exposed and fixed an inline inputRef initialization error: there is no preview input in inline mode, so its internal DOM ref must start empty.

| ColorPicker browser check                                            | Result                                                                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/test-docs-colorpicker.mjs` against the actual Next app | 54 Chrome assertions in light/dark: panel bounds, hit testing, card flow, live selection, format model values and preview paint |
| `node scripts/test-portal-theming.mjs colorpicker.jsx`               | 174 provider/local-token assertions, including custom prefix, dimensions, live resize, external values and cleanup              |
| Same ColorPicker fixture with static light/dark themes               | 87 assertions per scheme                                                                                                        |

Selected-color comparisons wait for the native InputText background transition to finish. Evidence and before/after PNGs are in `colorpicker-20261014` under the existing local evidence directory.

## Actual docs checkpoint: Dropdown borders

The two supplied screenshots match the reproduced double frame: the Dropdown root had a 1px border, and its visible `.p-dropdown-label.p-inputtext` had another 1px border, background and 6px radius from generic InputText rules. The empty floating-label example appeared correct because its label was hidden. Selecting a value made the duplicate frame visible there too.

A targeted token-bridge reset makes the outer Dropdown own the frame and focus ring. The label remains transparent and borderless, including editable focus. Padding, font sizing, width and outer valid/error tokens are retained. Actual docs checks cover normal/floating empty and selected labels, menu selection, editable typing, filled/invalid focus and disabled behavior. Provider checks use three semantic padding sizes; static checks use the supported small/default/large classes. Both preserve increasing control heights, custom root tokens, refs and cleanup.

| Dropdown browser check                                            | Result                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------- |
| `node scripts/test-docs-dropdown.mjs` against the actual Next app | 194 Chrome assertions across six variants in light/dark |
| `node scripts/test-portal-theming.mjs dropdown-borders.jsx`       | 586 provider/local-token assertions in light/dark       |
| Same Dropdown fixture with static light/dark themes               | 318 assertions per scheme                               |
| Existing `invalid-focus.jsx` provider fixture                     | 241 assertions across 20 controls still pass            |

Dropdown evidence is in `dropdown-20261014`. The final ColorPicker, Theme, SkinTheme and PortalTheme Jest run passes four suites and 33 tests. Repository lint, formatting and strict root/subpath types pass through `npm run build:check`; explicit lint/format checks also cover the new browser drivers and fixtures. A separate text-only edit changes all four read-only Editor example/source occurrences to `Always bet on Mantle!`. This batch is uncommitted on the existing checkpoint. Chromium establishes painted CSS and layout; Jest covers logic/DOM behavior. Firefox, WebKit, a fresh production package and a dependency refresh remain outside this bounded verification.

## Main integration and ColorPicker opacity

The October ColorPicker and Dropdown checkpoints are preserved in the Aura branch. The current-main integration keeps the released ColorPicker opacity API, including its legacy defaults, while preserving relative pointer coordinates and percentage-based handle positioning for token-sized controls.

In Aura, the optional opacity row participates in the panel layout below the selector and hue slider. Its text and focus outline use the panel color token. Both generated Aura stylesheets include the same rules as the provider CSS bridge. Legacy themes retain their existing panel layout.

Run `npm run test:colorpicker:browser` with `MANTLE_TEST_THEME=aura-light-emerald` or `aura-dark-emerald` to reproduce the opacity, panel containment, keyboard, and contrast checks in Chromium.

## Low-level appearance overrides

Aura's component and instance tokens cover visual details beyond the skin itself. Shared `semantic.border` defaults control common strokes and table gridlines. Input fields can override their own border width, style, or placeholder opacity; button variants can override their backgrounds and borders; and popup and ColorPicker tokens expose arrow geometry and opacity-control appearance. Existing light, dark, and legacy defaults are retained.

For example, override `components.overlaypanel.arrow.size` in a preset for every OverlayPanel, or pass `dt={{ arrow: { size: '12px', outerSize: '14px' } }}` to one OverlayPanel. Its arrow receives the override even when the panel is rendered into the document body. The browser fixture `node scripts/test-portal-theming.mjs appearance-tokens.jsx` checks the provider and can be run with `MANTLE_TEST_STATIC_THEME=light` or `dark` to check the static defaults.

The compatibility stylesheet still supplies legacy and structural rules. Component state, positioning logic, and selected data values are not design tokens. To introduce a new visual choice without modifying Mantle, use `extend` for the value and `css` with the prefix-aware `dt()` helper to consume it; this also works with a scoped component override.
