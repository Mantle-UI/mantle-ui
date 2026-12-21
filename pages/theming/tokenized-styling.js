import { SelectiveStaticDoc } from '@/components/doc/theming/selectivestaticdoc';
import { TokenPresetsDoc } from '@/components/doc/theming/tokenpresetsdoc';
import Head from 'next/head';

export default function TokenizedStylingPage() {
    return (
        <>
            <Head>
                <title>Tokenized Styling - MantleUI</title>
                <meta name="description" content="Set up Aura and customize Mantle UI with design tokens." />
            </Head>
            <div className="doc">
                <main className="doc-main">
                    <div className="doc-intro">
                        <h1>Tokenized Styling</h1>
                    </div>
                    <TokenPresetsDoc id="tokenpresets" label="Getting Started" />
                    <SelectiveStaticDoc id="selective-static-aura" label="Static Aura per component" />
                </main>
            </div>
        </>
    );
}
