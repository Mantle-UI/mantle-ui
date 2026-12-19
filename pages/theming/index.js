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
                <meta name="description" content="Use generated static CSS or opt into runtime themes." />
            </Head>
            <div className="doc">
                <main className="doc-main">
                    <div className="doc-intro">
                        <h1>Theming</h1>
                        <p>One set of styles and design tokens, available as static CSS or runtime presets.</p>
                    </div>
                    <ul>
                        <li id="tokenpresets">
                            <Link href="/theming/tokenized-styling/">Runtime Themes</Link>: Opt in to presets, change a palette, and style individual components.
                        </li>
                        <li id="aura-reference-heading">
                            <Link href="/theming/token-reference/">Token Reference</Link>: Find supported tokens and compare their light and dark defaults.
                        </li>
                        <li>
                            <Link href="/theming/legacy/">Static CSS</Link>: Import one of the generated themes without loading the engine.
                        </li>
                    </ul>
                </main>
            </div>
        </>
    );
}
