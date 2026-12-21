import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

const basic = `
import { Button } from '@mantle-ui/react/static/aura/button';

export default function App() {
    return <Button label="Save" />;
}
`;

export function SelectiveStaticDoc(props) {
    return (
        <section>
            <DocSectionText {...props}>
                <p>
                    Use a component path such as <code>@mantle-ui/react/static/aura/button</code> to use Aura without the runtime theme engine. Entries share the same component stylesheet and load token values for the component and its built-in
                    dependencies. No extra CSS import or build setting is needed. Aura follows the system light or dark setting.
                </p>
            </DocSectionText>
            <DocSectionCode code={{ basic }} hideToggleCode hideStackBlitz />
            <p>
                Use the matching static Aura import for components you render inside your own templates. If your app relies on arbitrary Mantle class names or references default tokens from components it does not import, keep the regular component
                imports and load <code>@mantle-ui/react/themes/aura.css</code> for the full set of defaults. Use one of these static approaches, not both.
            </p>
        </section>
    );
}
