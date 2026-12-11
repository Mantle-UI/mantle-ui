import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { InputGroup, InputGroupAddon } from '@/components/lib/inputgroup/InputGroup';
import { InputNumber } from '@/components/lib/inputnumber/InputNumber';

export function MultipleDoc(props) {
    const code = {
        basic: `
<InputGroup className="w-full md:w-30rem">
    <InputGroupAddon>
        <i className="pi pi-clock"></i>
    </InputGroupAddon>
    <InputGroupAddon>
        <i className="pi pi-star-fill"></i>
    </InputGroupAddon>
    <InputNumber placeholder="Price" />
    <InputGroupAddon>$</InputGroupAddon>
    <InputGroupAddon>.00</InputGroupAddon>
</InputGroup>
        `,
        javascript: `
import React from 'react'; 
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputNumber } from '@mantle-ui/react/inputnumber';

export default function MultipleDemo() {
    return (
        <div className="card flex justify-content-center">
            <InputGroup className="w-full md:w-30rem">
                <InputGroupAddon>
                    <i className="pi pi-clock"></i>
                </InputGroupAddon>
                <InputGroupAddon>
                    <i className="pi pi-star-fill"></i>
                </InputGroupAddon>
                <InputNumber placeholder="Price" />
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupAddon>.00</InputGroupAddon>
            </InputGroup>
        </div>
    )
}
        `,
        typescript: `
import React from 'react'; 
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputNumber } from '@mantle-ui/react/inputnumber';

export default function MultipleDemo() {
    return (
        <div className="card flex justify-content-center">
            <InputGroup className="w-full md:w-30rem">
                <InputGroupAddon>
                    <i className="pi pi-clock"></i>
                </InputGroupAddon>
                <InputGroupAddon>
                    <i className="pi pi-star-fill"></i>
                </InputGroupAddon>
                <InputNumber placeholder="Price" />
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupAddon>.00</InputGroupAddon>
            </InputGroup>
        </div>
    )
}
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>Multiple add-ons can be placed inside the same group.</p>
            </DocSectionText>
            <div className="card flex justify-content-center">
                <InputGroup className="w-full md:w-30rem">
                    <InputGroupAddon>
                        <i className="pi pi-clock" />
                    </InputGroupAddon>
                    <InputGroupAddon>
                        <i className="pi pi-star-fill" />
                    </InputGroupAddon>
                    <InputNumber placeholder="Price" />
                    <InputGroupAddon>$</InputGroupAddon>
                    <InputGroupAddon>.00</InputGroupAddon>
                </InputGroup>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
