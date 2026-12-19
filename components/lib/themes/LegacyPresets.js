// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
import theme0 from './LegacyPresetsData/arya-blue';
import theme1 from './LegacyPresetsData/arya-green';
import theme2 from './LegacyPresetsData/arya-orange';
import theme3 from './LegacyPresetsData/arya-purple';
import theme4 from './LegacyPresetsData/bootstrap4-dark-blue';
import theme5 from './LegacyPresetsData/bootstrap4-dark-purple';
import theme6 from './LegacyPresetsData/bootstrap4-light-blue';
import theme7 from './LegacyPresetsData/bootstrap4-light-purple';
import theme8 from './LegacyPresetsData/fluent-light';
import theme9 from './LegacyPresetsData/lara-dark-amber';
import theme10 from './LegacyPresetsData/lara-dark-blue';
import theme11 from './LegacyPresetsData/lara-dark-cyan';
import theme12 from './LegacyPresetsData/lara-dark-green';
import theme13 from './LegacyPresetsData/lara-dark-indigo';
import theme14 from './LegacyPresetsData/lara-dark-pink';
import theme15 from './LegacyPresetsData/lara-dark-purple';
import theme16 from './LegacyPresetsData/lara-dark-teal';
import theme17 from './LegacyPresetsData/lara-light-amber';
import theme18 from './LegacyPresetsData/lara-light-blue';
import theme19 from './LegacyPresetsData/lara-light-cyan';
import theme20 from './LegacyPresetsData/lara-light-green';
import theme21 from './LegacyPresetsData/lara-light-indigo';
import theme22 from './LegacyPresetsData/lara-light-pink';
import theme23 from './LegacyPresetsData/lara-light-purple';
import theme24 from './LegacyPresetsData/lara-light-teal';
import theme25 from './LegacyPresetsData/luna-amber';
import theme26 from './LegacyPresetsData/luna-blue';
import theme27 from './LegacyPresetsData/luna-green';
import theme28 from './LegacyPresetsData/luna-pink';
import theme29 from './LegacyPresetsData/md-dark-deeppurple';
import theme30 from './LegacyPresetsData/md-dark-indigo';
import theme31 from './LegacyPresetsData/md-light-deeppurple';
import theme32 from './LegacyPresetsData/md-light-indigo';
import theme33 from './LegacyPresetsData/mdc-dark-deeppurple';
import theme34 from './LegacyPresetsData/mdc-dark-indigo';
import theme35 from './LegacyPresetsData/mdc-light-deeppurple';
import theme36 from './LegacyPresetsData/mdc-light-indigo';
import theme37 from './LegacyPresetsData/mira';
import theme38 from './LegacyPresetsData/nano';
import theme39 from './LegacyPresetsData/nova';
import theme40 from './LegacyPresetsData/nova-accent';
import theme41 from './LegacyPresetsData/nova-alt';
import theme42 from './LegacyPresetsData/rhea';
import theme43 from './LegacyPresetsData/saga-blue';
import theme44 from './LegacyPresetsData/saga-green';
import theme45 from './LegacyPresetsData/saga-orange';
import theme46 from './LegacyPresetsData/saga-purple';
import theme47 from './LegacyPresetsData/soho-dark';
import theme48 from './LegacyPresetsData/soho-light';
import theme49 from './LegacyPresetsData/tailwind-light';
import theme50 from './LegacyPresetsData/vela-blue';
import theme51 from './LegacyPresetsData/vela-green';
import theme52 from './LegacyPresetsData/vela-orange';
import theme53 from './LegacyPresetsData/vela-purple';
import theme54 from './LegacyPresetsData/viva-dark';
import theme55 from './LegacyPresetsData/viva-light';
import { createLegacyPresetFromOverrides } from './LegacyPresetsCore';
export { legacyThemeNames } from './LegacyPresetsNames';

const variants = {
    'arya-blue': theme0,
    'arya-green': theme1,
    'arya-orange': theme2,
    'arya-purple': theme3,
    'bootstrap4-dark-blue': theme4,
    'bootstrap4-dark-purple': theme5,
    'bootstrap4-light-blue': theme6,
    'bootstrap4-light-purple': theme7,
    'fluent-light': theme8,
    'lara-dark-amber': theme9,
    'lara-dark-blue': theme10,
    'lara-dark-cyan': theme11,
    'lara-dark-green': theme12,
    'lara-dark-indigo': theme13,
    'lara-dark-pink': theme14,
    'lara-dark-purple': theme15,
    'lara-dark-teal': theme16,
    'lara-light-amber': theme17,
    'lara-light-blue': theme18,
    'lara-light-cyan': theme19,
    'lara-light-green': theme20,
    'lara-light-indigo': theme21,
    'lara-light-pink': theme22,
    'lara-light-purple': theme23,
    'lara-light-teal': theme24,
    'luna-amber': theme25,
    'luna-blue': theme26,
    'luna-green': theme27,
    'luna-pink': theme28,
    'md-dark-deeppurple': theme29,
    'md-dark-indigo': theme30,
    'md-light-deeppurple': theme31,
    'md-light-indigo': theme32,
    'mdc-dark-deeppurple': theme33,
    'mdc-dark-indigo': theme34,
    'mdc-light-deeppurple': theme35,
    'mdc-light-indigo': theme36,
    mira: theme37,
    nano: theme38,
    nova: theme39,
    'nova-accent': theme40,
    'nova-alt': theme41,
    rhea: theme42,
    'saga-blue': theme43,
    'saga-green': theme44,
    'saga-orange': theme45,
    'saga-purple': theme46,
    'soho-dark': theme47,
    'soho-light': theme48,
    'tailwind-light': theme49,
    'vela-blue': theme50,
    'vela-green': theme51,
    'vela-orange': theme52,
    'vela-purple': theme53,
    'viva-dark': theme54,
    'viva-light': theme55
};

export const getLegacyPresetOverrides = (name) => {
    if (!Object.hasOwn(variants, name)) {
        throw new RangeError('Unknown Mantle legacy preset: ' + name);
    }

    return variants[name];
};

export const createLegacyPreset = (name) => createLegacyPresetFromOverrides(getLegacyPresetOverrides(name));
