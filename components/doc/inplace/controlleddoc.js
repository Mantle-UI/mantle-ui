import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { Button } from '@/components/lib/button/Button';
import { Inplace, InplaceContent, InplaceDisplay } from '@/components/lib/inplace/Inplace';
import { InputText } from '@/components/lib/inputtext/InputText';
import { useState } from 'react';

const code = {
    basic: `
import { useState } from 'react';
import { Button } from '@mantle-ui/react/button';
import { Inplace, InplaceContent, InplaceDisplay } from '@mantle-ui/react/inplace';
import { InputText } from '@mantle-ui/react/inputtext';

export default function ControlledInplace() {
    const [active, setActive] = useState(false);

    return (
        <div className="flex align-items-start gap-3">
            <Inplace active={active} onToggle={(event) => setActive(event.value)} closable>
                <InplaceDisplay>Edit name</InplaceDisplay>
                <InplaceContent><InputText aria-label="Name" autoFocus /></InplaceContent>
            </Inplace>
            <Button label={active ? 'Close from parent' : 'Open from parent'} onClick={() => setActive(!active)} />
        </div>
    );
}
    `
};

export function ControlledDoc(props) {
    const [active, setActive] = useState(false);

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Pass <code>active</code> and <code>onToggle</code> when the parent owns the state. An interaction inside Inplace requests a change through <code>onToggle</code>; the parent may accept it by updating <code>active</code> or leave
                    the display as-is.
                </p>
                <p>
                    <code>onOpen</code> and <code>onClose</code> receive the original browser event once per respective user action. Changing <code>active</code> from the parent does not replay those callbacks or emit another toggle request.
                </p>
            </DocSectionText>
            <div className="card flex align-items-start gap-3">
                <Inplace active={active} onToggle={(event) => setActive(event.value)} closable>
                    <InplaceDisplay>Edit name</InplaceDisplay>
                    <InplaceContent>
                        <InputText aria-label="Name" autoFocus />
                    </InplaceContent>
                </Inplace>
                <Button label={active ? 'Close from parent' : 'Open from parent'} onClick={() => setActive(!active)} />
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
