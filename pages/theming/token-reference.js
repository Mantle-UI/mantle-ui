import { AuraTokenReference } from '@/components/doc/theming/auratokenreference';
import Head from 'next/head';
import Link from 'next/link';

export default function TokenReferencePage() {
    return (
        <>
            <Head>
                <title>Aura Token Reference - MantleUI</title>
                <meta name="description" content="Search Aura design tokens and compare the light and dark defaults." />
            </Head>
            <div className="doc">
                <main className="doc-main">
                    <div className="doc-intro">
                        <h1>Token Reference</h1>
                        <p>
                            New to Aura? See the <Link href="/theming/tokenized-styling/">Tokenized Styling guide</Link> for setup and examples.
                        </p>
                    </div>
                    <AuraTokenReference />
                </main>
            </div>
        </>
    );
}
