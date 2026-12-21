// Shared by the component entry points and the optional runtime.
let activePreset;
let activeOptions = {};
let compiler;
const subscribers = new Set();

export const installThemeCompiler = (value) => {
    compiler = value;
};

export const getThemeCompiler = () => compiler;

export const notifyThemeSubscribers = () => subscribers.forEach((listener) => listener({ preset: activePreset, options: activeOptions }));

export const setActiveTheme = (preset, options) => {
    activePreset = preset;
    activeOptions = options;
};

export const Theme = {
    get options() {
        return activeOptions;
    },
    get preset() {
        return activePreset;
    },
    subscribe(listener) {
        subscribers.add(listener);

        return () => subscribers.delete(listener);
    }
};
