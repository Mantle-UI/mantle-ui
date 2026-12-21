import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { MantleProvider } from '@/components/lib/api/MantleContext';
import { InputGroup, InputGroupAddon } from '@/components/lib/inputgroup/InputGroup';
import { InputText } from '@/components/lib/inputtext/InputText';
import { Aura } from '@/components/lib/themes/themes';
import Link from 'next/link';

const runtimeCode = {
    basic: `
import { MantleProvider } from '@mantle-ui/react/api';
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputText } from '@mantle-ui/react/inputtext';
import { Aura } from '@mantle-ui/react/themes';

<MantleProvider value={{ theme: { preset: Aura } }}>
    <InputGroup>
        <InputGroupAddon>$</InputGroupAddon>
        <InputText aria-label="Amount" />
        <InputGroupAddon>per item</InputGroupAddon>
    </InputGroup>
</MantleProvider>
    `
};

const legacyCode = {
    basic: `
<div className="p-inputgroup">
    <span className="p-inputgroup-addon">$</span>
    <InputText aria-label="Amount" />
    <span className="p-inputgroup-addon">per item</span>
</div>
    `
};

export function ThemingDoc(props) {
    return (
        <>
            <DocSectionText {...props}>
                <p>
                    <code>InputGroup</code> and <code>InputGroupAddon</code> work with an imported theme stylesheet or a runtime preset. With a runtime preset, <code>InputGroup</code> gives its add-ons and inputs a shared theme scope.
                </p>
            </DocSectionText>
            <div className="card">
                <MantleProvider value={{ theme: { preset: Aura } }}>
                    <InputGroup>
                        <InputGroupAddon>$</InputGroupAddon>
                        <InputText aria-label="Amount" />
                        <InputGroupAddon>per item</InputGroupAddon>
                    </InputGroup>
                </MantleProvider>
            </div>
            <DocSectionCode code={runtimeCode} />
            <p>
                Existing <code>p-inputgroup</code> and <code>p-inputgroup-addon</code> markup still works. With a runtime preset, plain markup must be inside a styled Mantle component, such as a <code>Card</code>, or use the document-wide{' '}
                <code>applyPreset</code> API. See <Link href="/theming/tokenized-styling/#tokenpresets">Tokenized Styling</Link>.
            </p>
            <DocSectionCode code={legacyCode} />
        </>
    );
}
