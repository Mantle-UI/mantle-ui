import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import Link from 'next/link';

export function TailwindDoc(props) {
    const code = {
        basic: `
@layer theme, base, primereact, mantle, components, utilities;

@import "tailwindcss";
`
    };

    return (
        <DocSectionText {...props}>
            <p>
                With Tailwind CSS v4, declare this order in your global stylesheet and set <code>theme.options.cssLayer: true</code> for Aura. Tailwind’s <a href="https://tailwindcss.com/docs/preflight">Preflight reset</a> runs in <code>base</code>,
                below Mantle’s styles, while <code>utilities</code> comes after Mantle so utilities can override them for normal declarations. If Aura is left unlayered, Tailwind’s layered utilities do not win over its unlayered rules.
            </p>
            <DocSectionCode code={code} hideToggleCode importCode hideStackBlitz />
            <p>
                To reuse Mantle token values in your utilities, see <Link href="/theming/tokenized-styling/">Tokenized Styling</Link>.
            </p>
        </DocSectionText>
    );
}
