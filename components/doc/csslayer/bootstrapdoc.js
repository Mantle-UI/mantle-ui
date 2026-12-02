import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function BootstrapDoc(props) {
    const code = {
        basic: `
@layer bootstrap-reboot, primereact, mantle;

@import "bootstrap-reboot.css" layer(bootstrap-reboot);
`
    };

    return (
        <DocSectionText {...props}>
            <p>If you import Bootstrap’s Reboot stylesheet, give it a lower-priority layer so Mantle’s layered component rules can take precedence.</p>
            <DocSectionCode code={code} hideToggleCode importCode hideStackBlitz />
        </DocSectionText>
    );
}
