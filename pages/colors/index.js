import { OverviewDoc } from '@/components/doc/colors/overviewdoc';
import { PaletteDoc } from '@/components/doc/colors/palettedoc';
import { SurfacesDoc } from '@/components/doc/colors/surfacesdoc';
import { DocSectionNav } from '@/components/doc/common/docsectionnav';
import { DocSections } from '@/components/doc/common/docsections';
import Head from 'next/head';

const IconsDoc = () => {
    const docs = [
        {
            id: 'overview',
            label: 'Overview',
            component: OverviewDoc
        },
        {
            id: 'surfaces',
            label: 'Surfaces',
            component: SurfacesDoc
        },
        {
            id: 'palette',
            label: 'Palette',
            component: PaletteDoc
        }
    ];

    return (
        <div>
            <Head>
                <title>Legacy Colors - MantleUI</title>
                <meta name="description" content="CSS color variables used by static Mantle theme stylesheets." />
            </Head>
            <div className="doc">
                <div className="doc-main">
                    <div className="doc-intro">
                        <h1>Legacy Colors</h1>
                        <p>CSS color variables used by static Mantle theme stylesheets.</p>
                    </div>
                    <DocSections docs={docs} />
                </div>
                <DocSectionNav docs={docs} />
            </div>
        </div>
    );
};

export default IconsDoc;
