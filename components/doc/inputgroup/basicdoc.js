import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { InputGroup, InputGroupAddon } from '@/components/lib/inputgroup/InputGroup';
import { InputNumber } from '@/components/lib/inputnumber/InputNumber';
import { InputText } from '@/components/lib/inputtext/InputText';
import Link from 'next/link';

export function BasicDoc(props) {
    const code = {
        basic: `
<InputGroup className="flex-1">
    <InputGroupAddon>
        <i className="pi pi-user"></i>
    </InputGroupAddon>
    <InputText placeholder="Username" />
</InputGroup>

<InputGroup className="flex-1">
    <InputGroupAddon>$</InputGroupAddon>
    <InputNumber placeholder="Price" />
    <InputGroupAddon>.00</InputGroupAddon>
</InputGroup>

<InputGroup className="flex-1">
    <InputGroupAddon>www</InputGroupAddon>
    <InputText placeholder="Website" />
</InputGroup>
        `,
        javascript: `
import React from 'react'; 
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputNumber } from '@mantle-ui/react/inputnumber';

export default function BasicDemo() {
    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <i className="pi pi-user"></i>
                </InputGroupAddon>
                <InputText placeholder="Username" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>$</InputGroupAddon>
                <InputNumber placeholder="Price" />
                <InputGroupAddon>.00</InputGroupAddon>
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>www</InputGroupAddon>
                <InputText placeholder="Website" />
            </InputGroup>
        </div>
    )
}
        `,
        typescript: `
import React from 'react'; 
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputNumber } from '@mantle-ui/react/inputnumber';

export default function BasicDemo() {
    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <i className="pi pi-user"></i>
                </InputGroupAddon>
                <InputText placeholder="Username" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>$</InputGroupAddon>
                <InputNumber placeholder="Price" />
                <InputGroupAddon>.00</InputGroupAddon>
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>www</InputGroupAddon>
                <InputText placeholder="Website" />
            </InputGroup>
        </div>
    )
}
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    An InputGroup is created by placing an input and any add-ons inside <code>InputGroup</code>. Use <code>InputGroupAddon</code> to add text or an icon before or after a field.
                </p>
                <p>
                    These examples work with classic CSS and runtime presets. See <Link href="#theming">Theming</Link> for a runtime example and how to keep existing HTML markup.
                </p>
            </DocSectionText>
            <div className="card flex flex-column md:flex-row gap-3">
                <InputGroup className="flex-1">
                    <InputGroupAddon>
                        <i className="pi pi-user" />
                    </InputGroupAddon>
                    <InputText placeholder="Username" />
                </InputGroup>

                <InputGroup className="flex-1">
                    <InputGroupAddon>$</InputGroupAddon>
                    <InputNumber placeholder="Price" />
                    <InputGroupAddon>.00</InputGroupAddon>
                </InputGroup>

                <InputGroup className="flex-1">
                    <InputGroupAddon>www</InputGroupAddon>
                    <InputText placeholder="Website" />
                </InputGroup>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
