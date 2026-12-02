/** Canvas renderer defaults are read from these aliases by the Chart component. */
export const auraChartComponents = {
    chart: {
        root: { background: 'transparent', color: '{text.color}', borderRadius: '{borderRadius.md}', padding: '0' },
        renderer: {
            textColor: '{text.color}',
            mutedColor: '{text.mutedColor}',
            gridColor: '{surface.border}',
            borderColor: '{surface.border}',
            backgroundColor: '{surface.card}',
            primaryColor: '{primary.color}',
            secondaryColor: '{surface.500}',
            successColor: '{green.500}',
            infoColor: '{sky.500}',
            warningColor: '{orange.500}',
            dangerColor: '{red.500}',
            helpColor: '{purple.500}',
            tooltipBackground: '{surface.overlay}',
            tooltipColor: '{text.color}',
            tooltipBorderColor: '{surface.border}',
            tooltipBorderWidth: '1'
        }
    }
};
