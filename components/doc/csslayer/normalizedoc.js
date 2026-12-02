import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function NormalizeDoc(props) {
    const code = {
        basic: `
@layer normalize, primereact, mantle;

@import "normalize.css" layer(normalize);
`
    };

    return (
        <DocSectionText {...props}>
            <p>Import Normalize into a lower-priority layer to keep its defaults from overriding Mantle’s layered component rules.</p>
            <DocSectionCode code={code} hideToggleCode importCode hideStackBlitz />
        </DocSectionText>
    );
}
