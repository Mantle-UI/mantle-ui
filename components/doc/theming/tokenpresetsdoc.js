import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { MantleProvider } from '@/components/lib/api/Api';
import { Button } from '@/components/lib/button/Button';
import { Checkbox } from '@/components/lib/checkbox/Checkbox';
import { Dropdown } from '@/components/lib/dropdown/Dropdown';
import { Aura, definePreset } from '@/components/lib/themes/themes';
import Link from 'next/link';
import { useState } from 'react';

const violet = { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' };
const VioletAura = definePreset(Aura, { semantic: { primary: violet } });
const themeOptions = { darkModeSelector: '.aura-example-dark', prefix: 'aura-example' };
const choices = ['First option', 'Second option'];
const wideButton = { root: { paddingX: '2.5rem' } };
const tintedPanel = {
    panel: { background: '#fff7ed' },
    colorScheme: { dark: { panel: { background: '#431407' } } }
};

const code = {
    tailwind: `
@import "tailwindcss";

@theme inline {
    --color-brand: var(--mantle-primary-color);
}
`,

    selective: `
import { MantleProvider } from '@mantle-ui/react/api';
import { assertSelectivePreset, createSelectivePreset, definePreset } from '@mantle-ui/react/themes/selective';
import AuraCommon from '@mantle-ui/react/themes/selective/aura';
import ButtonTokens from '@mantle-ui/react/themes/selective/aura/button';
import DialogTokens from '@mantle-ui/react/themes/selective/aura/dialog';

const customize = (preset) => assertSelectivePreset(definePreset(preset, {
    extend: { brand: { actionPadding: '1.5rem' } },
    components: { button: { root: { paddingX: '{brand.actionPadding}' } } }
}));
const AppAura = customize(createSelectivePreset(AuraCommon, ButtonTokens, DialogTokens));

export function AppTheme({ children }) {
    return <MantleProvider value={{ theme: { preset: AppAura } }}>{children}</MantleProvider>;
}
`,
    selectiveLazy: `
import { lazy } from 'react';
import { applyPreset } from '@mantle-ui/react/themes/selective';

// Instead of a scoped provider, set the document theme before mounting.
const themeOptions = { darkModeSelector: "system" };
applyPreset(AppAura, themeOptions);

// An app using document-level applyPreset must install the expanded preset
// before it mounts the route. Keep the existing fragments and customizations.
const FormRoute = lazy(async () => {
    const [page, { default: InputNumberTokens }] = await Promise.all([
        import('./FormRoute'),
        import('@mantle-ui/react/themes/selective/aura/inputnumber')
    ]);
    const expanded = customize(
        createSelectivePreset(AuraCommon, ButtonTokens, DialogTokens, InputNumberTokens)
    );
    applyPreset(expanded, themeOptions);
    return page;
});
`,
    setup: `
import { MantleProvider } from '@mantle-ui/react/api';
import { Aura, definePreset } from '@mantle-ui/react/themes';

const VioletAura = definePreset(Aura, {
    semantic: {
        primary: { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' }
    }
});

export function App({ children }) {
    return (
        <MantleProvider value={{ theme: { preset: VioletAura } }}>
            {children}
        </MantleProvider>
    );
}
`,
    button: `
import { Button } from '@mantle-ui/react/button';

export function Buttons() {
    return (
        <>
            <Button label="Default padding" />
            <Button label="Wider padding" dt={{ root: { paddingX: '2.5rem' } }} />
        </>
    );
}
`,
    custom: `
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { Aura, definePreset } from '@mantle-ui/react/themes';

const BrandAura = definePreset(Aura, {
    extend: { brand: { actionRadius: '1.25rem' } },
    components: {
        button: { root: { borderRadius: '{brand.actionRadius}' } }
    }
});

export default function App() {
    return (
        <MantleProvider value={{ theme: { preset: BrandAura } }}>
            <Button label="Brand button" />
        </MantleProvider>
    );
}
`,
    dropdown: `
import { Dropdown } from '@mantle-ui/react/dropdown';

const tintedPanel = {
    panel: { background: '#fff7ed' },
    colorScheme: { dark: { panel: { background: '#431407' } } }
};

export function Options() {
    return (
        <Dropdown
            options={['First option', 'Second option']}
            placeholder="Open tinted popup"
            dt={tintedPanel}
        />
    );
}
`
};

function PresetExamples() {
    const [useViolet, setUseViolet] = useState(false);
    const [dark, setDark] = useState(false);
    const [checked, setChecked] = useState(true);

    return (
        <>
            <div className="flex flex-wrap gap-2 mb-3">
                <Button id="aura-toggle-palette" type="button" label={useViolet ? 'Use emerald palette' : 'Use violet palette'} outlined onClick={() => setUseViolet(!useViolet)} />
                <Button id="aura-toggle-scheme" type="button" label={dark ? 'Switch demo to light' : 'Switch demo to dark'} outlined onClick={() => setDark(!dark)} />
            </div>
            <div className={dark ? 'aura-example-dark' : undefined}>
                <MantleProvider themeMode="controlled" value={{ theme: { preset: useViolet ? VioletAura : Aura, options: themeOptions } }}>
                    <div className="border-round p-4 flex flex-column gap-4" style={{ backgroundColor: dark ? '#18181b' : '#f8fafc', color: dark ? '#fafafa' : '#334155' }}>
                        <div className="flex flex-wrap gap-3 align-items-center">
                            <Button id="aura-default-button" label="Default padding" />
                            <Button id="aura-wide-button" label="Wider padding" dt={wideButton} />
                            <div className="flex align-items-center gap-2">
                                <Checkbox inputId="aura-palette-checkbox" checked={checked} onChange={(event) => setChecked(event.checked)} />
                                <label htmlFor="aura-palette-checkbox">Same primary color</label>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Dropdown id="aura-default-dropdown" options={choices} placeholder="Open default popup" aria-label="Default popup example" />
                            <Dropdown id="aura-tinted-dropdown" options={choices} placeholder="Open tinted popup" aria-label="Tinted popup example" dt={tintedPanel} />
                        </div>
                    </div>
                </MantleProvider>
            </div>
        </>
    );
}

export function TokenPresetsDoc(props) {
    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Import a preset from the themes entry point when you want runtime customization. The normal component import does not load the engine. Aura and the other presets supply values to the same CSS rules.{' '}
                    <Link href="/theming/token-reference/">Browse available tokens</Link>.
                </p>
            </DocSectionText>
            <p>
                Prefer shipping CSS without the engine? <Link href="/theming/legacy/">Use a static theme</Link> generated from the same tokens. Runtime presets can be customized with <code>definePreset</code> and scoped overrides with <code>dt</code>
                .
            </p>
            <PresetExamples />
            <h3>1. Change the palette for the whole app</h3>
            <p>
                Click <strong>Use violet palette</strong>. Both buttons and the checked checkbox switch together. In your app, set the preset on MantleProvider.
            </p>
            <DocSectionCode code={{ basic: code.setup }} hideToggleCode hideStackBlitz />
            <h3>2. Override just one component</h3>
            <p>
                Only the second button gets wider padding. Use <code>dt</code> on the component instance; the first button keeps the preset value.
            </p>
            <p>
                The package’s declarations provide editor suggestions for built-in keys such as <code>root.paddingX</code> inside Button’s <code>dt</code>, across <code>definePreset</code> overrides, and for paths such as{' '}
                <code>button.root.paddingX</code> in <code>$dt</code>. Custom paths still work when you add tokens with <code>extend</code>.
            </p>
            <DocSectionCode code={{ basic: code.button }} hideToggleCode hideStackBlitz />
            <p>
                <code>dt</code> (design tokens) changes appearance values. <code>pt</code> (Pass Through) sets DOM props on named parts, such as a class or an ARIA attribute.
            </p>
            <h3>3. Theme a popup in light and dark mode</h3>
            <p>
                Open both dropdowns, then switch the demo to dark. The second popup uses its own background in both modes, even though it renders under <code>document.body</code>.
            </p>
            <DocSectionCode code={{ basic: code.dropdown }} hideToggleCode hideStackBlitz />
            <h3>4. Add a custom token</h3>
            <p>
                In your existing <code>MantleProvider</code>, replace <code>theme.preset: Aura</code> with <code>theme.preset: BrandAura</code>. Keep your other provider settings. <code>definePreset(Aura, ...)</code> creates a new preset that
                inherits Aura and adds your overrides. The original <code>Aura</code> is unchanged.
            </p>
            <p>
                This preset gives buttons the radius defined by your own <code>brand.actionRadius</code> token. No new CSS is needed because Button already uses <code>root.borderRadius</code>.
            </p>
            <DocSectionCode code={{ basic: code.custom }} hideToggleCode hideStackBlitz />

            <h3>Load runtime values for the components you use</h3>
            <p>
                The selective runtime entry point is opt-in. Import common values for one named preset and the token fragments for the components you render. A fragment also includes known built-in dependencies. This reduces the token data sent to
                the browser, not the runtime compiler or the component CSS.
            </p>
            <DocSectionCode code={{ basic: code.selective }} hideToggleCode hideStackBlitz />
            <p>
                Use the usual <code>definePreset</code> and <code>dt</code> APIs with that result. Import extra fragments explicitly if your own tokens or templates reference other component tokens. If a library supplies components you cannot
                enumerate, keep using the full preset.
            </p>
            <p>
                When server rendering, put the CSS from <code>createPresetCss</code> in the HTML head before the app markup. Use the same fragments and theme options in the browser. A provider scoped preset needs the normal matching provider-scope
                selector; a document theme can use the default selector. Do not fetch a component's tokens for the first time after it mounts.
            </p>
            <DocSectionCode code={{ basic: code.selectiveLazy }} hideToggleCode hideStackBlitz />
            <p>
                If several lazy views can stay mounted, keep one collection of loaded fragments for the active preset. When an import finishes, regenerate from that collection and apply app overrides last. The
                <code>applyPreset</code> call replaces the active preset, so applying just the new view's fragments can remove values still used by another view.
            </p>
            <p>
                When changing presets, start a new selection and discard results from the previous selection, even if the user switches back to the same preset name. Load the matching fragments for the views you will render. Alias validation checks
                references, not which preset supplied a fragment.
            </p>

            <h3>Use Aura colors in Tailwind CSS</h3>
            <p>
                A Tailwind utility can read a Mantle CSS variable on a themed Mantle root or its descendants. For example, use <code>bg-[var(--mantle-primary-color)]</code> on app markup inside a themed Panel. MantleProvider does not add a DOM
                wrapper, so a plain sibling outside a themed root will not inherit these variables. For document-wide tokens, use <code>applyPreset</code> instead of relying on provider scope.
            </p>
            <p>
                With Tailwind CSS v4, use <code>@theme inline</code> to name the alias and use <code>bg-brand</code> or <code>text-brand</code>:
            </p>
            <DocSectionCode code={{ basic: code.tailwind }} lang="css" hideToggleCode hideStackBlitz />
            <details>
                <summary>Advanced: custom tokens, runtime updates, and SSR</summary>
                <p>
                    Use <code>extend</code> and <code>css</code> when you need a styling option that is not already a token. The CSS callback receives <code>dt(path)</code> to reference the resulting variable. Use <code>MantleContext.setTheme</code>{' '}
                    for a provider-local theme change, or <code>applyPreset</code> to manage a document theme.
                </p>
                <p>
                    For independent server-rendered React roots, use a distinct <code>identifierPrefix</code> per root and pass the same prefix to both rendering and hydration. Both static Aura stylesheets retain their legacy CSS compatibility and
                    are available without a provider, but per-instance <code>dt</code> requires a token preset at runtime.
                </p>
            </details>
        </>
    );
}
