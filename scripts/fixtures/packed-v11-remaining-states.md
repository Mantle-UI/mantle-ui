# v11 packed browser state audit

**Gate open.** We exercised at least one focused packed-browser journey in each of the 95 groups below. A component entry is not an exhaustive API certification. The unverified list records specific supported cases still needing proof; additional combinations and browser engines remain unproven.

## Reading the coverage

| Evidence                          | Covered                                                                                                                                                                                                                                                                                                        | Does not establish                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Available examples                | 563 docs examples and a fixture entry for each of the 95 audited component groups.                                                                                                                                                                                                                             | An example exists, not that every option/state in it was exercised.                                                              |
| Exact packed interaction evidence | Unless a fixture says otherwise, adaptive Aura in light and dark with static CSS and opt-in runtime presets. A named-preset sweep (120 sessions) covers only the specific scenario named in its entry. Pack fixtures record actual keyboard, pointer, application-driven and portal interactions where listed. | A complete state cross-product, native touch, assistive-technology operation, or behavior beyond the recorded browser and input. |
| Complementary appearance evidence | Computed paint matrix and selected forced-colors screenshots.                                                                                                                                                                                                                                                  | Complete contrast, focus and visual appearance across all input modalities and browser/OS palettes.                              |

**Pending release coverage:** Follow each component's Unverified list and the remaining issue list below. CSS and runtime coverage on named themes is not automatically inherited from Aura; support across Firefox/WebKit, native touch, screen readers and application-provided templates/overrides remains separate pending work unless a fixture explicitly records it.

See the [acceptance matrix](packed-v11-acceptance-matrix.md) for the latest exact-package preset and browser denominators and the family-level release checklist.

## By component

### accordion

- Verified: Accordion keyboard skips disabled, distinguishes single and multi opening, and closes via Enter. (16 browser sessions; [test-v11-packed-tabs-accordion.mjs](../test-v11-packed-tabs-accordion.mjs).)
- Unverified: header action templates, nested group transitions and keyboard Home/End.

### autocomplete

- Verified: minimum query length and delayed completion; async suggestions in body portal; ArrowDown/Enter selection; empty message and forceSelection invalid value clear on blur. (All 59 presets; [test-v11-packed-selectors.mjs](../test-v11-packed-selectors.mjs).)
- Additional verified: Multiple cap, duplicate handling, keyboard and pointer chip removal, per-item selection and popup keyboard dismissal. (12 additional exact Chromium sessions; [test-v11-packed-selector-advanced.mjs](../test-v11-packed-selector-advanced.mjs).)
- Unverified: Virtualized/lazy suggestion focus, asynchronous cancellation races, empty versus current dropdown click query.

### avatar

- Verified: Avatar image and alt text, circle versus square, large versus default markup. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: icon, image failure fallback, RTL and click callbacks.

### avatargroup

- Verified: AvatarGroup explicit overlap via real element coordinates. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: raw custom children, multiple sizes and RTL overlap.

### badge

- Verified: Badge six severity variants and larger geometry. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: badge dot, custom content and all named size geometry.

### blockui

- Fixed packed mixed ownership: unmounting an idle fullscreen BlockUI, and opening/dismissing an active fullscreen BlockUI, both preserve a still-open touch Calendar mask and body lock. Packed v10.15.1 removed the Calendar lock in both paths. Six Aura light/dark and Lara Light static/runtime sessions passed. [Mixed lock fixture](../test-v11-packed-legacy-lock-ownership.mjs).

- Verified: BlockUI local mask intercepts pointer input, aria-busy and callbacks then permit input, fullscreen attaches to body and restores scroll and focus. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: stacked fullscreen locks, nested pointer ownership and CSS-transition context.

### breadcrumb

- Verified: BreadCrumb accessible separators and real hash navigation with disabled action blocked. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: template routing, overflow, home icon accessible name and disabled links.

### button

- Verified: 8 severity backgrounds, foregrounds, actual hover and pressed paint; 24 text/link/outlined styles; keyboard activation and visible focus; disabled/loading are non-interactive; loading indicator renders; icon-only accessible name; small/large and raised/rounded styles. (All 59 presets; [test-v11-packed-buttons.mjs](../test-v11-packed-buttons.mjs).)
- Additional verified: explicit ordinary, disabled submit and external submitter button behavior in a real named form; trusted touch suppresses disabled/loading activation. [Native form fixture](../test-v11-packed-native-forms.mjs).
- Unverified: button/link with external navigation, RTL icon placement, implicit submit type, and pass-through variants.

### calendar

- Fixed packed mixed lifecycle: unmount removes the touch mask and releases only its lock; MobileNav retains its own lock. Escape while a Calendar input has focus closes the active touch calendar without closing or unlocking its Dialog, then another Escape on the now-closed Calendar reaches the Dialog and the last lock releases. Published v10 lost locks and occasionally closed both on one Escape. Six repaired Aura/Lara styled sessions. [Mixed lock fixture](../test-v11-packed-legacy-lock-ownership.mjs).

- Verified: portaled bounded/disabled dates blocked, range emits start then end, auto-close; invalid typed values independently clear or persist according to keepInvalid; valid typed date emits; time-only inline-to-root panel, keyboard increment, Escape and return focus. (All 59 presets; [test-v11-packed-calendar.mjs](../test-v11-packed-calendar.mjs).)
- Additional verified: Month and year-only keyboard/pointer selection, multiple selection at local/day boundaries, touch/dismiss, portaled focus trace and geometry at 1280/390px. In the repaired package, Enter retains the focused date after paint, ArrowRight changes the focused date, and Escape restores input focus. (12 packed sessions: Aura light/dark and Fluent Light, Nova, Rhea, and Vela Blue, each static/runtime.) [Advanced date and input fixture](../test-v11-packed-date-and-input-advanced.mjs).
- Additional verified: Restored v10 header/body cell padding at 1280, 770, 769 and 390px in both delivery modes across all 59 presets (120 packed Chromium sessions). Includes Fluent Light desktop cells and compact Nova/Rhea variants. [Calendar spacing fixture](../test-v11-packed-calendar-spacing.mjs).
- Additional verified: A two-month range preserves local midnight across the Berlin DST change and the December/January year boundary in four packed Aura modes. [Calendar multi-month fixture](../test-v11-packed-calendar-multimonth.mjs).
- Additional verified: inline trusted touch and touch picker inside a locked Dialog in Chromium, Firefox and WebKit at 390px/768px; removal of a premature inline width measurement makes natural, constrained, fluid, and authored sizing match across CSS/runtime in 24 paired contexts. [Touch fixture](../test-v11-packed-touch-journeys.mjs).
- Unverified: physical mobile input, all named presets at narrow widths, and popup geometry for remaining view/range combinations.

### card

- Verified: Card public title/subtitle/header/footer and children composition. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: header function and button/footer affordances in nested theme scopes.

### carousel

- Verified: previous/next first/last disabled states; autoplay advances aria-current page. (Targeted modes as noted in fixture; [test-v11-packed-media.mjs](../test-v11-packed-media.mjs).)
- Additional verified: Exact v11, four Aura mode/scheme sessions: responsive item counts 3/2/1, real touchscreen swipe, pointer/keyboard, hover and manual navigation, and autoplay cleanup on terminal state/unmount. [Advanced media fixture](../test-v11-packed-media-advanced.mjs).
- Unverified: Custom page indicator templates in all presets; vertical touch in real Safari/Firefox; stacked dynamic responsive-option changes with controlled page.

### cascadeselect

- Fixed packed keyboard regression: published v10.15.1 missed 29 of 34 physical fast Space/Escape pairs across light/dark; the focused trigger lacked combobox/expanded/list association, and keyboard activated a loading selector. Repaired v11 had zero misses in six Aura light/dark and Lara Light static/runtime sessions, restores trigger focus, exposes the linked listbox and blocks disabled/loading activation. [Keyboard fixture](../test-v11-packed-keyboard-tranche.mjs).

- Verified: CascadeSelect grouped body portal: pointer commit and list-focused Escape preserve choice; trigger focus and semantics recorded separately. (All 59 presets; [test-v11-packed-tree-and-workflows.mjs](../test-v11-packed-tree-and-workflows.mjs).)
- Unverified: Keyboard selection through grouped nodes, disabled states outside the focused keyboard fixture, responsive layout, touch, and alternate portal owners.

### chart

- Verified: Chart uses actual renderer palette token and Chart.js paints pixels, labeled canvas, data updates and PNG export. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: frozen axes and immediate prop updates, dataset long label accessibility alternative.

### checkbox

- Verified: Checkbox toggles with Space, paints the checked and invalid states, and blocks mutation when disabled or read-only. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Unverified: check groups and controlled indeterminate overlay composition.

### chip

- Verified: Chip image alt text, Backspace fires removable callback and vetoes removal, Enter removes only the removable chip. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: removable custom template focus handoff, unstyled and generated colors.

### chips

- Verified: Chips separator and Enter, duplicate/max limits, keyboard/pointer removals and callbacks, disabled and read-only. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: separator and paste interop, fixed duplicate/max with readonly.

### colorpicker

