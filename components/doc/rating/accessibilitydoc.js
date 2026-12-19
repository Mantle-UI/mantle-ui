import { DocSectionText } from '@/components/doc/common/docsectiontext';

import Link from 'next/link';

export function AccessibilityDoc() {
    return (
        <DocSectionText id="accessibility" label="Accessibility">
            <h3>Screen Reader</h3>
            <p>
                Rating exposes its stars as a radio group. Give the group a name using <i>aria-label</i> or <i>aria-labelledby</i>. Star labels use <i>star</i> and <i>stars</i> in the <Link href="/locale">locale</Link> API. When available, Clear is a
                separate button.
            </p>

            <h3>Keyboard Support</h3>
            <p>A rating has one tab stop for its stars, plus a separate stop for Clear if shown. Disabled and read-only ratings have no tab stop.</p>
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
                            <td>Enters the stars on the selected value, or on the first star if no value is set.</td>
                        </tr>
                        <tr>
                            <td>
                                <span className="inline-flex flex-column">
                                    <i className="mb-1">left arrow</i>
                                    <i>up arrow</i>
                                </span>
                            </td>
                            <td>Selects and focuses the previous star, wrapping to the last. Left and Right swap in RTL.</td>
                        </tr>
                        <tr>
                            <td>
                                <span className="inline-flex flex-column">
                                    <i className="mb-1">right arrow</i>
                                    <i>down arrow</i>
                                </span>
                            </td>
                            <td>Selects and focuses the next star, wrapping to the first.</td>
                        </tr>
                        <tr>
                            <td>
                                <i>space</i> or <i>enter</i>
                            </td>
                            <td>Selects the focused star. On Clear, removes the value and moves focus to the first star.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </DocSectionText>
    );
}
