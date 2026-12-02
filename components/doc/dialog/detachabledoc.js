import { useState } from 'react';
import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { Button } from '@/components/lib/button/Button';
import { Dialog } from '@/components/lib/dialog/Dialog';
import { InputText } from '@/components/lib/inputtext/InputText';

const code = {
    basic: `
const [detached, setDetached] = useState(false);

<Button label="Open draft" onClick={() => setVisible(true)} />
<Dialog header="Draft notes" visible={visible} maximizable detachable detached={detached} onDetachedChange={setDetached} onHide={() => setVisible(false)}>
    <InputText aria-label="Draft notes" defaultValue="Edit this text before detaching." />
</Dialog>
    `
};

export function DetachableDoc(props) {
    const [visible, setVisible] = useState(false);
    const [detached, setDetached] = useState(false);

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Enable <i>detachable</i> to add a header button that opens the dialog in a separate browser window. Type a draft, detach the dialog, then reattach it. The draft stays in the same input.
                </p>
                <p>
                    Use the attach button to move the dialog back. Closing either the browser window or the dialog calls <i>onHide</i>. The dialog opens attached the next time. If the browser blocks the popup, the dialog remains on the page.
                    Detaching requires the standard dialog header.
                </p>
                <p>
                    To manage the popup state yourself, pass <i>detached</i> and update it from <i>onDetachedChange</i>. Setting <i>detached</i> to false reattaches the dialog. Browsers can block programmatic popups, so prefer the header button to
                    open one.
                </p>
            </DocSectionText>
            <div className="card flex justify-content-center">
                <Button label="Open draft" onClick={() => setVisible(true)} />
                <Dialog header="Draft notes" visible={visible} maximizable detachable detached={detached} onDetachedChange={setDetached} onHide={() => setVisible(false)}>
                    <InputText aria-label="Draft notes" defaultValue="Edit this text before detaching." />
                </Dialog>
            </div>
            <DocSectionCode code={code} hideToggleCode hideStackBlitz />
        </>
    );
}
