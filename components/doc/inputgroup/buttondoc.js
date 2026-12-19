import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { InputGroup } from '@/components/lib/inputgroup/InputGroup';
import { Button } from '@/components/lib/button/Button';
import { InputText } from '@/components/lib/inputtext/InputText';

export function ButtonDoc(props) {
    const code = {
        basic: `
<InputGroup className="flex-1">
    <Button label="Search" />
    <InputText placeholder="Keyword" />
</InputGroup>

<InputGroup className="flex-1">
    <InputText placeholder="Keyword" />
    <Button icon="pi pi-search" className="p-button-warning" />
</InputGroup>

<InputGroup className="flex-1">
    <Button icon="pi pi-check" className="p-button-success" />
    <InputText placeholder="Vote" />
    <Button icon="pi pi-times" className="p-button-danger" />
</InputGroup>
        `,
        javascript: `
import React from 'react'; 
import { InputGroup } from '@mantle-ui/react/inputgroup';
import { InputNumber } from '@mantle-ui/react/inputnumber';
import { InputText } from '@mantle-ui/react/inputtext';
import { Button } from '@mantle-ui/react/button';

export default function ButtonDemo() {
    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <Button label="Search" />
                <InputText placeholder="Keyword" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputText placeholder="Keyword" />
                <Button icon="pi pi-search" className="p-button-warning" />
            </InputGroup>

            <InputGroup className="flex-1">
                <Button icon="pi pi-check" className="p-button-success" />
                <InputText placeholder="Vote" />
                <Button icon="pi pi-times" className="p-button-danger" />
            </InputGroup>
        </div>
    )
}
        `,
        typescript: `
import React from 'react'; 
import { InputGroup } from '@mantle-ui/react/inputgroup';
import { InputNumber } from '@mantle-ui/react/inputnumber';
import { InputText } from '@mantle-ui/react/inputtext';
import { Button } from '@mantle-ui/react/button';

export default function ButtonDemo() {
    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <Button label="Search" />
                <InputText placeholder="Keyword" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputText placeholder="Keyword" />
                <Button icon="pi pi-search" className="p-button-warning" />
            </InputGroup>

            <InputGroup className="flex-1">
                <Button icon="pi pi-check" className="p-button-success" />
                <InputText placeholder="Vote" />
                <Button icon="pi pi-times" className="p-button-danger" />
            </InputGroup>
        </div>
    )
}
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>Buttons can be placed at either side of an input element.</p>
            </DocSectionText>
            <div className="card flex flex-column md:flex-row gap-3">
                <InputGroup className="flex-1">
                    <Button label="Search" />
                    <InputText placeholder="Keyword" />
                </InputGroup>

                <InputGroup className="flex-1">
                    <InputText placeholder="Keyword" />
                    <Button icon="pi pi-search" className="p-button-warning" />
                </InputGroup>

                <InputGroup className="flex-1">
                    <Button icon="pi pi-check" className="p-button-success" />
                    <InputText placeholder="Vote" />
                    <Button icon="pi pi-times" className="p-button-danger" />
                </InputGroup>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
