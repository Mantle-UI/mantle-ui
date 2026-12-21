import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Aura } from '../../components/lib/themes/themes';
import { ToggleButton } from '../../components/lib/togglebutton/ToggleButton';

const result = document.getElementById('portal-theme-test-results');
const staticTheme = document.documentElement.dataset.staticTheme === 'true';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = (state) => {
    result.textContent = JSON.stringify(state);
};

async function until(predicate, message) {
    for (let attempt = 0; attempt < 60; attempt++) {
        if (predicate()) {
            return;
        }

        await wait(50);
    }

    throw new Error(message);
}

async function run() {
    if (!staticTheme && document.documentElement.dataset.testGroup === 'dark') {
        const response = await fetch('/media', { method: 'POST', body: JSON.stringify({ scheme: 'dark' }) });

        if (!response.ok) {
            throw new Error('Unable to set browser color scheme');
        }
    }

    const root = createRoot(document.getElementById('app'));

    flushSync(() =>
        root.render(
            <MantleProvider value={{ theme: staticTheme ? undefined : { preset: Aura }, cssTransition: false }}>
                <button id="before" type="button">
                    Before
                </button>
                <span id="toggle-help">Original help</span>
                <ToggleButton id="enabled-toggle" aria-label="Toggle updates" aria-describedby="toggle-help" tooltip="More toggle help" tooltipOptions={{ event: 'both', id: 'toggle-tooltip' }} />
                <button id="after" type="button">
                    After
                </button>
                <ToggleButton id="disabled-toggle" aria-label="Disabled updates" disabled tooltip="Disabled toggle help" tooltipOptions={{ showOnDisabled: true, id: 'disabled-tooltip' }} />
            </MantleProvider>
        )
    );
    await wait(100);

    const input = document.querySelector('input[aria-label="Toggle updates"]');

    document.getElementById('before').focus();
    report({ phase: 'tab-in' });
    await until(
        () => document.activeElement === input && input.getAttribute('aria-describedby') === 'toggle-help toggle-tooltip' && document.getElementById('toggle-tooltip')?.getAttribute('role') === 'tooltip',
        'Native Tab did not focus and describe the ToggleButton checkbox'
    );
    report({ phase: 'tab-out' });
    await until(() => document.activeElement?.id === 'after' && input.getAttribute('aria-describedby') === 'toggle-help' && !document.getElementById('toggle-tooltip'), 'Native Tab did not clean up only the tooltip description');
    async function movePointer(selector) {
        const response = await fetch('/pseudo', { method: 'POST', body: JSON.stringify({ selector, classes: ['hover'], pointer: true }) });

        if (!response.ok) {
            throw new Error('Unable to move the browser pointer');
        }
    }

    await movePointer('#enabled-toggle .p-button');
    await until(() => input.getAttribute('aria-describedby') === 'toggle-help toggle-tooltip' && document.getElementById('toggle-tooltip')?.getAttribute('role') === 'tooltip', 'Hovering the visible ToggleButton box did not describe the checkbox');
    await movePointer('#disabled-toggle .p-button');
    await until(
        () => input.getAttribute('aria-describedby') === 'toggle-help' && !document.getElementById('toggle-tooltip') && document.getElementById('disabled-tooltip')?.getAttribute('role') === 'tooltip',
        'Disabled ToggleButton did not preserve its configured hover tooltip'
    );
    await movePointer('#after');
    await until(() => !document.getElementById('disabled-tooltip'), 'Disabled tooltip did not hide after pointer left');

    report({
        passed: true,
        mode: staticTheme ? 'static' : 'runtime',
        scheme: document.documentElement.dataset.testGroup,
        react: React.version,
        checks: ['native Tab focuses checkbox and associates rendered tooltip', 'native Tab away removes only tooltip ID', 'native hover on visible toggle box describes the checkbox', 'native disabled hover still works and cleans up']
    });
}

run().catch((error) => report({ passed: false, error: error.message }));
