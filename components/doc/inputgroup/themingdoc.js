import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { Card } from '@/components/lib/card/Card';
import { InputText } from '@/components/lib/inputtext/InputText';
import Link from 'next/link';

const code = {
    basic: `
import { Card } from '@mantle-ui/react/card';
import { InputText } from '@mantle-ui/react/inputtext';

// Render inside your MantleProvider with its runtime preset.
<Card>
    <div className="p-inputgroup">
        <span className="p-inputgroup-addon">€</span>
        <InputText aria-label="Amount" placeholder="Amount" />
        <span className="p-inputgroup-addon">per item</span>
    </div>
</Card>
    `
};

export function ThemingDoc(props) {
    return (
        <>
            <DocSectionText {...props}>
                <p>
                    <strong>Static theme CSS:</strong> Use the InputGroup markup from Basic as-is. The imported theme styles the input, wrapper and add-ons, even when they are not nested in another Mantle component.
                </p>
                <p>
                    <strong>Runtime preset on MantleProvider:</strong> Put the same markup inside an existing styled Mantle component, such as a Card. The provider does not render a DOM wrapper. Without a styled ancestor, a plain HTML add-on will not
                    inherit the preset, even if the Mantle input next to it does. If you need a standalone group, use static theme CSS or the document-wide token API, <code>applyPreset</code>.
                </p>
                <p>
                    See <Link href="/theming/tokenized-styling/#tokenpresets">Tokenized Styling</Link> for how to load either mode.
                </p>
            </DocSectionText>
            <div className="card">
                <Card>
                    <div className="p-inputgroup">
                        <span className="p-inputgroup-addon">€</span>
                        <InputText aria-label="Amount" placeholder="Amount" />
                        <span className="p-inputgroup-addon">per item</span>
                    </div>
                </Card>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
