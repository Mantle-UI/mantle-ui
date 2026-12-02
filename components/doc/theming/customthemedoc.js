import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';

export function CustomThemeDoc(props) {
    const code = {
        basic: `
import '@mantle-ui/react/resources/themes/lara-light-blue/theme.css';
import './theme-overrides.css';
        `
    };

    return (
        <DocSectionText {...props}>
            <p>For a new customization, start with a built-in MantleUI theme and load your own stylesheet after it.</p>
            <DocSectionCode code={code} hideToggleCode import hideStackBlitz />
            <p>
                In your stylesheet, override the CSS variables listed under CSS Variables where the theme uses them. Not every style in a legacy theme uses a CSS variable, so you may need CSS rules for individual components. See Scoped Styling for
                examples.
            </p>

            <h3>Legacy Sass themes</h3>
            <p>
                The upstream <a href="https://github.com/primefaces/primereact-sass-theme">primereact-sass-theme</a> repository targets PrimeReact. Its releases do not correspond to MantleUI versions. If you already maintain a custom Sass theme, you
                can continue to load its compiled CSS, but check it against the MantleUI version you use.
            </p>
            <p>
                <a href="https://github.com/Mantle-UI/mantle-ui/issues/420">Aura-style token theming</a> is in development and is not required for the CSS override approach above.
            </p>
        </DocSectionText>
    );
}
