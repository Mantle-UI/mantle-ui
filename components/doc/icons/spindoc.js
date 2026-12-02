import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function SpinDoc(props) {
    const code = {
        basic: `
<i className="mi mi-spin mi-spinner" style={{ fontSize: '2rem' }}></i>
<i className="mi mi-spin mi-cog" style={{ fontSize: '2rem' }}></i>
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Special <i>mi-spin</i> class applies infinite rotation to an icon.
                </p>
            </DocSectionText>
            <div className="card flex justify-content-center gap-3">
                <i className="mi mi-spin mi-spinner" style={{ fontSize: '2rem' }} />
                <i className="mi mi-spin mi-cog" style={{ fontSize: '2rem' }} />
            </div>
            <DocSectionCode code={code} hideToggleCode import hideStackBlitz />
        </>
    );
}
