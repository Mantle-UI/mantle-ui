import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function ResetDoc(props) {
    const code = {
        basic: `
/* Order */
@layer reset, primereact, mantle;

/* Reset CSS */
@layer reset {
    button,
    input {
        /* CSS to Reset */
    }
}
`
    };

    return (
        <DocSectionText {...props}>
            <p>
                Put global reset rules in a layer before Mantle’s layers. An unlayered reset can override layered component styling even if the reset uses a simple selector like <code>button</code>. Declare the order in your global stylesheet before
                any of these layers are introduced. If you named Aura’s layer yourself, use that name in place of <code>mantle</code>.
            </p>
            <DocSectionCode code={code} hideToggleCode importCode hideStackBlitz />
        </DocSectionText>
    );
}