- Verified: ColorPicker keyboard opens body portal and focuses opacity; real hue click preserves 04; arrow/Home/End change alpha; Escape returns focus; disabled and inline read-only are enforced. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Additional verified: Controlled RGB and HSB preserve exact 4/255 and 0 alpha during color edits, keep channels unchanged during opacity-only edits, emit no callback for an external zero-alpha update, and clamp pointer drags outside the native slider. HEX, portal focus, read-only and disabled checks also passed. (24 browser contexts per journey: Aura and Lara Light Indigo, static/runtime, light/dark, Chromium/Firefox/WebKit.)
- Additional verified on exact `67d71a9b4`: browser mouse and emulated touch drag at both opacity endpoints, precise HEX/RGB/HSB alpha, disabled/read-only, and legacy no-opacity behavior (all named Light/Dark, both delivery paths; 600 journeys). [Alpha and pointer fixture](../test-v11-packed-visual-colorpicker-alpha-pointer.mjs).
- Unverified: Physical touchscreen behavior and cross-engine touch across the remaining named presets.

### confirmdialog

- Verified: ConfirmDialog scoped body portal, default reject, keyboard/pointer callbacks, Escape closes only, focus restored. (Targeted modes as noted in fixture; [test-v11-packed-confirmation.mjs](../test-v11-packed-confirmation.mjs).)
- Unverified: group isolation with simultaneous sibling providers and async templates.

### confirmpopup

- Verified: ConfirmPopup scoped body portal, default reject, keyboard/pointer callbacks and focus restoration; focused Escape separately recorded. (Targeted modes as noted in fixture; [test-v11-packed-confirmation.mjs](../test-v11-packed-confirmation.mjs).)
- Unverified: nested overlay Escape priority across simultaneous independent scopes and detached contexts.

### contextmenu

- Verified: ContextMenu actual secondary click, stays inside viewport, disabled action, cascading command and Escape. (All 59 presets; [test-v11-packed-feedback-overlays.mjs](../test-v11-packed-feedback-overlays.mjs).)
- Additional verified on isolated rebuilt outputs: LTR and RTL logical arrow behavior, real pointer travel into a submenu, and collision flips near viewport edges. (20 shared navigation contexts; [cascade fixture](../test-v11-packed-visual-menu-cascades.mjs).)
- Unverified: global, touch, owner document and viewport resize with nested focus.

### datascroller

- Verified: DataScroller public load() triggers distinct lazy ranges and retains prior rows. (16 browser sessions; [test-v11-packed-collection-controls.mjs](../test-v11-packed-collection-controls.mjs).)
- Additional verified in the isolated `13313588b` build: genuine inline/document scroll, live threshold/rows/callback updates, runtime imperative reset, automatic/manual transitions and listener cleanup after unmount (120 Chrome contexts; [automatic wheel fixture](../test-v11-packed-datascroller-automatic-wheel.mjs)).
- Unverified: nested documents and physical touch scrolling with lazy data.

### datatable

- Verified: cell edit rejection, commit and Escape cancellation; session sort restored after unmount; actual wheel: both frozen axes stay pinned and normal axes move; lazy callback, loading indicator, next page; drag row/cell selection verified in scripts/test-v11-theme-browser.mjs. (Targeted modes as noted in fixture; [test-v11-packed-datatable.mjs](../test-v11-packed-datatable.mjs).)
- Additional verified: Animated and measured real row editing with one left and two right frozen columns in a virtual window; pointer or keyboard invokes editor, invalid save stays open, cancel discards, valid save commits a body-portaled Dropdown selection, and scrolling out and back preserves commit. Physical column drag persists across remount and hide/show; expanding separate row groups survives global filter changes. (12 exact Chromium sessions over adaptive Aura and four fixed presets; [test-v11-packed-datatable-advanced.mjs](../test-v11-packed-datatable-advanced.mjs).)
- Additional verified: An independent frozen row with a frozen ID column commits and stays pinned while a real wheel triggers 50:75. Pending loaders disappear after the controlled response and fetched records intersect the viewport. An ordinary unsaved row draft survives virtual unmount/remount and commits once after returning. (8 Aura sessions: 95 ms/zero delay, static/runtime, light/dark.) [Combined lazy/frozen fixture](../test-v11-packed-datatable-lazy-editing.mjs).
- Additional verified: exact 24/24 Chromium/Firefox/WebKit CSS/runtime contexts for real horizontal wheel and nonoverlapping physical frozen columns in LTR and RTL, including header/filter/body/footer. [Packed frozen columns](../test-v11-packed-datatable-frozen-physical.mjs).
- Additional verified on clean `43ce46ace`: pinned rows stay unique and clear on page selection, ordinary filtering preserves hidden selections and excludes disabled rows, and each selection checkbox has a single named AX node. Both fixtures ran in 28 Chrome contexts each (168 selection screenshots and 112 AX screenshots; adaptive Aura and named Emerald, Indigo and Soho Light/Dark, both styling routes). [Page selection](../test-v11-packed-datatable-selection-pages.mjs) / [checkbox accessibility](../test-v11-packed-datatable-checkbox-ax.mjs).
- Verified in the isolated row-checkbox locale build: default English Select row/Deselect row labels, unchanged custom French labels, native Space/checked, focus and disabled handling (8 Chrome contexts; [fixture](../test-v11-packed-datatable-row-selection-locale.mjs)).
- Unverified: complex grouped spanning with frozen RTL columns, in-place direction changes, and combined custom resize/width interactions remain open.

### dataview

- Verified: DataView layout buttons change all rendered items between list and grid. (16 browser sessions; [test-v11-packed-collection-controls.mjs](../test-v11-packed-collection-controls.mjs).)
- Additional verified on isolated rebuilt outputs: named layout controls with pressed state, keyboard switching after sorting, loading overlay, empty content and restore. (12 shared collection contexts; [collection fixture](../test-v11-packed-visual-collections.mjs).)
- Unverified: consumer filter changes, lazy paging over multiple list/grid pages, and alternate custom empty renderers.

### dialog

- Verified: actual Node render / two independent provider scopes; hydrated body portal reflects original scope; live dark-mode/prefix replacement; portal and CSS cleanup; detachable native window and focus behavior fixture yielded separate 43 assertions. (Targeted modes as noted in fixture; [test-v11-packed-hydration.mjs](../test-v11-packed-hydration.mjs).)
- Additional verified: controlled maximize/minimize through viewport changes, restores previous maximize state; pending draft survives minimize, detach and attach; native window close calls hide once and the next open is attached; nested popup Dialog and actual Dropdown portal are owned by the popup, focus traps there, and Escape from its footer closes only the nested modal. (Four exact package sessions; [test-v11-packed-advanced-dialog.mjs](../test-v11-packed-advanced-dialog.mjs).)
- Overlay stack reassessed on exact packs: enabled native keyboard navigation skips disabled Dropdown choices; Tab skips the disabled Dropdown control without leaving the modal. Escape closes an open Dropdown without dismissing the modal; a second Escape on the closed Dropdown reaches the nested modal and restores its opener. Parent and nested/sibling Dialog portal instances each hold independent locks; closing Sidebar no longer unlocks a still-open Dialog. Last close releases lock and real wheel moves the page. Packed v10.15.1 and prior v11 reproduced closed-Dropdown Escape suppression and Sidebar unlocking its parent. Six repaired sessions: Aura CSS/token light/dark, Lara Light CSS/token. [Nested overlay ownership fixture](../test-v11-packed-nested-overlay-ownership.mjs).
- Detached-window extension: initial nested focus and return focus stay in the popup owner document. A child Dialog owns only its popup body lock, the opener stays unlocked, and an actual mirrored body attribute change preserves the popup lock. Closing the child releases its own lock. v10 kept the opener locked and did not restore popup opener focus; repaired Aura passed across static/runtime light/dark. [Advanced Dialog fixture](../test-v11-packed-advanced-dialog.mjs).
- Unverified: strict CSP and providerless combinations during live stylesheet changes with these specific transitions, touch/resize drag inside nested modal, multiple independent popup windows. Minimize/maximize header buttons while detached are intentionally not rendered in source; no resize-handle claim for native window mode.

### divider

- Verified: Divider horizontal right and vertical top content alignment classes. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: horizontal center/left, vertical center/bottom and dashed/dotted.

### dock

- Verified: Dock magnification and command on pointer; vertical keyboard skips disabled item and activates correct command. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: all placements, disabled role and semantic mismatch, RTL sizing.

### dropdown

