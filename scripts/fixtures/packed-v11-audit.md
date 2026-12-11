# Local v11 packed-theme audit

These are Chromium consumer tests. Run them against an extracted **candidate npm archive**, not a source alias, to exercise the public package entries. The package folder must be resolvable alongside installed peer dependencies. On Windows, the default Chromium path is Chrome or Edge. Set `MANTLE_TEST_BROWSER` to use a different installed executable.

The separate [remaining-state audit](packed-v11-remaining-states.md) records what each component already passed, the exact case to reopen, and which supported cases have not been verified.

## Setup

```powershell
$env:MANTLE_TEST_VITE_FROM = 'C:\path\to\browser-test-consumer'
$env:MANTLE_TEST_OUTPUT = 'C:\path\to\case-results.json'
node scripts/test-v11-packed-selectors.mjs 'C:\path\to\node_modules\@mantle-ui\react'
```

`MANTLE_TEST_VITE_FROM` must resolve `vite`, `playwright-core`, `react`, and `react-dom`. Only loopback servers are opened. FileUpload uploads deterministic fixture data to the local fixture, never to an outside service.

The shared harness runs Aura in static CSS and explicitly tokenized modes, each with light and dark browser preferences. Set `MANTLE_TEST_THEMES` to a comma-separated list of packaged preset slugs to replay the same cases with fixed themes. To avoid testing the same fixed theme twice, set `MANTLE_TEST_FIXED_SCHEME_ONCE=1`; adaptive Aura still runs in both browser schemes. Named runtimes load the named preset export and its companion font CSS when shipped. Tests check that the selected theme is active. Reports list the exact preset, scheme, mode and exercised states.

Run the production bundle check, CSS/browser matrix, and docs interaction ledger separately. Passing any one of these suites is **not** proof of every supported state, visual equivalence to every legacy Sass stylesheet, or a release sign-off.

## Available packed fixtures

- `test-v11-packed-hydration.mjs`: no-DOM Node render, explicit precomputed CSS before hydration, independent scopes, hydrated portals, token/scheme changes and cleanup.
- `test-v11-packed-detachable-static.mjs`: native popout loads cloned Lara light/dark CSS; exact Dialog and nested Dropdown paint, live stylesheet swap, reattach and unsaved draft, no runtime provider.
- `test-v11-packed-datatable.mjs`: invalid/valid/canceled editing, persisted sort restored on remount, frozen rows/columns, controlled lazy paging and loading.
- `test-v11-packed-fileupload.mjs`: default drop geometry, size validation, file drop states, native upload progress and success/error callbacks, custom upload.
- `test-v11-packed-selectors.mjs`: AutoComplete async filtering, force selection and empty result; Dropdown and MultiSelect select/disable/Escape/focus/reset behavior.
- `test-v11-packed-media.mjs`: Gallery stays visible, autoplay, circular navigation, fullscreen and cleanup, Carousel commands.
- `test-v11-packed-calendar.mjs`: disabled/bounded dates, range, invalid input modes, time-only keyboard and popup focus.
- `test-v11-packed-calendar-spacing.mjs`: desktop and compact grid cell padding (including the 769px boundary, Fluent Light and Nova/Rhea variants).
- `test-v11-packed-calendar-multimonth.mjs`: two-month range across the local DST transition and year boundary.
- `test-v11-packed-treeselect.mjs`: selection propagation, partial state, filter and keyboard, asynchronous expansion.
- `test-v11-packed-menus.mjs`: grouped Menu and multi-level TieredMenu navigation, pointer/keyboard and popup focus.
- `test-v11-packed-confirmation.mjs`: confirmation portals, button callbacks, default and restored focus, separately reports focused Escape.
- `test-v11-packed-virtual-scroller.mjs`: horizontal/vertical/grid ranges and lazy loading.
- `test-v11-packed-virtual-delay.mjs`: independent delayed vs zero-delay stepped ranges, an internal-loader case, and a DataTable-controlled loader. Set `MANTLE_TEST_SCROLL_DEBOUNCE_BASELINE=1` to capture the old failures without treating them as passes.
- `test-v11-packed-confirm-popup-dismissal.mjs`: default and explicit independent Escape/outside-click options declaratively and via the queue, single hide callback, and focus restoration. Set `MANTLE_TEST_CONFIRM_DISMISSAL_BASELINE=1` to capture the old failures.

