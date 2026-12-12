import assert from 'node:assert/strict';

export function packedBrowserPlan({ themes, modes, engine, fixedSchemeOnce }) {
    assert.ok(themes.length && new Set(themes).size === themes.length, 'Expected a non-empty list of unique presets');
    assert.ok(modes.length && new Set(modes).size === modes.length, 'Expected a non-empty list of unique delivery modes');

    return themes.flatMap((theme) =>
        modes.flatMap((mode) => {
            const schemes = fixedSchemeOnce && theme !== 'aura' ? ['light'] : ['light', 'dark'];

            return schemes.map((scheme) => ({ theme, mode, scheme, engine }));
        })
    );
}

function contextKey({ theme, mode, scheme, engine }) {
    return [theme, mode, scheme, engine].join(' / ');
}

export function assertPackedBrowserContexts(plan, report) {
    const expected = new Set(plan.map(contextKey));
    const seen = new Set();
    const duplicate = new Set();
    const unexpected = new Set();

    assert.equal(expected.size, plan.length, 'The planned browser contexts are not unique');

    for (const row of report) {
        const key = contextKey(row);

        if (seen.has(key)) duplicate.add(key);
        if (!expected.has(key)) unexpected.add(key);

        seen.add(key);
    }

    const missing = [...expected].filter((key) => !seen.has(key));

    assert.deepEqual({ missing, duplicate: [...duplicate], unexpected: [...unexpected] }, { missing: [], duplicate: [], unexpected: [] }, 'Packed browser coverage must match the planned contexts exactly');
}

export function assertPackedFrames(report, expectedFrames, framesOf) {
    const expected = [...expectedFrames].sort();

    for (const row of report) {
        assert.deepEqual(Object.keys(framesOf(row)).sort(), expected, 'Missing or unexpected screenshot states for ' + contextKey(row));
    }
}
