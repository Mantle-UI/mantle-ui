import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function SwitchThemesDoc(props) {
    const code1 = {
        basic: `
import { MantleContext } from '@mantle-ui/react/api';

// Use in a component
const { changeTheme } = useContext(MantleContext);

changeTheme(currentTheme: string, newTheme: string, linkElementId: string, callback: Function)
        `
    };

    const code2 = {
        basic: `
<link id="theme-link" rel="stylesheet" href="/mantle/themes/lara-light-blue.css">
        `
    };

    const code3 = {
        basic: `
<Head>
    <link id="theme-link" rel="stylesheet" href="/mantle/themes/lara-light-blue.css">
</Head>
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    For static CSS, host the generated <code>themes</code> folder and any referenced <code>resources</code> together, preserving their relative paths. For example, copy them under <code>public/mantle</code>.
                </p>
                <p>
                    Link the initial stylesheet in your page head. Use <code>changeTheme</code> to replace that link after the new sheet loads, without importing the runtime engine. If the application needs to change token values without requesting a
                    new CSS file, opt into runtime theming instead.
                </p>
            </DocSectionText>
            <DocSectionCode code={code1} hideToggleCode import hideStackBlitz />
            <div className="doc-section-description">
                <p>
                    If you have access to the <i>index.html</i> directly, the link can be placed at head section.
                </p>
            </div>
            <DocSectionCode code={code2} hideToggleCode import hideStackBlitz />
            <div className="doc-section-description">
                <p>
                    <a href="https://nextjs.org/">Next.js</a> applications can configure the link element using <a href="https://nextjs.org/docs/api-reference/next/head">next/head</a> component or custom{' '}
                    <a href="https://nextjs.org/docs/advanced-features/custom-document">document</a>.
                </p>
            </div>
            <DocSectionCode code={code3} hideToggleCode import hideStackBlitz />
        </>
    );
}
