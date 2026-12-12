import { DocSectionNav } from '@/components/doc/common/docsectionnav';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { DocSections } from '@/components/doc/common/docsections';
import { BuiltInThemesDoc } from '@/components/doc/theming/builtinthemesdoc';
import { CSSVariablesDoc } from '@/components/doc/theming/cssvariablesdoc';
import { MantleFlexDoc } from '@/components/doc/theming/primeflexdoc';
import { ScaleDoc } from '@/components/doc/theming/scaledoc';
import { CssInJsDoc } from '@/components/doc/theming/scopedstyling/cssinjsdoc';
import { CSSModulesDoc } from '@/components/doc/theming/scopedstyling/cssmodulesdoc';
import { NamedClassDoc } from '@/components/doc/theming/scopedstyling/namedclassdoc';
import { SwitchThemesDoc } from '@/components/doc/theming/switchthemesdoc';
import { UtilsDoc } from '@/components/doc/theming/utilsdoc';
import Head from 'next/head';

function LegacyArchitecture(props) {
    return (
        <DocSectionText {...props}>
            <p>Mantle builds static stylesheets from the same component rules and design tokens as its runtime presets. Import a stylesheet without loading the runtime or setting a preset in MantleProvider.</p>
        </DocSectionText>
    );
}

function LegacyCustomTheme(props) {
    return (
        <DocSectionText {...props}>
            <p>To customize an existing static theme, load your own CSS after the theme stylesheet and override its variables or selectors. Mantle does not publish matching Sass sources for its static themes.</p>
        </DocSectionText>
    );
}

const LegacyThemingDoc = () => {
    const docs = [
        {
            id: 'architecture',
            label: 'Architecture',
            component: LegacyArchitecture
        },
        {
            id: 'builtinthemes',
            label: 'Built-in Themes',
            component: BuiltInThemesDoc
        },
        {
            id: 'switchthemes',
            label: 'Switch Themes',
            component: SwitchThemesDoc
        },
        {
            id: 'customtheme',
            label: 'Custom Theme',
            component: LegacyCustomTheme
        },
        {
            id: 'scopedstyling',
            label: 'Scoped Styling',
            description: `Designer themes apply a global skin to the library, in case you need to change the style of a particular component,
                you may use a named class, CSS Modules or a CSS-in-JS solution like styled-jsx. A video tutorial that goes through the alternatives below is available.`,
            content: (
                <div className="video-container">
                    <iframe width="560" height="315" src="https://www.youtube.com/embed/3pO79DdPpiU" frameBorder="0" allowFullScreen="true" title="Scoped CSS with MantleUI" />
                </div>
            ),
            children: [
                {
                    id: 'namedclass',
                    label: 'Named Class',
                    component: NamedClassDoc
                },
                {
                    id: 'cssmodules',
                    label: 'CSS Modules',
                    component: CSSModulesDoc
                },
                {
                    id: 'cssinjs',
                    label: 'CSS in JS',
                    component: CssInJsDoc
                }
            ]
        },
        {
            id: 'scale',
            label: 'Scale',
            component: ScaleDoc
        },
        {
            id: 'mantleflex',
            label: 'MantleFlex',
            component: MantleFlexDoc
        },
        {
            id: 'utils',
            label: 'Utils',
            component: UtilsDoc
        },
        {
            id: 'cssvariables',
            label: 'CSS Variables',
            component: CSSVariablesDoc
        }
    ];

    return (
        <div>
            <Head>
                <title>Static CSS Themes - MantleUI</title>
                <meta name="description" content="Use token-generated stylesheets without running the theming engine." />
            </Head>
            <div className="doc">
                <div className="doc-main">
                    <div className="doc-intro">
                        <h1>Static CSS Themes</h1>
                        <p>Use prebuilt theme stylesheets and customize them with CSS.</p>
                    </div>
                    <DocSections docs={docs} />
                </div>
                <DocSectionNav docs={docs} />
            </div>
        </div>
    );
};

export default LegacyThemingDoc;
