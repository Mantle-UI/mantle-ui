import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { legacyThemeNames } from '@/components/lib/themes/LegacyPresetsNames';

const themeNames = ['aura', 'aura-light-emerald', 'aura-dark-emerald', ...legacyThemeNames];
const imports = { basic: themeNames.map((name) => "import '@mantle-ui/react/themes/" + name + ".css';").join('\n') };

export function BuiltInThemesDoc(props) {
    return (
        <DocSectionText {...props}>
            <p>Pick one of these generated stylesheets. Each uses the same component rules and token values as its runtime preset. No theming JavaScript or build flag is needed.</p>
            <p>
                Aura follows the OS color scheme. The named light and dark variants use the scheme in their name. If you already import a bundled theme from the old <code>resources/themes</code> path, it resolves to the corresponding generated theme.
            </p>
            <DocSectionCode code={imports} hideToggleCode import hideStackBlitz codeClassName="h-20rem overflow-auto" />
        </DocSectionText>
    );
}
