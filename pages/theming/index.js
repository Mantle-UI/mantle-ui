import { withBasePath } from '@/components/utils/utils';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';

const legacySections = new Set(['architecture', 'builtinthemes', 'switchthemes', 'customtheme', 'scopedstyling', 'namedclass', 'cssmodules', 'cssinjs', 'scale', 'mantleflex', 'utils', 'cssvariables']);
const movedSections = {
    tokenpresets: '/theming/tokenized-styling/#tokenpresets',
    'aura-reference-heading': '/theming/token-reference/#aura-reference-heading'
};

export default function ThemingDoc() {
    useEffect(() => {
        const followMovedSection = () => {
            const section = window.location.hash.slice(1);
            const destination = Object.hasOwn(movedSections, section) ? movedSections[section] : legacySections.has(section) ? '/theming/legacy/#' + section : undefined;

            if (destination) {
                window.location.replace(withBasePath(destination));
            }
        };

        followMovedSection();
        window.addEventListener('hashchange', followMovedSection);

        return () => window.removeEventListener('hashchange', followMovedSection);
    }, []);

    return (
        <>
            <Head>
                <title>Theming - MantleUI</title>
                <meta name="description" content="Choose between tokenized styling and existing CSS themes in Mantle UI." />
            </Head>
            <div className="doc">
                <main className="doc-main">
                    <div className="doc-intro">
                        <h1>Theming</h1>
                        <p>Use Aura design tokens for new custom themes, or keep the CSS theme workflow your app already uses.</p>
                    </div>
                    <ul>
                        <li id="tokenpresets">
                            <Link href="/theming/tokenized-styling/">Tokenized Styling</Link>: Set up Aura, change a palette, and style individual components.
                        </li>
                        <li id="aura-reference-heading">
                            <Link href="/theming/token-reference/">Token Reference</Link>: Find supported tokens and compare their light and dark defaults.
                        </li>
                        <li>
                            <Link href="/theming/legacy/">Legacy CSS</Link>: Use prebuilt theme stylesheets and customize them with CSS.
                        </li>
                    </ul>
                </main>
            </div>
        </>
    );
}
