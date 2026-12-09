import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { InputGroup, InputGroupAddon } from '@/components/lib/inputgroup/InputGroup';
import { Checkbox } from '@/components/lib/checkbox/Checkbox';
import { InputText } from '@/components/lib/inputtext/InputText';
import { RadioButton } from '@/components/lib/radiobutton/RadioButton';
import { useState } from 'react';

export function CheckboxDoc(props) {
    const [checked1, setChecked1] = useState(false);
    const [checked2, setChecked2] = useState(false);
    const [radioValue, setRadioValue] = useState('');

    const code = {
        basic: `
<InputGroup className="flex-1">
    <InputText placeholder="Price" />
    <InputGroupAddon>
        <RadioButton name="rb1" value="rb1" checked={radioValue === 'rb1'} onChange={(e) => setRadioValue(e.value)} />
    </InputGroupAddon>
</InputGroup>

<InputGroup className="flex-1">
    <InputGroupAddon>
        <Checkbox checked={checked1} onChange={(e) => setChecked1(!checked1)} />
    </InputGroupAddon>
    <InputText placeholder="Username" />
</InputGroup>

<InputGroup className="flex-1">
    <InputGroupAddon>
        <Checkbox checked={checked2} onChange={(e) => setChecked2(!checked2)} />
    </InputGroupAddon>
    <InputText placeholder="Website" />
    <InputGroupAddon>
        <RadioButton name="rb2" value="rb2" checked={radioValue === 'rb2'} onChange={(e) => setRadioValue(e.value)} />
    </InputGroupAddon>
</InputGroup>
        `,
        javascript: `
import React, { useState } from 'react';
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputText } from '@mantle-ui/react/inputtext';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { RadioButton } from '@mantle-ui/react/radiobutton';

export default function CheckboxDoc() {
    const [checked1, setChecked1] = useState(false);
    const [checked2, setChecked2] = useState(false);
    const [radioValue, setRadioValue] = useState('');

    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <InputText placeholder="Price" />
                <InputGroupAddon>
                    <RadioButton name="rb1" value="rb1" checked={radioValue === 'rb1'} onChange={(e) => setRadioValue(e.value)} />
                </InputGroupAddon>
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <Checkbox checked={checked1} onChange={(e) => setChecked1(!checked1)} />
                </InputGroupAddon>
                <InputText placeholder="Username" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <Checkbox checked={checked2} onChange={(e) => setChecked2(!checked2)} />
                </InputGroupAddon>
                <InputText placeholder="Website" />
                <InputGroupAddon>
                    <RadioButton name="rb2" value="rb2" checked={radioValue === 'rb2'} onChange={(e) => setRadioValue(e.value)} />
                </InputGroupAddon>
            </InputGroup>
        </div>
    )
}
        `,
        typescript: `
import React, { useState } from 'react';
import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';
import { InputText } from '@mantle-ui/react/inputtext';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { RadioButton } from '@mantle-ui/react/radiobutton';

export default function CheckboxDoc() {
    const [checked1, setChecked1] = useState<boolean>(false);
    const [checked2, setChecked2] = useState<boolean>(false);
    const [radioValue, setRadioValue] = useState<string>('');

    return (
        <div className="card flex flex-column md:flex-row gap-3">
            <InputGroup className="flex-1">
                <InputText placeholder="Price" />
                <InputGroupAddon>
                    <RadioButton name="rb1" value="rb1" checked={radioValue === 'rb1'} onChange={(e: RadioButtonChangeEvent) => setRadioValue(e.value)} />
                </InputGroupAddon>
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <Checkbox checked={checked1} onChange={(e : CheckboxChangeEvent) => setChecked1(!checked1)} />
                </InputGroupAddon>
                <InputText placeholder="Username" />
            </InputGroup>

            <InputGroup className="flex-1">
                <InputGroupAddon>
                    <Checkbox checked={checked2} onChange={(e : CheckboxChangeEvent) => setChecked2(!checked2)} />
                </InputGroupAddon>
                <InputText placeholder="Website" />
                <InputGroupAddon>
                    <RadioButton name="rb2" value="rb2" checked={radioValue === 'rb2'} onChange={(e: RadioButtonChangeEvent) => setRadioValue(e.value)} />
                </InputGroupAddon>
            </InputGroup>
        </div>
    )
}
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>Checkbox and RadioButton components can be combined with an input element under the same group.</p>
            </DocSectionText>
            <div className="card flex flex-column md:flex-row gap-3">
                <InputGroup className="flex-1">
                    <InputText placeholder="Price" />
                    <InputGroupAddon>
                        <RadioButton name="rb1" value="rb1" checked={radioValue === 'rb1'} onChange={(e) => setRadioValue(e.value)} />
                    </InputGroupAddon>
                </InputGroup>

                <InputGroup className="flex-1">
                    <InputGroupAddon>
                        <Checkbox checked={checked1} onChange={(e) => setChecked1(!checked1)} />
                    </InputGroupAddon>
                    <InputText placeholder="Username" />
                </InputGroup>

                <InputGroup className="flex-1">
                    <InputGroupAddon>
                        <Checkbox checked={checked2} onChange={(e) => setChecked2(!checked2)} />
                    </InputGroupAddon>
                    <InputText placeholder="Website" />
                    <InputGroupAddon>
                        <RadioButton name="rb2" value="rb2" checked={radioValue === 'rb2'} onChange={(e) => setRadioValue(e.value)} />
                    </InputGroupAddon>
                </InputGroup>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
