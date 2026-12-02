import { AuraTokenReference } from '@/components/doc/theming/auratokenreference';
import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { MantleProvider } from '@/components/lib/api/Api';
import { Button } from '@/components/lib/button/Button';
import { Checkbox } from '@/components/lib/checkbox/Checkbox';
import { Dropdown } from '@/components/lib/dropdown/Dropdown';
import { Aura, definePreset } from '@/components/lib/themes/themes';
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
import { Aura, definePreset } from '@mantle-ui/react/themes';

const BrandAura = definePreset(Aura, {
    extend: { brand: { actionRadius: '1.25rem' } },
    components: {
        button: { root: { borderRadius: '{brand.actionRadius}' } }
    }
});

// Pass BrandAura to MantleProvider as the preset.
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
                    Aura provides the token values; Mantle components provide the CSS that uses them. Use MantleProvider to theme your app without editing CSS or loading a legacy stylesheet.{' '}
                    <a href="#aura-reference-heading">Browse available tokens</a>.
                </p>
            </DocSectionText>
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
                This preset gives buttons the radius defined by your own <code>brand.actionRadius</code> token. No new CSS is needed because Button already uses <code>root.borderRadius</code>.
            </p>
            <DocSectionCode code={{ basic: code.custom }} hideToggleCode hideStackBlitz />
            <AuraTokenReference />
            <details>
                <summary>Advanced: custom tokens, runtime updates, and SSR</summary>
                <p>
                    Use <code>extend</code> and <code>css</code> when you need a styling option that is not already a token. The CSS callback receives <code>dt(path)</code> to reference the resulting variable. Use <code>MantleContext.setTheme</code>{' '}
                    for a provider-local theme change, or <code>applyPreset</code> to manage a document theme.
                </p>
                <p>
                    For independent server-rendered React roots, use a distinct <code>identifierPrefix</code> per root and pass the same prefix to both rendering and hydration. Both built-in static Aura stylesheets are also available without a
                    provider, but per-instance <code>dt</code> requires a token preset at runtime.
                </p>
            </details>
        </>
    );
}
