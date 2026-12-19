const rendererParts = [
    'textColor',
    'mutedColor',
    'gridColor',
    'borderColor',
    'backgroundColor',
    'primaryColor',
    'secondaryColor',
    'successColor',
    'infoColor',
    'warningColor',
    'dangerColor',
    'helpColor',
    'tooltipBackground',
    'tooltipColor',
    'tooltipBorderColor',
    'tooltipBorderWidth'
];

const kebab = (value) => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Stable internal aliases let a renderer follow any configured token prefix. */
export const ChartCss = ({ prefix = 'mantle' } = {}) => `.mantle-chart {
    background: var(--${prefix}-chart-root-background);
    color: var(--${prefix}-chart-root-color);
    border-radius: var(--${prefix}-chart-root-border-radius);
    padding: var(--${prefix}-chart-root-padding);
${rendererParts.map((key) => `    --mantle-chart-theme-${kebab(key)}: var(--${prefix}-chart-renderer-${kebab(key)});`).join('\n')}
}
`;