- Buttons: all severity rest, hover, pressed, quiet variants, keyboard focus/activation, disabled/loading, icon and size.
- Form controls: Checkbox and InputSwitch, InputText/InputNumber/InputMask, scoped InputGroup, and a separate global-versus-nested InputGroup test.
- Tabs/Accordion: disabled behavior, controlled changes, draft retention, close veto and single/multiple disclosures.
- Compound overlays: SplitButton join and commands, SpeedDial circle and actions, nested modal focus and Escape.
- OrderList/PickList/TreeTable: reordered/filtered items, two-way transfer and delayed tree expansion.
- `test-v11-packed-mobile-nav.mjs`: narrow viewport, nested and automatic disclosure, trailing-arrow geometry, keyboard focus and cleanup.
- `test-v11-packed-collection-controls.mjs`: DataView layout, incremental lazy DataScroller via public load, Paginator boundaries and change of page size.
- `test-v11-packed-additional-overlays.mjs`: modal/modeless Sidebar, OverlayPanel placement and real document scrolling, and keyboard/pointer image preview.
- `test-v11-packed-mega-menu.mjs`: grouped menu items, disabled options, custom template CTA ripple is clipped to its hover shape, keyboard and mobile navigation.
- `test-v11-packed-extended-form-controls.mjs`: actual SelectButton/ToggleButton hover and pointer/keyboard paths, Rating select/reset, Slider range, multiline resize, and Password reveal with keyboard and pointer.
- `test-v11-packed-numeric-and-choices.mjs`: OTP, native radio groups, tri-state and multi-state checkboxes, and Knob keyboard behavior.
- `test-v11-packed-tree-and-workflows.mjs`: nested CascadeSelect, Tree checkbox and strict filter, vertical linear Stepper, and disabled/controlled Steps.

- `test-v11-packed-datatable-advanced.mjs`: frozen columns, row editing through a body-portaled Dropdown, virtual remount, state restore, drag and grouping.
- `test-v11-packed-advanced-dialog.mjs`: controlled minimization/maximization, real detach and attach, nested owner-document Dialog/Dropdown, focus and draft retention.
- `test-v11-packed-selector-advanced.mjs`: grouped, editable and filtered keyboard/pointer paths, caps and disabled-option baseline.
- `test-v11-packed-fileupload-lifecycle.mjs`: real loopback async completion/failure/cancellation, custom AbortController, limits and inherited error/ARIA status.
- `test-v11-packed-lazy-tree-advanced.mjs`: asynchronous lazy expansion, reopen/cache, keyboard selection, and frozen-pane vertical alignment.
- `test-v11-packed-virtual-scroller-advanced.mjs`: actual wheel burst, controlled loader, append-only, resize and inherited RTL/backwards defects.
- `test-v11-packed-media-advanced.mjs`: responsive widths, real swipe, indicator/autoplay lifecycle and inherited fullscreen cleanup.

## Inherited open observations, not passes

- **FileUpload error badge:** A loopback HTTP 422 calls `onError`, but its uploaded row appears with a green “Completed” badge. A failed response must not look successful. The browser case records actual and expected separately from verified callback/progress.
- **FileUpload accessibility:** Native Upload and Cancel buttons are visible but `aria-hidden=true`. The buttons should be exposed with accessible names and roles.
- **VirtualScroller direct id:** The direct `id` prop is omitted from the root even though `pt.root.id` works. Reproduced against packed v10 and not changed by the debounce/loader fix.
- **Galleria fullscreen semantics:** Closing removes the dialog content and releases page scroll and pointer interaction, but the empty wrapper retains its dialog role and `aria-modal=true`, as on the old source. Correct naming/exposure on close remains independently open.

- **TabView disabled roving focus:** ArrowRight focuses the disabled header, although activation is blocked. A second press reaches the next enabled item. Reproduced in both packed v10 and v11; the Accordion keyboard correctly skips disabled headers.
- **Sidebar simultaneous option reset:** Closing a controlled Sidebar and clearing `blockScroll` in the same update leaves the body locked. Keeping the value stable until after close releases it. Reproduced against packed v10 and v11 with `MANTLE_TEST_SIDEBAR_CLEAR_OPTIONS=1`.
- **OverlayPanel first outside click:** After a click inside the popup, the first valid outside click leaves a dismissable panel open; the second closes. Reproduced against packed v10 and v11; use `MANTLE_TEST_PANEL_OUTSIDE_ONLY=1` to limit the comparison to that case.

- **Slider range Home:** The lower handle turns `[4, 10]` into `[NaN, 10]` instead of resetting to the minimum. Reproduced against packed v10 and v11; set `MANTLE_TEST_SLIDER_HOME_ONLY=1` for comparison.
- **CascadeSelect focus and semantics:** The public docs describe a combobox, but the package exposes a button. Space opens while focus stays on the trigger; Escape closes only after ArrowDown focuses the list. Reproduced against packed v10 and v11; set `MANTLE_TEST_CASCADE_ONLY=1` for comparison.

Do not treat those behaviors as v11 theme regressions or change their public semantics incidentally in a styling fix.