- [#185](https://github.com/Mantle-UI/mantle-ui/issues/185), unfiltered spinner only: the published reproducer supplies 100,000 sparse slots, controlled loading, showLoader, 38px items and 250ms delay. With real wheel, packed Mantle 10.15.1 requests 16:31 and leaves a visible spinner after the app returns loading=false (2/2). Repaired v11 requests the same range, has no stuck loader, and physically shows fetched Item #20 (4/4 Aura CSS/token light/dark). The synchronous app load does not paint a transient spinner because its true/false writes are batched. The supplied filter callback separately throws on unloaded slots (reading label of undefined) and leaves its own loading=true in both versions. It does not implement the backend-filtered 50-slot scenario described in the issue, so that scenario is not marked fixed. [Issue fixture](../test-v11-packed-dropdown-185.mjs).

- Verified: filter input and portaled options; disabled pointer selection ignored; keyboard commit, Escape, focus restored; filter reset/reopen and sibling hydration; scoped runtime colors in body portal via SSR hydration fixture. (All 59 presets; [test-v11-packed-selectors.mjs](../test-v11-packed-selectors.mjs).)
- Additional verified: Editable keyboard/caret and literal typing versus real option commit; disabled grouped option pointer rejection and real enabled keyboard selection; previously portal scope and filter/reset. (12 additional exact Chromium sessions; [test-v11-packed-selector-advanced.mjs](../test-v11-packed-selector-advanced.mjs).)
- Additional verified: The valid 10-of-50 backend filter in [#185](https://github.com/Mantle-UI/mantle-ui/issues/185) and the separate lazy keyboard fix both passed the clean `63c0f0139` package (16 Chrome contexts, 112 checks). Includes real wheel fetching, ArrowDown reaching loaded options, skipping a disabled option, fetched selection, zero/reset and the fixture-side stale request guard. The original issue remains open for review. [Server-filter fixture](../test-v11-packed-dropdown-185-server-filter.mjs).
- Unverified: Editable suggestion races outside that server-filter fixture, IME, and other virtual/lazy configurations.

### editor

- Verified: Editor uses real Quill: packed onLoad, bold toolbar formatting, controlled HTML and user callback, read-only keyboard rejection. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: toolbar custom handlers and formats, paste/sanitizer path, onSelectionChange.

### fieldset

- Verified: Fieldset controlled Space/Enter collapse and expand updates ARIA and content, separate initially collapsed uncontrolled toggle opens on click. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Additional verified: Nested collapse/remount and actual Chrome AX names for JSX and text legends, a custom PT override, and decorative-only or absent legends passed 16 isolated browser contexts. [Composition fixture](../test-v11-packed-toolbar-panel-fieldset-composition.mjs).
- Unverified: Other nested custom legend, browser and keyboard combinations; Menu Escape inside Dialog is separately open.

### fileupload

- [#222](https://github.com/Mantle-UI/mantle-ui/issues/222) separately checked, no change to the library contract: native customUpload arrays represent Pending or Completed, not per-file Error. With public setFiles/setUploadedFiles and itemTemplate, an application can render an Error badge, retain rejected rows and earlier successful rows after another custom submit, and make no implicit XHR. Verified on two v10.15.1 and four packed Aura v11 sessions. Reporter source omits attaching its own ref and mutates array instances, so this is a supported workaround test, not a claim that the source project itself is repaired. [Custom badges fixture](../test-v11-packed-fileupload-custom-status.mjs).

- Verified: exact archive; default drop target geometry; validation error and size text; highlight and accepted/vetoed/disabled file drop; cancellation clears pending files; XMLHttpRequest 201/422, progress, callbacks and dismiss; custom auto-upload, clear, no implicit XHR. (Targeted modes as noted in fixture; [test-v11-packed-fileupload.mjs](../test-v11-packed-fileupload.mjs).)
- Additional verified: Real native XHR: HTTP 422/503 and consumer-held XHR abort (status 0) emit onError without a Completed badge/row. After 422 and 503, fileLimit=1 still allows a retry; HTTP 201 alone shows Completed and consumes the slot. The Upload and Cancel buttons expose accessible names and roles. Built-in Cancel only clears the pending queue and is disabled in flight; public clear is not transport abort. Captured XHR/AbortController separately verify real native/custom transport cancellation and cleanup. Exact v10.15.1 reproduced erroneous badges for 422/503/0 and hidden actions; four repaired packed Aura styled sessions and four basic FileUpload sessions passed. [Lifecycle fixture](../test-v11-packed-fileupload-lifecycle.mjs).
- Unverified: Failed-file retention and retry variants beyond the verified XHR checks, successful-row removal and quota behavior, before-select replacement callback, and credentialed upload. Built-in transport abort is not exposed/documented; clear is queue-only.

### floatlabel

- Verified: FloatLabel with both IconField/InputIcon positions: real label focus/filled/empty placement, measured icon centering and reserved text padding. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: Broader focused/filled textarea states and custom field combinations beyond the placeholder visibility and IconField fixtures.

### galleria

- Fixed packed full-screen lifecycle: a hidden Gallery leaves Escape to the active Dialog; stacked Gallery/Image previews have distinct display order and close one at a time; closing a Gallery preserves a still-open Dialog lock; open Gallery unmount releases its own lock. v10.15.1 reproduced hidden Escape capture, duplicate priority error, premature parent unlock and unmount leak. Six repaired Aura light/dark and Lara Light static/runtime sessions. [Media ownership fixture](../test-v11-packed-media-ownership.mjs). Calendar/MobileNav/BlockUI mixed ownership is audited separately; arbitrary cross-component Escape combinations remain unverified.

- Verified: image stays painted after 2.2 seconds, circular manual navigation; noncircular autoplay reaches last image then stops; body portal, Escape/close and unlock. (Targeted modes as noted in fixture; [test-v11-packed-media.mjs](../test-v11-packed-media.mjs).)
- Additional verified: Exact v11, four Aura sessions: thumbnail counts 4/3/2 at responsive widths; real CDP swipe, keyboard and pointer thumbnail navigation, hover and indicator clicks, and unmount during active autoplay. [Advanced media fixture](../test-v11-packed-media-advanced.mjs).
- Unverified: All thumbnail positions/orientations, mobile fullscreen swipe and backdrop, an arbitrary custom indicator's accessible keyboard contract. Inherited failures below are not counted as passes.

### iconfield

- Verified: FloatLabel with both IconField/InputIcon positions: real label focus/filled/empty placement, measured icon centering and reserved text padding. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: alternating icon positions on RTL, invalid and fluid field.

### image

- Verified: Image preview pointer and keyboard launch, loaded asset, transform reset and Escape/close-button dismissal. (16 browser sessions; [test-v11-packed-additional-overlays.mjs](../test-v11-packed-additional-overlays.mjs).)
- Unverified: custom toolbar templates, zoom constraints, download and masked keyboard tab order.

### inplace

- Verified: Inplace controlled keyboard open/edit/close, updated display and disabled disclosure. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: Focus in nested dialogs, switching control mode mid-instance, asynchronous focus restoration, and deeper editor templates.

### inputgroup

- Verified: InputGroup scoped addon paint and joined corners. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Verified physical joins for direct items and for outer InputText/Button in both directions. Raw authored addons have logical outside-only corners in static CSS; runtime achieves the same only with an explicitly theme-scoped parent in the fixture. The documented unscoped raw HTML addon composition remains unstyled in per-component runtime mode. See the RTL join matrix below.
- Unverified: mixed nested wrapper types, injected input mask/button p-fluid, and broader complex InputGroup compositions.

### inputicon

- Verified: FloatLabel with both IconField/InputIcon positions: real label focus/filled/empty placement, measured icon centering and reserved text padding. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: SVG custom icon props and inline labels at responsive widths.

### inputmask

- Verified: InputNumber keyboard clamps at bounds; InputMask clears incomplete and reports completion. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Additional verified: Optional suffix with custom token symbol, unmask value, and browser input edits verified. [Advanced date and input fixture](../test-v11-packed-date-and-input-advanced.mjs).
- Unverified: Hole/remask after value changes, stock desktop clipboard shortcuts across engines and multi-codepoint definitions.

### inputnumber

- Verified: InputNumber keyboard clamps at bounds; InputMask clears incomplete and reports completion. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Additional verified: Localized decimal editing, currency parsing from the clipboard path, controlled model and spin repeat. Findings on null event remain separately open. [Advanced date and input fixture](../test-v11-packed-date-and-input-advanced.mjs).
- Unverified: Real platform clipboard shortcuts across browsers and complex locale grouping or negative currency formats.

### inputotp

- Verified: InputOtp real numeric keystrokes, rejected letter, advance/backspace, masked cells and disabled mode. (4 browser sessions; [test-v11-packed-numeric-and-choices.mjs](../test-v11-packed-numeric-and-choices.mjs).)
- Additional verified: Read-only blocks keyboard modification; exact-size paste distributes correctly, and an oversized paste now caps both the visible cells and the emitted model (10 exact packed sessions). [Advanced date and input fixture](../test-v11-packed-date-and-input-advanced.mjs).
- Unverified: Custom input template forwarding, mobile IME and touch keyboard behavior.

### inputswitch

- Verified: InputSwitch toggles with Space, paints checked state, and blocks mutation when disabled. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Additional verified: named InputSwitch appears once in actual FormData when checked, retains platform checkbox value, and resets through ordinary app state on a native reset event. [Native form fixture](../test-v11-packed-native-forms.mjs).
- Verified: only one accessible switch and native focus stop, linked labels, actual form/reset and focus paint (24 packaged browser contexts plus React 17 SSR and React 19 hydration; [native control fixture](../test-v11-packed-native-binary-accessibility.mjs)).
- Unverified: nested scopes with custom checked appearance, hardware screen readers and physical touch devices.

### inputtext

- Verified: disabled untouched and read-only text/number/mask noneditable. (16 browser sessions; [test-v11-packed-form-controls.mjs](../test-v11-packed-form-controls.mjs).)
- Additional verified: controlled InputText retains and submits exact final CJK text through Chromium CDP composition, including trusted composition start/update/input events. [Native form fixture](../test-v11-packed-native-forms.mjs).
- Unverified: physical mobile IME, composition in Firefox/WebKit, and composition with input key filters.

### inputtextarea

- Verified: InputTextarea natural multiline auto-resize in browser and disabled field. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Verified on the final exact archive: 60/60 browser sessions across Chromium/Firefox/WebKit and selected static CSS/runtime presets, including cold empty/prefilled/wrapped states, delayed fonts, unchanged-value width/typography changes, hidden reveal without focus, height-capped scrolling, real keyboard deletion and programmatic shortening (30/30 paired geometry/overflow matches). [Packed textarea layout](../test-v11-packed-textarea-cold-layout.mjs).
- Additional verified on the same archive: 24/24 native form sessions for read-only/disabled submission behavior, maxlength via real typing, and autoResize explicitly off. [Native form fixture](../test-v11-packed-native-forms.mjs).
- Unverified: all combined wrap/disabled/readonly states, maxlength via paste/composition, physical mobile IME, all named presets and author CSS combinations.

### knob

- Fixed packed keyboard regression: step=5 arrow goes 20→25 and back to 20, PageUp/Down use ten configured steps with min/max clamp, and readonly/disabled keyboard paths emit nothing. v10.15.1 emitted 21 instead of 25, added only 10 units on PageUp, and readonly emitted updates. Repaired in six Aura light/dark and Lara Light static/runtime sessions. [Keyboard fixture](../test-v11-packed-keyboard-tranche.mjs).

- Verified: Knob accessible numeric value and keyboard min/max; custom step and readonly emitted values separately reported. (4 browser sessions; [test-v11-packed-numeric-and-choices.mjs](../test-v11-packed-numeric-and-choices.mjs).)
- Additional verified: Explicit SVG stroke colors at rest and hover, with theme tokens on omitted channels, passed the scoped [Slider/Knob paint fixture](../test-v11-packed-visual-slider-knob-pointer.mjs) on clean `873c3ed1d` (16 Chrome contexts). Bounded off-step pointer click/drag, readonly focus and disabled semantics passed clean `43ce46ace` across all 59 preset entrypoints, both style routes and browser preferences (236 Chrome contexts, 944 screenshots). [Pointer bounds fixture](../test-v11-packed-knob-pointer-bounds-disabled.mjs).
- Unverified: Physical touch, other SVG geometries and keyboard/readonly combinations outside the focused fixtures.

### listbox

- Verified: 100k list, actual browser wheel and selection of off-screen Item #25; packed control virtualized: physical select, Home and Enter. (Targeted modes as noted in fixture; [test-v11-theme-browser.mjs](../test-v11-theme-browser.mjs).)
- Packed issue regressions: [#149](https://github.com/Mantle-UI/mantle-ui/issues/149) public reproducer config (maxHeight: 250px plus virtual itemSize: 10, and empty virtual options) had zero rows in packed v10.15.1 and the earlier v11 candidate. The fixed candidate renders 35 with a 250px virtual viewport for the reported positive size; empty options fall back to 35 ordinary rows without a virtual viewport. The documented explicit 250px/38px virtualization still mounts only 15 options. The report size of 10px is retained to exercise visibility, not claimed accurate for actual rendered row geometry.
- [#150](https://github.com/Mantle-UI/mantle-ui/issues/150) is a different, ordinary/non-virtual ListBox (35 Name items, maxHeight: 250px, controlled selection, custom template, stationary pointer). Packed v10.15.1 Lara Light Indigo reproduced 4/5 settled scroll jumps (e.g. 420px to 96px), with each tested click still selecting its expected option; the reported missed-click subtype was not observed on that baseline. Repaired v11 kept scroll and selected the pointed option in all five gestures in six packed Aura/Lara styled sessions. [Issue fixture](../test-v11-packed-listbox-149-150.mjs). Both tracker issues remain open.
- Unverified: virtual panning with custom/grouped templates and lazy user data; multi-selection range via keyboard under virtualization.

### megamenu

- Verified: MegaMenu grouped columns, disabled item, custom template command and contained ripple; MegaMenu desktop keyboard open/Escape and responsive mobile command activation. (All 59 presets; [test-v11-packed-mega-menu.mjs](../test-v11-packed-mega-menu.mjs).)
- Unverified: vertical grouped pointer placement, RTL, item templates that manage active-descendant focus.

### mention

- Verified: Mention @ and # query/field routing, delayed suggestions, arrow-and-Enter and pointer selection, Escape cancellation and disabled textarea. (10 browser sessions; [test-v11-packed-editable-combinations.mjs](../test-v11-packed-editable-combinations.mjs).)
- Unverified: IME, keyboard interaction during async replacement beyond the tested highlight/commit scenario, loading/errors, and custom templates.

### menu

- Verified: grouped Menu body portal, disabled item skipped, Home/ArrowDown/Enter execute correct command. (All 59 presets; [test-v11-packed-menus.mjs](../test-v11-packed-menus.mjs).)
- Additional verified on an isolated Menu rebuild over exact `43ce46ace`: focused popup Escape closes only Menu, restores its trigger, and leaves a second Escape to the parent Dialog when enabled. Modal/nonmodal, inline/portaled and all opt-out combinations passed 48/48 journeys (prior 32 failures), across four actual named Light/Dark palettes, static/runtime. The unchanged composition fixture passed a separate 16 LTR/RTL contexts. [Focused fixture](../test-v11-packed-menu-dialog-escape.mjs).
- Additional verified on exact `73b789423` (SHA-256 `b65d526e9e3ba0f6c8744b1aa8ce453bbafbda725e5d5cfbd2ba1445df435aee`): all six focused Escape journeys passed in 120 Chrome contexts (720 journeys, 1,920 screenshots). Covers 58 fixed named variants and both schemes of adaptive Aura, static and runtime; a passed focused matrix does not cover every Menu interaction.
- Unverified: inline custom templates keyboard and tab behavior.

### menubar

- Verified: Menubar submenu command and Escape; aria-expanded and disabled item semantics. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: responsiveness, typeahead, mouse toggle, detached ownerDocument and RTL.

### message

- Verified: Inline Message all six severity foreground/background paints and accessible live behavior. (All 59 presets; [test-v11-packed-feedback-overlays.mjs](../test-v11-packed-feedback-overlays.mjs).)
- Unverified: custom icon/template content and scoped contrast in non-default styles.

### messages

- Verified: Messages on-demand list: automatic removal and sticky close callback. (All 59 presets; [test-v11-packed-feedback-overlays.mjs](../test-v11-packed-feedback-overlays.mjs).)
- Unverified: replace, clear, dynamic custom template and repeated item removal.

### metergroup

- Verified: MeterGroup named segments with measured 1:2 ratio. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: vertical layout, min/max bounds, custom meter/label plus start/end.

### mobilenav

- Fixed packed ownership and non-media Escape: MobileNav retains its own lock after a touch Calendar unmounts and releases it on its own standalone unmount. An open MobileNav and Sidebar no longer trigger duplicate Escape registration; Escape closes the most recently opened drawer and then the other, while retaining the remaining lock. Exact v10.15.1 reproduced the lock failures and browser error. Six repaired Aura/Lara styled sessions. [Mixed lock fixture](../test-v11-packed-legacy-lock-ownership.mjs).

- Verified: MobileNav active route reveals ancestor tree and gets aria-current; disclosure arrow remains centered and clear of text across depths in 390px viewport; keyboard disclosure rotates it; disabled command, actual selection dismisses drawer and restores focus; Tab stays within drawer, Escape cleans scroll lock. (All 59 presets; [test-v11-packed-mobile-nav.mjs](../test-v11-packed-mobile-nav.mjs).)
- Unverified: viewport rotation, controlled expanded keys, nested link/template styling and RTL.

### multiselect

- Verified: filter input and portaled list; disabled pointer selection ignored; keyboard commit, Escape, focus cleanup; filter reset on reopen. (All 59 presets; [test-v11-packed-selectors.mjs](../test-v11-packed-selectors.mjs).)
- Additional verified: Controlled select-all under a group/filter with disabled options; capped selection and real keyboard chip removal. (12 additional exact Chromium sessions; [test-v11-packed-selector-advanced.mjs](../test-v11-packed-selector-advanced.mjs).)
- Additional verified on isolated rebuilt outputs: visible separation between selected-option checkbox and text in LTR and RTL, and Escape from populated and empty filters restores focus. (12 Chrome contexts; [selector visual fixture](../test-v11-packed-visual-selector-states.mjs).)
- Unverified: lazy virtual focus across controlled updates, stress tests with changing filters and partial selection, deeper RTL interaction coverage and secondary browser engines.

### multistatecheckbox

- Verified: MultiStateCheckbox cycles custom options to null and disabled input stays disabled. (4 browser sessions; [test-v11-packed-numeric-and-choices.mjs](../test-v11-packed-numeric-and-choices.mjs).)
- Additional verified on exact `67d71a9b4`: readonly Space, disabled control, authored SVG icons and single native input/label pointer callbacks (480 journeys; [protected-state fixture](../test-v11-packed-visual-multistatecheckbox-readonly.mjs)).
- Unverified: empty=false and disabled option groups.

### orderlist

- Verified: OrderList filters and controls track selection and reorder the actual item order. (16 browser sessions; [test-v11-packed-lists-tree-table.mjs](../test-v11-packed-lists-tree-table.mjs).)
- Unverified: drag reorder, constrained filter operations and correlated selection state.

### organizationchart

- Verified: OrganizationChart custom node, controlled selectable highlight, nonselectable node, Enter and Space collapse/expand preserving selection. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Additional verified on isolated rebuilt outputs: empty roots render safely, initially collapsed nodes open with Enter, and multi-selection excludes a nonselectable leaf while keyboard/pointer expansion preserves selection. (12 shared collection contexts; [collection fixture](../test-v11-packed-visual-collections.mjs).)
- Unverified: multiple selection with a disabled parent, deeper collapsed branches, and interactive custom node templates.

### overlay

- Verified: Public OverlayService delivers a native click from the real portaled OverlayPanel with the original trigger, inside click keeps it open, Escape dismisses. (12 browser sessions (service integration); [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: service overlay-click/external owner document, nested modal handling.

### overlaypanel

- Fixed during packed audit: first physical outside click dismisses after clicking and typing in a real inner textbox; a click in a portaled Dropdown child still stays inside for dismissal purposes. The stale inside-click flag reproduced in v10.15.1 and prior v11. Repaired in six Aura/Lara CSS/token sessions. [Ownership fixture](../test-v11-packed-nested-overlay-ownership.mjs).

- Verified: OverlayPanel body/self portal destination, inner focus, dismissable outside, sticky outside and Escape, hide on real document scroll. (16 browser sessions; [test-v11-packed-additional-overlays.mjs](../test-v11-packed-additional-overlays.mjs).)
- Additional RTL: exact packed v11 document-wide RTL keeps Dialog, nested Dialog, OverlayPanel and body-portaled Dropdown RTL; covered actual focus, keyboard selection/Escape, dismissal/retention, viewport fit and scroll-lock ownership in six sessions. In the separate scoped subtree test (four Aura sessions), the RTL launcher uses an LTR body portal because that DOM ancestry is outside the scoped direction. This is measured, not declared as fixed. [Packed ownership fixture](../test-v11-packed-nested-overlay-ownership.mjs).
- Supported scoped RTL: pass the existing public `appendTo={() => rtlContainer.current}` prop to each portaled overlay (Dialog, Dropdown, OverlayPanel and Sidebar) and place the target element inside the RTL DOM ancestor. Six exact packed sessions verify direction and placement plus focus, selection, dismissal, Escape and scroll locks. Six matching sessions use the unchanged default body portal under document-wide RTL. Merely putting components under a local `dir` does not change DOM ancestry when appending to `document.body`.
- Additional verified: changing trigger while open, rapid latest-target selection, same-target toggle, explicit canceled reopen, flipped geometry and actual immediate Escape across 48 exact transition journeys in Chromium/Firefox/WebKit CSS/runtime. [Packed anchor lifecycle](../test-v11-packed-overlay-anchor-lifecycle.mjs).
- Unverified: portal ancestry in detached windows or shadow roots, custom animation overrides, and more constrained viewport collisions.

### paginator

- Verified: Paginator keyboard next, pointer last, edge disabled and page-size reset. (16 browser sessions; [test-v11-packed-collection-controls.mjs](../test-v11-packed-collection-controls.mjs).)
- Additional verified: 390px wrapping, controlled deep-link change, custom Page 4 and single-page hiding passed on exact `ab29c4ee5` in the 16-context Chrome [lifecycle fixture](../test-v11-packed-paginator-virtual-lifecycle.mjs).
- Unverified: Ellipsis and link sizing at other narrow widths and other custom layouts or deep-link restoration paths.

### panel

- Verified: Panel controlled keyboard and pointer collapse, ARIA state, content hides/reappears. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: uncontrolled/disabled, icon/custom templates, collapsible panel nested under Dialog.

### panelmenu

- Verified: PanelMenu controlled multi-expansion, keyboard collapse and sibling remains expanded. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: single mode, custom template/command, persist and active-path focus.

### password

- Verified: Password feedback overlay, keyboard/pointer reveal and hide, outside dismissal and disabled input. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Unverified: show/hide under nested portals and appendTo=self, strength labels/thresholds, templates.

### picklist

- Verified: PickList filtered transfer and reverse transfer maintain both controlled lists. (16 browser sessions; [test-v11-packed-lists-tree-table.mjs](../test-v11-packed-lists-tree-table.mjs).)
- Unverified: drag cross-list with multiselect and both target/source filters.

### progressbar

- Verified: ProgressBar exact accessible percentage and measured fill vs indeterminate mode. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: value=0 and =100, custom label, live updates.

### progressspinner

- Verified: ProgressSpinner visible SVG and custom stroke. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: reduce motion, optional colors and independent accessible labels.

### radiobutton

- Verified: RadioButton named group uses native ArrowRight selection and disabled radio. (4 browser sessions; [test-v11-packed-numeric-and-choices.mjs](../test-v11-packed-numeric-and-choices.mjs).)
- Additional verified: exact archive 24/24 Chromium/Firefox/WebKit static/runtime contexts for required-invalid state and paint, readonly native pointer/linked-label/Space/ArrowRight without changing FormData, editable named group selection, disabled exclusion, independent forms, and actual submit/reset. [Packed native radio groups](../test-v11-packed-native-radio-groups.mjs).
- Unverified: custom icon and remaining named palette paint, authored pass-through click interactions, and hardware input.

### rating

- Verified: Rating four-star selection, clear and readonly state. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Additional verified on exact `67d71a9b4`: physical roving focus, arrows, Space/Enter clear, RTL, no-cancel, disabled/read-only and custom icons (with TriStateCheckbox; 720 journeys; [keyboard fixture](../test-v11-packed-visual-rating-state-checkbox.mjs)).
- Unverified: physical touch and broader consumer-provided templates.

### scrollpanel

- Verified: ScrollPanel two-axis wheel scrolling and vertical scrollbar ArrowDown action. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: keyboard columns, RTL, sizing after content changes and scroll hide.

### scrolltop

- Verified: ScrollTop threshold on own parent, keyboard activates and returns it to top. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: document threshold vs parent, nonanimated and resize handling.

### selectbutton

- Verified: SelectButton multi choices, allowEmpty=false, pointer-blocked disabled option and actual hover. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Unverified: single selection, allowEmpty=true, explicit optionDisabled callback and RTL.

### sidebar

- Fixed during packed audit: changing blockScroll to false in the same commit that hides a locked Sidebar no longer leaks the lock; closing a Sidebar while a parent Dialog owns another lock no longer releases the parent lock. Four exact Aura CSS/token light/dark Sidebar-clear sessions and six mixed ownership sessions. [Additional overlays fixture](../test-v11-packed-additional-overlays.mjs). Later packed testing covers Sidebar/MobileNav drawer order; arbitrary modal/nonmodal combinations and detached placement remain unverified.

- Verified: Sidebar controlled left/right placement, default close focus, modal mask no dismissal / Escape / scroll lock and cleanup, modeless outside dismiss. (16 browser sessions; [test-v11-packed-additional-overlays.mjs](../test-v11-packed-additional-overlays.mjs).)
- Unverified: fullscreen and bottom/top bounds, switching blockScroll during closing, detached ownerDocument.

### skeleton

- Verified: Skeleton circle shape with no animation and rectangle measured size. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: default wave style, visible in stacked repeat and reduced motion.

### slidemenu

- Verified: SlideMenu real popup, nested child, back navigation and trigger closes after command. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: inline orientation, back interaction via keyboard and parent boundary.

### slider

- Fixed packed keyboard regression: Home no longer feeds the entire range into arithmetic. Each thumb Home/End stays finite and at the appropriate bound without crossing the other thumb; nonzero scalar bounds also pass. Packed v10.15.1 produced nonfinite values for both range handles. Repaired in six Aura light/dark and Lara Light static/runtime sessions. [Keyboard fixture](../test-v11-packed-keyboard-tranche.mjs).

- Verified: Slider keyboard End/Arrow movements with range and step; Home result reported separately. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Unverified: Touch drag, orientation combinations, single and range crossings beyond the tested keyboard cases, nonzero range minima, and broader ARIA value normalization.

### speeddial

- Verified: SpeedDial true circle, right direction, disabled command and trigger, activation and Escape. (16 browser sessions; [test-v11-packed-compound-overlays.mjs](../test-v11-packed-compound-overlays.mjs).)
- Additional verified on exact `67d71a9b4`: real controlled outside clicks and opt-out, circle/semi-circle/quarter-circle hit targets, first/late mount and changed action sizes (120 contexts each; [lifecycle](../test-v11-packed-visual-speeddial-splitbutton-lifecycle.mjs), [radial geometry](../test-v11-packed-speeddial-radial-geometry.mjs)).
- Unverified: physical touch and remaining navigation/mask combinations.

### splitbutton

- Verified: Basic, icon/small, severity and outlined/rounded SplitButton without overlap, joined borders and distinct default/menu commands; disabled, portal, Escape and focus restore. (16 browser sessions; [test-v11-packed-compound-overlays.mjs](../test-v11-packed-compound-overlays.mjs).)
- Verified physical LTR and RTL joins for ordinary and outlined splits; real RTL primary and portaled menu command still run. See the RTL join matrix below.
- Additional verified on exact `67d71a9b4`: custom narrow portaled menu, loading, Escape focus return, hide and show while expanded, and initial visibility false (120 contexts; [lifecycle fixture](../test-v11-packed-visual-speeddial-splitbutton-lifecycle.mjs)).
- Unverified: remaining loading/disabled/template combinations and physical touch.

### splitter

- Verified: Splitter public separator orientation, held ArrowRight and physical drag resize and emit two panel sizes, session state restores after remount. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: Vertical resizing under minimum-size constraints, RTL, native touch, and other browser/input devices.

### stepper

- Verified: Vertical linear Stepper blocks jumping and permits imperative Next/Back with active callbacks. (All 59 presets; [test-v11-packed-tree-and-workflows.mjs](../test-v11-packed-tree-and-workflows.mjs).)
- Unverified: horizontal nonlinear jump, keyboard movement among headers, disabled header checks and controlled panel contents.

### steps

- Verified: Steps controlled pointer selection while a disabled step cannot activate. (All 59 presets; [test-v11-packed-tree-and-workflows.mjs](../test-v11-packed-tree-and-workflows.mjs).)
- Unverified: read-only, custom templating, router, keyboard and mobile active header focus.

### tabmenu

- Verified: TabMenu real controlled selection by pointer and keyboard with disabled item blocked. (All 59 presets; [test-v11-packed-navigation-combinations.mjs](../test-v11-packed-navigation-combinations.mjs).)
- Unverified: scrollable/wrapped tabs, home/end and keyboard-disabled selection behavior.

### tabview

- Fixed packed roving focus: the disabled tab header now exposes the marker used by the existing keyboard search. Both ArrowRight and ArrowLeft skip disabled headers, Home/End reach enabled endpoints, and Enter activates only an enabled tab. v10.15.1 landed on disabled in both directions for both eager/lazy panels; six repaired Aura/Lara styled sessions passed. [Tabs fixture](../test-v11-packed-tabs-accordion.mjs).

- Verified: TabView keeps drafts with renderActiveOnly=false, discards on unmount when true, and honors close veto. (16 browser sessions; [test-v11-packed-tabs-accordion.mjs](../test-v11-packed-tabs-accordion.mjs).)
- Unverified: Scrollable-header keyboard behavior, reorder/controlled close, and additional active-panel edge cases.

### tag

- Verified: Tag six nontransparent distinct foreground/background variants, each text vertically centered with icon. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: RTL and wrapping value with icon, disabled ancestor and alternative severity-specific paint.

### terminal

- Verified: Terminal click-to-focus, real Enter emits two commands and renders polite responses, ArrowUp retrieves history, service clear removes transcript. (12 browser sessions; [test-v11-packed-layout-combinations.mjs](../test-v11-packed-layout-combinations.mjs).)
- Unverified: virtual command history, handling injected text, custom configuration without root scope.

### tieredmenu

- Verified: TieredMenu body portal, disabled nested item skipped, arrows enter/leave two levels, Enter command and Escape restore focus. (All 59 presets; [test-v11-packed-menus.mjs](../test-v11-packed-menus.mjs).)
- Additional verified on isolated rebuilt outputs: LTR and RTL keyboard direction, default indicators, real pointer travel, RTL portal placement and collision flips at viewport edges. (20 shared navigation contexts; [cascade fixture](../test-v11-packed-visual-menu-cascades.mjs).)
- Unverified: deeper RTL nesting, detached portal owner document and placement when neither side has enough room.

### timeline

- Verified: Timeline custom markers and actual horizontal layout. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: alternate and vertical views, opposite slot and multiple event counts.

### toast

- Verified: Toast dynamic sticky/auto removal and live announcement, manual dismiss accessible callback. (All 59 presets; [test-v11-packed-feedback-overlays.mjs](../test-v11-packed-feedback-overlays.mjs).)
- Unverified: top/bottom variants, hover-paused timeout and grouped concurrency.

### togglebutton

- Verified: ToggleButton off/on after actual hover/pointer, readonly blocked and disabled presentation. (16 browser sessions; [test-v11-packed-extended-form-controls.mjs](../test-v11-packed-extended-form-controls.mjs).)
- Unverified: keyboard and checked hover/focus, disabled when checked, icon-only and input name.

### toolbar

- Verified: Toolbar semantic role and measured start/center/end progression. (All 59 presets; [test-v11-packed-visual-primitives.mjs](../test-v11-packed-visual-primitives.mjs).)
- Unverified: function renderers, interactive menu position, responsive wrapping and RTL ordering.

### tooltip

- Verified: Tooltip actual pointer entrance/leave delay and keyboard focus/blur. (All 59 presets; [test-v11-packed-feedback-overlays.mjs](../test-v11-packed-feedback-overlays.mjs).)
- Unverified: scroll tracking, aria-describedby target wiring, auto-hide polarity and portals to detached documents.

### tree

- Verified: Tree controlled expansion, measured child indent, partial/full checkbox propagation and strict filter. (All 59 presets; [test-v11-packed-tree-and-workflows.mjs](../test-v11-packed-tree-and-workflows.mjs).)
- Additional verified: True pending lazy request is collapsed before resolution and can reopen while request remains pending; caller-deduped load hidden until expanded, keyboard focuses/selects loaded node, controlled selection remains after closing. (4 exact v11 and 2 exact v10 confirmation sessions; [test-v11-packed-lazy-tree-advanced.mjs](../test-v11-packed-lazy-tree-advanced.mjs).)
- Unverified: Grouped selection through concurrent different branches, drag reorder, single/multiple keyboard across reparented nodes, lenient filter and RTL.

### treeselect

- Verified: portaled tree; child selection marks parent partially then fully checked, parent uncheck cascades; filter hides siblings, ArrowDown focuses results, Space toggles; Escape restores focus and filter resets; lazy expand callback loads child; selecting loaded child updates controlled parent state. (All 59 presets; [test-v11-packed-treeselect.mjs](../test-v11-packed-treeselect.mjs).)
- Unverified: alternate selection propagation with disabled nodes and strict vs lenient filtering; portal with custom prefix and RTL rendering; lifecycle handling of pending load and closed/reopened popup.

### treetable

- Verified: TreeTable lazy async expand, selecting loaded row, and collapse. (16 browser sessions; [test-v11-packed-lists-tree-table.mjs](../test-v11-packed-lists-tree-table.mjs).)
- Additional verified: Controlled lazy expansion and selection persist; actual wheel syncs frozen/moving scrollTop and preserves frozen x. Documented equal-height rows stay geometrically aligned. (4 exact v11 and 2 exact v10 confirmation sessions; [test-v11-packed-lazy-tree-advanced.mjs](../test-v11-packed-lazy-tree-advanced.mjs).)
- Unverified: Scroll with server-paginated lazy ranges (not claimed as virtualization), combined filter/sort, RTL; inherited variable-height pane drift tracked separately.

### tristatecheckbox

- Verified: TriStateCheckbox cycles true/false/null and readonly state blocks keyboard. (4 browser sessions; [test-v11-packed-numeric-and-choices.mjs](../test-v11-packed-numeric-and-choices.mjs).)
- Verified: only the native checkbox owns the role, label, and focus stop; the visual box still paints focus. Trusted label clicks, Space/Enter, rapid changes, native form submission, reset, disabled/read-only and imperative focus were exercised in 24 packaged browser contexts and React 17 SSR/React 19 hydration. [Native control fixture](../test-v11-packed-native-binary-accessibility.mjs).
- Unverified: invalid-state brand overrides, arbitrary Pass Through selectors, hardware screen readers and physical touch devices.

### virtualscroller

- Verified: imperative vertical scrollToIndex updates mounted range; real horizontal wheel mounts offscreen columns; imperative two-axis index brings grid target into range; lazy range event changes, custom loading visible then loaded items appear. (Targeted modes as noted in fixture; [test-v11-packed-virtual-scroller.mjs](../test-v11-packed-virtual-scroller.mjs).)
- Additional verified: Exact v11, six sessions (Aura static/runtime light/dark, Lara Light Indigo static/runtime): append-only forward/reverse wheel preserves the original item DOM identity and index zero; LTR numeric backward scroll returns actual cells; RTL stock and consumer-aligned horizontal support physical negative wheel and scrollTo coordinates with positive logical indices; scrollToIndex and scrollInView put the expected cells on-screen; RTL two-axis grid supports forward index and native backward offset; root id is rendered. The same runs verify real resize, coalescing of three delayed wheel events, and controlled loader lifecycle. Published v10.15.1 reproduced the five defect groups in both schemes. [Advanced virtual scroller fixture](../test-v11-packed-virtual-scroller-advanced.mjs).
- Additional transition coverage: mounted vertical → RTL horizontal → LTR horizontal → both → vertical, each with a fresh imperative jump and physically in-view target; changing the lazy step 12 → 7 yields a seven-index request and the distant expected row remains visible. Orientation changes intentionally start a new viewport rather than preserving incompatible old offsets. The actual row-zero DOM stays attached through the controlled and local delayed loaders in append-only mode. [Packed transition fixture](../test-v11-packed-virtual-transitions.mjs).
- Additional verified: Delayed load canceled on unmount and append-only retention with a consumer loader, including retained row identity when updating rows, passed on exact `ab29c4ee5` in the 16-context Chrome [lifecycle fixture](../test-v11-packed-paginator-virtual-lifecycle.mjs).
- Unverified: Focus across an orientation reset, arbitrary list restoration or custom replacements outside the tested lifecycle, unusual two-axis layouts, and non-Chromium native scrolling.

## Physical joins in RTL

- Exact candidate: 20 cases/session across six Aura / Lara Light Indigo CSS and runtime sessions: default and outlined SplitButton, three-button and single-button ButtonGroup, six InputGroup arrangements (InputText first/last, surrounding buttons, raw addons, explicitly scoped addons, and raw addons inside a styled Card), in both directions. 114/120 geometry cases passed; the six top-level raw-addon/runtime scope failures are separate and open. Flush placement, exterior rounding, flat inner corners, and real primary/menu actions were tested in Chromium. Published v10.15.1 Lara Light Indigo already exhibited the seven mirrored geometry failures; the previous v11 also lost addon rounding in static CSS. [Packed RTL join fixture](../test-v11-packed-rtl-joins.mjs).
- The explicitly scoped addon variant sets the provider's marker only as a diagnostic. In scoped runtime mode, style registration makes the rules available but does not put the unowned HTML siblings inside the provider's DOM scope or give them an ancestor from which to inherit tokens. No global selector or provider scoping was changed. Supported markup uses an existing styled ancestor such as Card (verified), or static CSS or document-wide applyPreset if the InputGroup must be top-level. Do not mark top-level raw markup themed by a scoped MantleProvider alone as fixed.
- [Packed InputGroup document fixture](../test-v11-packed-inputgroup-document.mjs): standalone raw add-ons through full and selective Aura applyPreset match static Aura in LTR/RTL and light/dark. The test checks add-on paint, join geometry, and isolation from a scoped Card override.

```jsx
import { Card } from '@mantle-ui/react/card';
import { InputText } from '@mantle-ui/react/inputtext';

// Inside the app's styled MantleProvider.
<Card>
    <div className="p-inputgroup">
        <span className="p-inputgroup-addon">€</span>
        <InputText aria-label="Amount" />
        <span className="p-inputgroup-addon">per item</span>
    </div>
</Card>;
```

## Keyboard focus in forced colors

- Exact v11 Chromium: Tab reached all 8 tested library controls in every run (VirtualScroller, Button filled/text/outlined/link, InputText, Checkbox, InputSwitch). This fixture screenshots each target before/after real keyboard focus with carets hidden and independently checks 4 native equivalents, separating visible paint from DOM focus or browser defaults.
- Published v10.15.1 Aura already visibly painted these controls. Published Lara Light/Dark Indigo showed zero pixel change for the four Button appearances in forced colors, although regular Lara had a visible box-shadow ring. The older v11 Aura also painted; older v11 Lara still had no forced-color Button ring. The fix adds a system Highlight outline only when forced colors are active, then regenerates both CSS and runtime appearance artifacts. Exact new forced-color sample: 12 sessions (3 presets x 2 delivery paths x 2 Chromium color preferences), 96 library and 48 native focus-state checks. The matching 12 ordinary-color sessions also visibly painted all tested controls. [Packed focus fixture](../test-v11-packed-forced-focus.mjs).
- Additional forced-color focus: exact published v10.15.1 Lara Light Indigo and the previous v11 visibly failed to repaint a closed noneditable Dropdown, TabView header and scroll-next button. Editable Dropdown showed only a small local repaint, and the close icon already painted in previous v11. The repaired appearance uses a system Highlight outline on the visible Dropdown frame (whether its keyboard input is hidden or editable) and inset outlines on TabView headers, close icons and nav controls. Real Tab and before/after screenshots cover these five targets in 12 candidate sessions across Aura and Lara Light/Dark Indigo, both color preferences and both delivery paths, alongside the prior controls and RadioButton, Slider, Calendar input with showOnFocus=false, and ListBox. The fixture verifies the system outline geometry and actual repaint separately. All 17 sampled Mantle targets and four native controls also repainted in the 12 matching ordinary-color sessions.
- Not covered: remaining component families, all named presets or author overrides, platform-high-contrast palettes outside Chromium emulation, and minimum accessible ring dimensions/contrast across custom styles. Focus paint results are not a full accessibility certification.

## Reproduced defects and their current status

- **Dock menuitem roles (fixed):** Exact v10 and the earlier v11 had no accessible menuitem roles despite functioning roving keyboard/commands. Current packed Dock exposes and operates the real roles; see the verified tranche below.

- **DataTable grouped ARIA ownership**: expand/collapse state is now exposed, but group rows share the table body and do not have a dedicated controlled region. A reliable group relationship (aria-controls if there is a valid target) remains open; no dangling ID was added.
- **TreeTable variable body-row heights (fixed):** Exact v10 and the earlier v11 natural wrapped uneven heights left a 32 px frozen/moving offset, including after wheel. See the later three-engine verification; grouped header heights are separate.

- **Galleria/Carousel (fixed in tested states):** Packed v10 and the earlier v11 reproduced Galleria custom indicator aria-selected=false, ArrowRight failure, empty closed fullscreen dialog semantics, and Carousel controlled/manual callback glitches. See the later verified keyboard and callback baselines; rapid Escape during an actually mounted leaving mask remains a separate timing case.

- **DataTable stepped lazy + frozenValue (fixed):** The old React row key was `null` for every virtual loader row when `dataKey` was set, leaving duplicate-key loader DOM orphaned after fetching. Distinct loader keys preserve real row identity. Loading cells now disappear, and placeholder indexes no longer clear real editing metadata. The row editor restores its pending value from editing metadata after virtual remount.
- **Calendar keyboard focus (fixed):** The date container no longer has a freshly generated React key on every render. On the repaired packed build, Enter focuses an enabled day and the same DOM node stays connected after paint. ArrowRight and Escape are verified in 12 packed sessions across Aura and four fixed presets, static and runtime.
- **InputOtp overflow (fixed)**: Pasting beyond the four visible digits no longer emits a hidden fifth digit. The earlier exact v10 and v11 archives reproduced it; the repaired archive and Jest regression pass. Also tracked independently: controlled InputNumber can emit twice with a null original event.

## Newly verified accessibility and field repairs

| Case                             | Exact interaction that passed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Still separate                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inplace callback ownership       | Twelve sessions (Aura and Lara Light/Dark Indigo; CSS/runtime × both browser colors). Immediate and delayed controlled actions emit one original event and one request; a rejected request leaves the editor closed. External changes synchronize state without emitting null callbacks. Uncontrolled UI actions still emit once. Public ref getElement exposes the DOM; activation through that DOM is a click, not a component open/close method. Disabled activation stays blocked. Published v10 and older v11 replayed null callbacks on commits and external changes. [Inplace fixture](../test-v11-packed-inplace-transitions.mjs). | Changing control modes mid-instance, asynchronous focus restoration, deeper editor templates, and pointer modalities beyond the tested Chromium keyboard/mouse actions. |
| Editable Dropdown disabled label | Six sessions (Aura light/dark, Lara Light Indigo; CSS/runtime). Typing exact disabled Apricot and pressing Enter preserves literal text (not its option ID). Enabled Avocado still commits its ID by keyboard; other grouped/editable selector journeys pass. Published v10 and older v11 leaked the disabled ID. [Selector fixture](../test-v11-packed-selector-advanced.mjs).                                                                                                                                                                                                                                                            | Async option replacement races while editing, non-Chromium input/IME, and the distinct server-filter subtype of issue #185.                                             |
| Tree parent state                | Six sessions (same sampled modes). Lazy parent transitions use aria-expanded true/false, leaf omits it, and an independent expanded branch remains expanded. Existing keyboard selection/navigation and lazy load checks still run. [Lazy tree fixture](../test-v11-packed-lazy-tree-advanced.mjs).                                                                                                                                                                                                                                                                                                                                        | Other browser accessibility trees, assistive-technology behavior and concurrent reparenting.                                                                            |
| DataTable group toggler state    | Six sessions (same sampled modes). DE and FR group buttons explicitly distinguish collapsed/expanded before and after independent Enter/click, filtering and clearing; group rows remain logically independent. [DataTable fixture](../test-v11-packed-datatable-advanced.mjs).                                                                                                                                                                                                                                                                                                                                                            | Group aria-controls relationship and combinations with grouped virtualization, semantics outside Chromium.                                                              |
| Splitter quick key tap           | Six sessions (same sampled modes). One real ArrowRight tap changes the first panel width (295 to 300 px in representative Aura, versus 295 to 295 before); held keyboard steps, pointer drag and session-based remount restoration still work. [Layout fixture](../test-v11-packed-layout-combinations.mjs).                                                                                                                                                                                                                                                                                                                               | Native touch, RTL axes, vertical drag and min constraints, and alternative browser/input devices.                                                                       |

- **FloatLabel (fixed):** a resting label no longer overlaps the native placeholder on InputText or InputTextarea. Exact v10 and prior v11 both showed opacity 1 idle, focused and after blur. The repaired exact browser candidate shows 0 idle/after blur, 1 while focused and unchanged plain-field opacity in 12 tests across Aura and Lara Light/Dark Indigo, static/runtime and both color preferences. [Packed accessibility and fields fixture](../test-v11-packed-accessible-fields.mjs).
- **Mention (fixed):** mixed @/# triggers map to the appropriate name/tag field without rendering retained records when there is no active trigger. Exact v10 and prior v11 crashed after selection. The repaired candidate inserts a person via pointer and team via Enter, keeps the first result highlighted when async search results are replaced while open, and safely mounts preloaded records before the first trigger. Additional custom templates, loading/errors and selection styles are separate coverage. [Packed accessibility and fields fixture](../test-v11-packed-accessible-fields.mjs).
- **Tooltip ARIA (fixed):** visible help is exposed with role=tooltip and describes the active keyboard trigger in the same DOM tree. Exact v10 and prior v11 marked the visible tip aria-hidden and did not add the relation. The repaired browser candidate verifies explicit/generated IDs and live ID changes; Escape, blur and unmount clean up only the tooltip-owned reference, preserving existing, borrowed and externally added IDs. An IDREF is deliberately not added across document/shadow tree boundaries; place the tooltip in the appropriate tree when a local IDREF is required. [Packed accessibility and fields fixture](../test-v11-packed-accessible-fields.mjs).

## Additional layout and callback baselines

- **InputNumber callbacks (fixed):** Six packed CSS/runtime and scheme sessions preserve raw user edits in onChange, validated commit/step/clear in onValueChange, and the existing clamp notification when the supplied value is genuinely invalid. An accepted edit no longer echoes the commit with null originalEvent; ordinary external value changes and locale-only formatting update the field silently. Exact v10.15.1 and prior v11 reproduced all the null-event echoes. [Packed InputNumber fixture](../test-v11-packed-inputnumber-events.mjs).
- **Dock menu semantics (fixed):** Published v10 and prior v11 exposed zero menuitems because a duplicate role declaration overrode the meaningful role. In six packed sessions all three items are named menuitems, active descendant remains the same DOM target, vertical keyboard/pointer activation works, and disabled activation is rejected. Docs reflect where the role now lives. Horizontal/empty/custom menu variants are separate coverage. [Packed navigation fixture](../test-v11-packed-navigation-combinations.mjs).
- **Controlled Carousel lifecycle (fixed):** Six packed sessions emit one user page request, render an external page without echo, and visit autoplay pages in order (1, 2, 3). Manual advance from last to first emits only 0, stops autoplay, and holds the visible slide and current indicator in sync. Exact v10 and prior v11 emitted duplicate requests and diverged during handoff. This does not claim externally changed controlled options during autoplay or delayed/vetoed parent updates. [Packed Carousel fixture](../test-v11-packed-carousel-controlled.mjs).
- **Galleria indicators and fullscreen semantics (fixed):** Six sessions from the rebuilt packed candidate (Aura CSS/runtime in both colors and Lara Light Indigo CSS/runtime) preserve thumbnail responsive sizing, custom indicator hover/click, selected indicator ARIA, one keyboard stop and Arrow/Home/End navigation without exceptions. The active indicator references the mounted slide, and a closed fullscreen mask no longer advertises a dialog. Exact v10.15.1 and prior v11 exposed false custom selection, no default tabbable indicator, an ArrowRight null-parent exception and an idle dialog role. Genuine React 17.0.2 with the same tarball installed renders the selected tab server-side; other React 17 browser interactions are not tested. During Image's leave transition an immediately repeated Escape may still belong to its outer modal mask; the settled ownership fixture waits for actual mask removal before the next press. [Packed media fixture](../test-v11-packed-media-advanced.mjs), [React 17 smoke](../test-v11-packed-galleria-react17.cjs).
- **DataTable disclosure names and detail links:** The v10.15.1 source and the prior v11 candidate both used the same generic accessible name for all group toggles and emitted dangling `aria-controls` for collapsed ordinary rows. Group toggles now include the textual or numeric group key when available, and ordinary toggles link their mounted detail row only while expanded. The packed fixture checks real Tab focus across groups and Enter, sort and collapse for a detail row; the DOM ownership of grouped rows is separate. [Packed DataTable fixture](../test-v11-packed-datatable-advanced.mjs).
- **Grouped DataTable ownership (open):** Row-group disclosure buttons expose the true expanded state and toggle independent groups. Subheader groups are adjacent rows in one shared tbody, intermixed with detail/footer descendants and potentially windowed by virtualization; there is no distinct stable DOM container per group. No fabricated aria-controls attribute was added. A real per-group DOM owner requires separate design and verification of grouped editing, pagination and virtual scrolling.
- **Frozen TreeTable with unequal natural row heights (fixed in sampled configurations):** Exact published v10.15.1 and prior v11 reproduced the lazy branch's 32 px offset despite equal scroll positions, and the previous v11 dynamic viewport case accumulated 106 px of drift. The two native tables now synchronize matching body-row heights; the shorter row gets only the extra minimum, and the taller remains free to reflow. The observer defers writes to an animation frame and restores its own previous inline height before measuring, preserving consumer styles. Exact candidate verified lazy replacement and reopen, narrow/wide viewport, dynamic growth and shrink in either pane, physical two-axis scrolling, freeze toggles and hide/show across 34 paired rows. Existing single-line sizing still aligns. The actual Frozen Columns docs demo no longer needs fixed heights and aligned to 149.5 px in both panes when the frozen cell grew. Chromium coverage includes Aura and eight named presets across the strict geometry and adjacent suites. Firefox and WebKit additionally ran the two strict frozen-row fixtures with Aura and Lara Light/Dark Indigo. Firefox in Lara can retain a constant half-pixel origin difference after visibility changes, not accumulating row-height drift. This concerns body rows, not independent column-group header sizing, user-forced important height, or virtualization (TreeTable has no such public option). [Packed geometry fixture](../test-v11-packed-treetable-frozen-row-sync.mjs), [packed lazy Tree/TreeTable fixture](../test-v11-packed-lazy-tree-advanced.mjs).

- **MultiSelect hydration IDs and relationships (fixed):** Exact published v10.15.1 and the prior v11 reproduced different generated IDs when Node SSR warmed its counter first; React 19 warned but left the stale control attributes in DOM, so ordinary and virtual popup IDs did not resolve on open. The final candidate asserts eight distinct generated/authored inputs across two real hydrated roots using independent React identifiers, valid inline associations after mount, resolving ordinary/virtual popup and filter associations, a keyboard-active real filtered option, and the Select All label pointing to the native checkbox. Closed popups no longer publish a dangling IDREF. React 17 no-DOM SSR remains clean: explicit IDs work immediately and generated IDs are assigned on mount. Virtual active-descendant exposure and custom pass-through changes to target IDs have not been claimed. [Exact packed React 19 SSR test](../test-v11-packed-multiselect-ssr.mjs), [React 17 smoke](../test-v11-packed-multiselect-react17.cjs).
- **Adjacent hydration warnings (fixed in sampled entry points):** The actual Next.js TreeTable Column Toggle page no longer reports the warning about unkeyed MultiSelect children, generated IDs disagreeing between server and client, or private theme metadata leaking onto grouped header/footer rows. TreeTable and DataTable grouped column rows now preserve author class/style/DOM attributes without forwarding internal component metadata; the real DataTable Column Group demo also exposed four clean native rows. This is not grouped DataTable body-row ownership. The portal theme mirror still runs as a layout effect in the browser, but no longer emits React 17's layout-effect warning during the no-DOM server render.

## Confirmed v11 visual parity gaps

- **Calendar density (fixed):** Desktop and compact grid padding preserve the legacy preset values. The previous pack failed the new fixture with 1px browser-default padding instead of 8px; the repaired pack passed the full 120-session sweep.

## Packed Vite size comparison

Initial app bundle, in gzip kB (JS and CSS combined, React peer excluded):

| Consumer               | v10 static light | v11 static | v11 scoped pilot CSS | v10 runtime | v11 Aura runtime |
| ---------------------- | ---------------: | ---------: | -------------------: | ----------: | ---------------: |
| Button                 |           105.17 |      93.96 |                40.67 |       96.10 |            91.08 |
| Button and lazy Dialog |           109.44 |      98.16 |                44.87 |       98.60 |            95.38 |

V11 static has no theme engine in the initial graph. The `aura-button-dialog.css` pilot is narrow and the unscoped static CSS numbers intentionally include full CSS. The Viva correction changed neither shared `components.css` nor `aura.css` (byte identical). These are small reproducible fixtures, not all-application estimates.

## Dedicated local fixes verified separately

- **ConfirmPopup:** default and explicit options in declarative and service calls, each triggering one hide callback and restoring focus. See [the focused fixture](../test-v11-packed-confirm-popup-dismissal.mjs). Immediate synthetic Escape before listeners register is not a claimed covered case.
- **VirtualScroller:** delayed/zero stepped lazy ranges, internal debounce spinner reset, and controlled DataTable loading not reset prematurely. See [the focused fixture](../test-v11-packed-virtual-delay.mjs).
- **Viva Dark:** secondary Tag and Inline Message paint a valid surface tint again, matching both delivery paths. The source legacy Sass literal is normalized to real CSS; the remaining 56-variant generator tests disallow leaked Sass references. See [Tag/Badge](../test-v11-packed-visual-primitives.mjs) and [Message](../test-v11-packed-feedback-overlays.mjs).
