import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function BasicDoc(props) {
    const code = {
        basic: `
<i className="mi mi-check"></i>
<i className="mi mi-times"></i>
<span className="mi mi-search"></span>
<span className="mi mi-user"></span>
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Use <code>mi mi-&#123;icon&#125;</code>, such as <code>mi mi-check</code>, on an <code>i</code> or <code>span</code> element. The old <code>pi</code> classes still work as compatibility aliases.
                </p>
            </DocSectionText>
            <div className="card flex justify-content-center gap-3">
                <i className="mi mi-check" />
                <i className="mi mi-times" />
                <span className="mi mi-search" />
                <span className="mi mi-user" />
            </div>
            <DocSectionCode code={code} hideToggleCode import hideStackBlitz />
        </>
    );
}
