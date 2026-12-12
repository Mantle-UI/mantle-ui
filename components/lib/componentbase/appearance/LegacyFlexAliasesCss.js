// Unprefixed names consumed by Mantle Flex utilities in existing applications.
const scales = ['gray', 'blue', 'green', 'yellow', 'cyan', 'pink', 'indigo', 'teal', 'orange', 'bluegray', 'purple', 'red'];
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

export const legacyFlexAliases = [...scales.flatMap((scale) => steps.map((step) => [`${scale}-${step}`, [scale, step]])), ['surface-section', ['surfaceSection']], ['surface-hover', ['surfaceHover']]];

export const LegacyFlexAliasesCss = ({ prefix, selector }) => `
${selector},
:where([data-mantle-theme-root], [data-mantle-color-scheme]) {
${legacyFlexAliases
    .map(([alias, path]) => {
        const name = path.join('-').replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());

        return `    --${alias}: var(--${prefix}-legacy-flex-${name});`;
    })
    .join('\n')}
}
`;
