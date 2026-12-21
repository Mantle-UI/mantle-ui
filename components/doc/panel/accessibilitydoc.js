import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function AccessibilityDoc() {
    const code = {
        basic: `
<Panel header={<span id="account-title">Account settings</span>} toggleable
    pt={{ toggler: { 'aria-labelledby': 'account-title' } }}>
    Content
</Panel>
        `
    };

    return (
        <DocSectionText id="accessibility" label="Accessibility">
            <h3>Screen Reader</h3>
            <p>
                The toggle button uses <i>aria-controls</i> to refer to the content and <i>aria-expanded</i> to report whether it is open. A text header names the button by default. For a custom header, set <i>aria-label</i> or <i>aria-labelledby</i>{' '}
                via <i>pt.toggler</i>.
            </p>
            <p>
                The content uses <i>region</i>, defines an id that matches the <i>aria-controls</i> of the content toggle button and <i>aria-labelledby</i> referring to the id of the header.
            </p>

            <DocSectionCode code={code} hideToggleCode import hideStackBlitz />

            <h3>Content Toggle Button Keyboard Support</h3>
            <div className="doc-tablewrapper">
                <table className="doc-table">
                    <thead>
                        <tr>
                            <th>Key</th>
                            <th>Function</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <i>tab</i>
                            </td>
                            <td>Moves focus to the next the focusable element in the page tab sequence.</td>
                        </tr>
                        <tr>
                            <td>
                                <i>shift</i> + <i>tab</i>
                            </td>
                            <td>Moves focus to the previous the focusable element in the page tab sequence.</td>
                        </tr>
                        <tr>
                            <td>
                                <i>enter</i>
                            </td>
                            <td>Toggles the visibility of the content.</td>
                        </tr>
                        <tr>
                            <td>
                                <i>space</i>
                            </td>
                            <td>Toggles the visibility of the content.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </DocSectionText>
    );
}
