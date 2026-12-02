import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { MantleProvider } from '@/components/lib/api/Api';
import { InputSwitch } from '@/components/lib/inputswitch/InputSwitch';
import { Aura } from '@/components/lib/themes/themes';
import Link from 'next/link';
import { useState } from 'react';

export function SpecificityDoc(props) {
    const [checked, setChecked] = useState(false);
    const css = `
        @layer mantle {
            .layer-demo .my-switch-slider {
                outline-offset: 6px;
            }
        }

        .my-switch-slider {
            outline: 1px dashed currentColor;
            outline-offset: 2px;
        }
    `;

    const code = {
        basic: `
import { useState } from 'react';
import { MantleProvider } from '@mantle-ui/react/api';
import { InputSwitch } from '@mantle-ui/react/inputswitch';
import { Aura } from '@mantle-ui/react/themes';

export function SpecificityDemo() {
    const [checked, setChecked] = useState(false);
    const css = \`
        @layer mantle {
            .layer-demo .my-switch-slider {
                outline-offset: 6px;
            }
        }

        .my-switch-slider {
            outline: 1px dashed currentColor;
            outline-offset: 2px;
        }
    \`;

    return (
        <MantleProvider value={{ theme: { preset: Aura, options: { cssLayer: true } } }}>
            <InputSwitch
                className="layer-demo"
                checked={checked}
                onChange={(e) => setChecked(e.value)}
                pt={{
                    slider: {
                        className: 'my-switch-slider'
                    }
                }}
            />
            <style>{css}</style>
        </MantleProvider>
    );
}
`
    };

    return (
        <DocSectionText {...props}>
            <p>
                CSS layers control which rules win when they set the same property. In normal author CSS, unlayered rules take precedence over layered rules, and later layers take precedence over earlier ones. Selector specificity is compared only
                after layer precedence. For <code>!important</code> declarations, layer precedence is reversed. See the <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer">CSS layer reference</a> for details.
            </p>
            <div className="grid m-0 mt-3 mb-4">
                <div className="col-12 lg:col-4 p-2">
                    <dl className="surface-card border-1 surface-border border-round-lg h-full m-0 p-3">
                        <dt className="font-semibold mb-2">Aura via MantleProvider</dt>
                        <dd className="m-0 line-height-3">
                            Unlayered by default. Set <code>theme.options.cssLayer: true</code> to use <code>mantle</code>, or pass <code>{"{ name: 'app-mantle' }"}</code> to name the layer. The same setting applies to <code>dt</code> styles.
                        </dd>
                    </dl>
                </div>
                <div className="col-12 lg:col-4 p-2">
                    <dl className="surface-card border-1 surface-border border-round-lg h-full m-0 p-3">
                        <dt className="font-semibold mb-2">Legacy styled mode</dt>
                        <dd className="m-0 line-height-3">
                            Shared structure and legacy theme rules generally use <code>primereact</code>. The provider option does not change imported stylesheets.
                        </dd>
                    </dl>
                </div>
                <div className="col-12 lg:col-4 p-2">
                    <dl className="surface-card border-1 surface-border border-round-lg h-full m-0 p-3">
                        <dt className="font-semibold mb-2">Unstyled mode</dt>
                        <dd className="m-0 line-height-3">Mantle skips its styled-mode rules. You decide whether to layer your own CSS.</dd>
                    </dl>
                </div>
            </div>
            <p>
                This example puts Aura in <code>mantle</code> and uses <code>pt</code> to attach a custom class to the switch slider. The outline sits 2px from the slider because the unlayered rule wins over the more specific 6px rule in{' '}
                <code>mantle</code>. Use <Link href="/theming/tokenized-styling/">design tokens</Link> when you want to change the theme’s values instead.
            </p>
            <div className="card flex justify-content-center">
                <MantleProvider value={{ theme: { preset: Aura, options: { cssLayer: true } } }}>
                    <InputSwitch
                        className="layer-demo"
                        checked={checked}
                        onChange={(e) => setChecked(e.value)}
                        pt={{
                            slider: {
                                className: 'my-switch-slider'
                            }
                        }}
                    />
                    <style>{css}</style>
                </MantleProvider>
            </div>
            <DocSectionCode code={code} hideToggleCode hideStackBlitz />
            <p>
                The same layer rules apply to locally scoped classes. See the <Link href="/theming/legacy/#cssmodules">CSS Modules</Link> example.
            </p>
        </DocSectionText>
    );
}
