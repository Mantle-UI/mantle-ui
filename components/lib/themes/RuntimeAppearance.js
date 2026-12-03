import { inflateSync, strFromU8 } from 'fflate/browser';
import { appearanceData } from './runtime-appearance.data';

let template;

/** Reuses the build-time stylesheet while allowing a runtime prefix and scope. */
export const createRuntimeAppearance = ({ prefix = 'mantle', selector = ':root' } = {}) => {
    if (template === undefined) {
        const compressed = typeof atob === 'function' ? Uint8Array.from(atob(appearanceData), (character) => character.charCodeAt(0)) : globalThis.Buffer.from(appearanceData, 'base64');

        template = strFromU8(inflateSync(compressed));
    }

    return template.replace(/mantle-runtime-template-prefix|\.mantle-runtime-template-selector/g, (placeholder) => (placeholder[0] === '.' ? selector : prefix));
};
