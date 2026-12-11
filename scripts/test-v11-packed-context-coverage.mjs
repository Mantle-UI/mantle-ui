import assert from 'node:assert/strict';
import test from 'node:test';
import { assertPackedBrowserContexts, assertPackedFrames, packedBrowserPlan } from './fixtures/packed-browser-coverage.mjs';

const plan = packedBrowserPlan({ themes: ['aura', 'lara-dark-indigo'], modes: ['static', 'runtime'], engine: 'chromium', fixedSchemeOnce: true });

test('plans both adaptive schemes and one browser preference for fixed presets', () => {
    assert.equal(plan.length, 6);
    assert.deepEqual(
        plan.filter(({ theme }) => theme === 'lara-dark-indigo').map(({ mode, scheme }) => [mode, scheme]),
        [
            ['static', 'light'],
            ['runtime', 'light']
        ]
    );
    assert.doesNotThrow(() => assertPackedBrowserContexts(plan, [...plan].reverse()));
    assert.throws(() => packedBrowserPlan({ themes: ['aura', 'aura'], modes: ['static'], engine: 'chromium' }), /unique presets/);
});

test('rejects missing, duplicate, unexpected, and static-only results', () => {
    assert.throws(() => assertPackedBrowserContexts(plan, plan.slice(1)), /coverage must match/);
    assert.throws(() => assertPackedBrowserContexts(plan, [...plan.slice(1), plan[1]]), /coverage must match/);
    assert.throws(() => assertPackedBrowserContexts(plan, [...plan.slice(0, -1), { ...plan.at(-1), engine: 'webkit' }]), /coverage must match/);
    assert.throws(
        () =>
            assertPackedBrowserContexts(
                plan,
                plan.filter(({ mode }) => mode === 'static')
            ),
        /coverage must match/
    );
});

test('rejects a missing visual state even when the frame count is unchanged', () => {
    const row = { ...plan[0], frames: { default: {}, wrong: {} } };

    assert.throws(() => assertPackedFrames([row], ['default', 'open'], ({ frames }) => frames), /screenshot states/);
    assert.doesNotThrow(() => assertPackedFrames([{ ...row, frames: { default: {}, open: {} } }], ['default', 'open'], ({ frames }) => frames));
});
