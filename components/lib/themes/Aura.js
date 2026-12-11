import { auraAdvancedComponents } from './AuraAdvanced';
import { auraChartComponents } from './AuraChart';
import { auraContainerComponents } from './AuraContainers';
import { auraDataComponents } from './AuraData';
import { auraFeedbackComponents } from './AuraFeedback';
import { auraFormComponents } from './AuraForms';
import { auraMediaComponents } from './AuraMedia';
import { auraNavigationComponents } from './AuraNavigation';
import { auraOverlayComponents } from './AuraOverlays';
import { auraSelectionComponents } from './AuraSelections';
import { auraSpecialFormComponents } from './AuraSpecialForms';
import { auraLegacyFlexTokens } from './AuraLegacyFlexTokens';
import { createRuntimeAppearance, mergePreset as definePreset, withPresetStyles } from '../themecompiler/themecompiler';

/**
 * Mantle's Aura preset supplies values for the styled component token contract.
 */
const basePreset = {
    extend: { legacyFlex: auraLegacyFlexTokens },
    primitive: {
        borderRadius: {
            sm: '4px',
            md: '6px',
            lg: '8px',
            xl: '12px'
        },
        emerald: {
            50: '#ecfdf5',
            100: '#d1fae5',
            200: '#a7f3d0',
            300: '#6ee7b7',
            400: '#34d399',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b',
            950: '#022c22'
        },
        green: {
            500: '#22c55e',
            600: '#16a34a',
            700: '#15803d',
            800: '#166534',
            950: '#052e16'
        },
        sky: {
            500: '#0ea5e9',
            600: '#0284c7',
            700: '#0369a1',
            800: '#075985',
            950: '#082f49'
        },
        orange: {
            500: '#f97316',
            600: '#ea580c',
            700: '#c2410c',
            800: '#9a3412',
            950: '#431407'
        },
        red: {
            500: '#ef4444',
            600: '#dc2626',
            700: '#b91c1c',
            800: '#991b1b',
            950: '#450a0a'
        },
        purple: {
            500: '#a855f7',
            600: '#9333ea',
            700: '#7e22ce',
            800: '#6b21a8',
            950: '#3b0764'
        },
        slate: {
            0: '#ffffff',
            50: '#f8fafc',
            100: '#f1f5f9',
            200: '#e2e8f0',
            300: '#cbd5e1',
            400: '#94a3b8',
            500: '#64748b',
            600: '#475569',
            700: '#334155',
            800: '#1e293b',
            900: '#0f172a',
            950: '#020617'
        },
        zinc: {
            0: '#ffffff',
            50: '#fafafa',
            100: '#f4f4f5',
            200: '#e4e4e7',
            300: '#d4d4d8',
            400: '#a1a1aa',
            500: '#71717a',
            600: '#52525b',
            700: '#3f3f46',
            800: '#27272a',
            900: '#18181b',
            950: '#09090b'
        }
    },
    semantic: {
        transitionDuration: '0.2s',
        spacing: { inline: '0.5rem', content: '1.25rem' },
        typography: { fontFamily: 'system-ui, sans-serif', fontSize: '1rem', componentFontSize: 'initial', featureSettings: 'initial', variationSettings: 'initial' },
        border: { width: '1px', strongWidth: '2px', style: 'solid' },
        focusRing: {
            width: '1px',
            style: 'solid',
            color: '{primary.color}',
            offset: '2px',
            shadow: 'initial'
        },
        primary: {
            50: '{emerald.50}',
            100: '{emerald.100}',
            200: '{emerald.200}',
            300: '{emerald.300}',
            400: '{emerald.400}',
            500: '{emerald.500}',
            600: '{emerald.600}',
            700: '{emerald.700}',
            800: '{emerald.800}',
            900: '{emerald.900}',
            950: '{emerald.950}'
        },
        formField: {
            placeholderOpacity: '1',
            borderWidth: '{border.width}',
            borderStyle: '{border.style}',
            paddingX: '0.75rem',
            paddingY: '0.75rem',
            borderRadius: '{borderRadius.md}',
            transitionDuration: '{transitionDuration}'
        },
        disabledOpacity: '0.6',
        colorScheme: {
            light: {
                colorSchemeValue: 'light',
                buttonPalette: {
                    primary: '{surface.950}',
                    primaryActive: '{surface.0}',
                    primaryQuiet: '{primary.800}',
                    secondaryQuiet: '{text.color}',
                    successQuiet: '{green.800}',
                    infoQuiet: '{sky.800}',
                    warningQuiet: '{orange.800}',
                    dangerQuiet: '{red.800}',
                    helpQuiet: '{purple.800}',
                    contrastQuiet: '{surface.950}',
                    contrastBackground: '{surface.950}',
                    contrastHoverBackground: '{surface.800}',
                    contrastActiveBackground: '{surface.700}',
                    contrastForeground: '{surface.0}'
                },
                selectionSurface: { subtle: '{zinc.50}', hover: '{zinc.100}', active: '{zinc.200}', filled: '{zinc.100}', selectedText: 'color-mix(in srgb, {primary.color} 30%, {text.color})', onAccent: '{zinc.950}' },
                overlay: {
                    background: '{surface.0}',
                    borderColor: '{surface.200}',
                    color: '{text.color}'
                },
                surface: {
                    0: '{slate.0}',
                    50: '{slate.50}',
                    100: '{slate.100}',
                    200: '{slate.200}',
                    300: '{slate.300}',
                    400: '{slate.400}',
                    500: '{slate.500}',
                    600: '{slate.600}',
                    700: '{slate.700}',
                    800: '{slate.800}',
                    900: '{slate.900}',
                    950: '{slate.950}',
                    border: '{surface.200}',
                    card: '{surface.0}',
                    ground: '{surface.50}',
                    overlay: '{surface.0}'
                },
                primary: {
                    color: '{primary.500}',
                    contrastColor: '#ffffff',
                    hoverColor: '{primary.600}',
                    activeColor: '{primary.700}'
                },
                text: {
                    color: '{surface.700}',
                    mutedColor: '{surface.500}'
                },
                formField: {
                    background: '{surface.0}',
                    filledBackground: '{surface.100}',
                    borderColor: '{surface.300}',
                    hoverBorderColor: '{surface.400}',
                    focusBorderColor: '{primary.color}',
                    color: '{surface.700}',
                    placeholderColor: '{surface.500}'
                }
            },
            dark: {
                colorSchemeValue: 'dark',
                buttonPalette: {
                    primary: '{primary.contrastColor}',
                    primaryActive: '{primary.contrastColor}',
                    primaryQuiet: '{primary.300}',
                    secondaryQuiet: '{text.color}',
                    successQuiet: 'color-mix(in srgb, {green.500} 65%, white)',
                    infoQuiet: 'color-mix(in srgb, {sky.500} 65%, white)',
                    warningQuiet: 'color-mix(in srgb, {orange.500} 65%, white)',
                    dangerQuiet: 'color-mix(in srgb, {red.500} 65%, white)',
                    helpQuiet: 'color-mix(in srgb, {purple.500} 65%, white)',
                    contrastQuiet: '{surface.0}',
                    contrastBackground: '{surface.0}',
                    contrastHoverBackground: '{surface.100}',
                    contrastActiveBackground: '{surface.200}',
                    contrastForeground: '{surface.950}'
                },
                selectionSurface: { subtle: '{surface.800}', hover: '{surface.700}', active: '{surface.600}', filled: '{surface.800}', selectedText: '{primary.color}', onAccent: '{primary.contrastColor}' },
                overlay: {
                    background: '{surface.900}',
                    borderColor: '{surface.700}',
                    color: '{text.color}'
                },
                surface: {
                    0: '{zinc.0}',
                    50: '{zinc.50}',
                    100: '{zinc.100}',
                    200: '{zinc.200}',
                    300: '{zinc.300}',
                    400: '{zinc.400}',
                    500: '{zinc.500}',
                    600: '{zinc.600}',
                    700: '{zinc.700}',
                    800: '{zinc.800}',
                    900: '{zinc.900}',
                    950: '{zinc.950}',
                    border: '{surface.700}',
                    card: '{surface.900}',
                    ground: '{surface.950}',
                    overlay: '{surface.900}'
                },
                primary: {
                    color: '{primary.400}',
                    contrastColor: '{surface.900}',
                    hoverColor: '{primary.500}',
                    activeColor: '{primary.600}'
                },
                text: {
                    color: '{surface.0}',
                    mutedColor: '{surface.400}'
                },
                formField: {
                    background: '{surface.950}',
                    filledBackground: '{surface.800}',
                    borderColor: '{zinc.600}',
                    hoverBorderColor: '{surface.500}',
                    focusBorderColor: '{primary.color}',
                    color: '{surface.0}',
                    placeholderColor: '{surface.400}'
                }
            }
        }
    },
    components: {
        overlay: {
            root: {
                background: '{overlay.background}',
                borderColor: '{overlay.borderColor}',
                color: '{overlay.color}',
                borderRadius: '{borderRadius.md}',
                shadow: '0 8px 24px rgba(15, 23, 42, 0.12)'
            }
        },
        panel: { root: { background: '{surface.card}', borderColor: '{surface.border}', color: '{text.color}', borderRadius: '{borderRadius.md}' } },
        menu: { item: { color: '{overlay.color}', focusBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)' } },
        paginator: { root: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}' } },
        datatable: { header: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}' }, row: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}' } },
        message: { root: { borderRadius: '{borderRadius.md}' } },
        tag: { root: { borderRadius: '{borderRadius.sm}' } },
        badge: { root: { borderRadius: '{borderRadius.xl}' } },
        button: {
            root: {
                background: '{primary.color}',
                hoverBackground: '{primary.hoverColor}',
                activeBackground: '{primary.activeColor}',
                color: '{buttonPalette.primary}',
                activeColor: '{buttonPalette.primaryActive}',
                borderRadius: '{borderRadius.md}',
                paddingX: '1.25rem',
                paddingY: '0.75rem',
                iconOnlyWidth: '3rem',
                iconOnlyPadding: '0.75rem',
                fontSize: '{typography.fontSize}',
                fontWeight: '700',
                iconGap: '0.5rem',
                roundedRadius: '2rem',
                raisedShadow: '0 3px 1px -2px rgb(0 0 0 / 20%), 0 2px 2px 0 rgb(0 0 0 / 14%), 0 1px 5px 0 rgb(0 0 0 / 12%)',
                disabledOpacity: '{disabledOpacity}'
            },
            small: { fontSize: '0.875rem', paddingX: '1.09375rem', paddingY: '0.65625rem' },
            large: { fontSize: '1.25rem', paddingX: '1.5625rem', paddingY: '0.9375rem' },
            outlined: { background: 'transparent', borderColor: '{buttonPalette.primaryQuiet}' },
            text: { background: 'transparent', borderColor: 'transparent' },
            // A custom property's initial value lets Link keep the per-severity CSS fallback.
            link: {
                color: 'initial',
                background: 'transparent',
                borderColor: 'transparent',
                hoverColor: 'initial',
                hoverBackground: 'initial',
                hoverBorderColor: 'initial',
                activeColor: 'initial',
                activeBackground: 'initial',
                activeBorderColor: 'initial',
                focusOutline: 'initial'
            },
            quiet: { color: '{buttonPalette.primaryQuiet}', hoverBorderColor: '{buttonPalette.primaryQuiet}', hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 90%)' },
            secondary: {
                background: '{slate.700}',
                hoverBackground: '{slate.800}',
                activeBackground: '{slate.900}',
                color: '#ffffff',
                hoverColor: '{button.secondary.color}',
                activeColor: '{button.secondary.color}',
                quietColor: '{buttonPalette.secondaryQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.secondary.background}, transparent 90%)'
            },
            success: {
                background: '{green.500}',
                hoverBackground: '{green.700}',
                activeBackground: '{green.800}',
                color: '{zinc.950}',
                hoverColor: '{surface.0}',
                activeColor: '{surface.0}',
                quietColor: '{buttonPalette.successQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.success.background}, transparent 90%)'
            },
            info: {
                background: '{sky.500}',
                hoverBackground: '{sky.700}',
                activeBackground: '{sky.800}',
                color: '{zinc.950}',
                hoverColor: '{surface.0}',
                activeColor: '{surface.0}',
                quietColor: '{buttonPalette.infoQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.info.background}, transparent 90%)'
            },
            warning: {
                background: '{orange.500}',
                hoverBackground: '{orange.700}',
                activeBackground: '{orange.800}',
                color: '{zinc.950}',
                hoverColor: '{surface.0}',
                activeColor: '{surface.0}',
                quietColor: '{buttonPalette.warningQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.warning.background}, transparent 90%)'
            },
            danger: {
                background: '{red.500}',
                hoverBackground: '{red.700}',
                activeBackground: '{red.800}',
                color: '{zinc.950}',
                hoverColor: '{surface.0}',
                activeColor: '{surface.0}',
                quietColor: '{buttonPalette.dangerQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.danger.background}, transparent 90%)'
            },
            help: {
                background: '{purple.500}',
                hoverBackground: '{purple.700}',
                activeBackground: '{purple.800}',
                color: '{zinc.950}',
                hoverColor: '{surface.0}',
                activeColor: '{surface.0}',
                quietColor: '{buttonPalette.helpQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.help.background}, transparent 90%)'
            },
            contrast: {
                background: '{buttonPalette.contrastBackground}',
                hoverBackground: '{buttonPalette.contrastHoverBackground}',
                activeBackground: '{buttonPalette.contrastActiveBackground}',
                color: '{buttonPalette.contrastForeground}',
                hoverColor: '{button.contrast.color}',
                activeColor: '{button.contrast.color}',
                quietColor: '{buttonPalette.contrastQuiet}',
                quietHoverBackground: 'color-mix(in srgb, {button.contrast.quietColor}, transparent 94%)'
            }
        },
        inputtext: {
            root: {
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                borderRadius: '{formField.borderRadius}',
                color: '{formField.color}',
                paddingX: '{formField.paddingX}',
                paddingY: '{formField.paddingY}',
                hoverBorderColor: '{formField.hoverBorderColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                placeholderColor: '{formField.placeholderColor}',
                filledBackground: '{formField.filledBackground}',
                invalidBorderColor: '{red.500}',
                disabledOpacity: '{disabledOpacity}'
            }
        },
        checkbox: {
            root: {
                width: '1.375rem',
                height: '1.375rem',
                borderRadius: '{borderRadius.md}',
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                color: '{formField.color}',
                hoverBorderColor: '{primary.color}',
                checkedBackground: '{primary.color}',
                checkedBorderColor: '{primary.color}',
                checkedColor: '{primary.contrastColor}',
                checkedHoverBackground: '{primary.hoverColor}',
                checkedHoverBorderColor: '{primary.hoverColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                invalidBorderColor: '{red.500}'
            }
        },
        radiobutton: {
            root: {
                width: '1.375rem',
                height: '1.375rem',
                borderRadius: '50%',
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                color: '{formField.color}',
                hoverBorderColor: '{primary.color}',
                checkedBackground: '{primary.color}',
                checkedBorderColor: '{primary.color}',
                checkedColor: '{primary.contrastColor}',
                checkedHoverBackground: '{primary.hoverColor}',
                checkedHoverBorderColor: '{primary.hoverColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                invalidBorderColor: '{red.500}'
            }
        },
        inputswitch: {
            root: {
                width: '3rem',
                borderColor: 'transparent',
                hoverBorderColor: 'initial',
                hoverHandleBackground: 'initial',
                height: '1.75rem',
                borderRadius: '30px',
                background: '{surface.500}',
                hoverBackground: '{zinc.600}',
                checkedBackground: '{primary.color}',
                checkedHoverBackground: '{primary.hoverColor}',
                handleBackground: '{surface.0}',
                checkedHandleBackground: '{primary.contrastColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                invalidBorderColor: '{red.500}'
            }
        },
        dropdown: {
            root: {
                background: '{formField.background}',
                borderWidth: 'initial',
                borderColor: '{formField.borderColor}',
                borderRadius: '{formField.borderRadius}',
                color: '{formField.color}',
                hoverBorderColor: '{formField.hoverBorderColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                focusShadow: 'initial',
                invalidFocusShadow: 'initial',
                filledInvalidFocusShadow: 'initial',
                invalidKeyboardOutline: 'initial',
                filledInvalidKeyboardOutline: 'initial',
                filledBackground: '{formField.filledBackground}',
                invalidBorderColor: '{red.500}',
                disabledOpacity: '{disabledOpacity}'
            },
            label: {
                color: '{formField.color}',
                placeholderColor: '{formField.placeholderColor}',
                paddingX: '{formField.paddingX}',
                paddingY: '{formField.paddingY}',
                clearPadding: '1.75rem'
            },
            trigger: {
                color: '{text.mutedColor}',
                width: '3rem'
            },
            panel: {
                background: '{overlay.background}',
                borderColor: '{overlay.borderColor}',
                color: '{overlay.color}',
                borderWidth: '0',
                borderRadius: '{borderRadius.md}',
                shadow: '0 2px 12px rgb(0 0 0 / 10%)',
                listPadding: '0.75rem 0'
            },
            header: { padding: '0.75rem 1.25rem', borderWidth: 'initial', borderColor: 'initial', filterPadding: '1.75rem', filterIconOffset: '0.75rem', filterMarginInlineEnd: 'initial' },
            optionGroup: { padding: '0.75rem 1.25rem', color: '{overlay.color}', background: '{selectionSurface.subtle}', fontWeight: '700' },
            option: {
                padding: '0.75rem 1.25rem',
                color: '{overlay.color}',
                focusBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
                selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
                selectedFocusBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
                selectedColor: 'initial',
                selectedFocusColor: 'initial',
                disabledOpacity: 'initial',
                checkIconGap: '0.5rem'
            }
        },
        autocomplete: {
            root: {
                invalidBorderColor: '{red.500}'
            },
            multipleContainer: {
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                color: '{formField.color}',
                hoverBorderColor: '{formField.hoverBorderColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                filledBackground: '{formField.filledBackground}',
                paddingX: '{formField.paddingX}',
                paddingY: '0.375rem',
                borderRadius: '{formField.borderRadius}',
                invalidBorderColor: '{red.500}'
            },
            token: {
                background: 'color-mix(in srgb, {primary.color}, transparent 84%)',
                color: '{formField.color}',
                borderRadius: '{formField.borderRadius}'
            },
            loader: {
                color: '{text.mutedColor}'
            },
            panel: {
                background: '{overlay.background}',
                borderColor: '{overlay.borderColor}',
                color: '{overlay.color}',
                borderRadius: '{formField.borderRadius}'
            },
            option: {
                color: '{overlay.color}',
                hoverBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
                selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
                groupBackground: 'color-mix(in srgb, {overlay.color}, transparent 90%)'
            }
        },
        selectButton: {
            button: {
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                color: '{formField.color}',
                hoverBackground: '{selectionSurface.hover}',
                hoverBorderColor: '{formField.hoverBorderColor}',
                selectedBackground: '{primary.color}',
                selectedBorderColor: '{primary.color}',
                selectedColor: '{selectionSurface.onAccent}',
                selectedHoverBackground: '{primary.hoverColor}',
                selectedHoverBorderColor: '{primary.hoverColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                invalidBorderColor: '{red.500}'
            }
        },
        toggleButton: {
            root: {
                background: '{formField.background}',
                borderColor: '{formField.borderColor}',
                color: '{formField.color}',
                hoverBackground: '{selectionSurface.hover}',
                hoverBorderColor: '{formField.hoverBorderColor}',
                selectedBackground: '{primary.color}',
                selectedBorderColor: '{primary.color}',
                selectedColor: '{selectionSurface.onAccent}',
                selectedHoverColor: '{toggleButton.root.selectedColor}',
                selectedHoverBackground: '{primary.hoverColor}',
                selectedHoverBorderColor: '{primary.hoverColor}',
                focusBorderColor: '{formField.focusBorderColor}',
                invalidBorderColor: '{red.500}'
            }
        }
    }
};

const preset = /*#__PURE__*/ definePreset(basePreset, {
    components: {
        ...auraSpecialFormComponents,
        ...auraFormComponents,
        ...auraSelectionComponents,
        ...auraOverlayComponents,
        ...auraContainerComponents,
        ...auraDataComponents,
        ...auraNavigationComponents,
        ...auraFeedbackComponents,
        ...auraMediaComponents,
        ...auraAdvancedComponents,
        ...auraChartComponents
    }
});

export const Aura = /*#__PURE__*/ withPresetStyles(preset, createRuntimeAppearance);
