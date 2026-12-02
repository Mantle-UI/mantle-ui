import Head from 'next/head';
import { DocSectionNav } from '@/components/doc/common/docsectionnav';
import { DocSections } from '@/components/doc/common/docsections';
import { SpecificityDoc } from '@/components/doc/csslayer/specificitydoc';
import { ResetDoc } from '@/components/doc/csslayer/resetdoc';
import { TailwindDoc } from '@/components/doc/csslayer/tailwinddoc';
import { BootstrapDoc } from '@/components/doc/csslayer/bootstrapdoc';
import { NormalizeDoc } from '@/components/doc/csslayer/normalizedoc';

const description = 'Control how Mantle UI styles, CSS resets, and your own overrides interact in styled mode.';

const CssLayerDoc = () => {
    const docs = [
        {
            id: 'specificity',
            label: 'Layer order and overrides',
            component: SpecificityDoc
        },
        {
            id: 'reset',
            label: 'Reset',
            component: ResetDoc
        },
        {
            id: 'libraries',
            label: 'Libraries',
            description: 'Layer order for common CSS libraries and resets.',
            children: [
                {
                    id: 'tailwind',
                    label: 'Tailwind CSS',
                    component: TailwindDoc
                },
                {
                    id: 'bootstrap',
                    label: 'Bootstrap',
                    component: BootstrapDoc
                },
                {
                    id: 'normalize',
                    label: 'Normalize',
                    component: NormalizeDoc
                }
            ]
        }
    ];

    return (
        <div>
            <Head>
                <title>CSS Layers - Mantle UI</title>
                <meta name="description" content={description} />
            </Head>
            <div className="doc">
                <div className="doc-main">
                    <div className="doc-intro">
                        <h1>CSS Layers</h1>
                        <p>{description}</p>
                    </div>
                    <DocSections docs={docs} />
                </div>
                <DocSectionNav docs={docs} />
            </div>
        </div>
    );
};

export default CssLayerDoc;
