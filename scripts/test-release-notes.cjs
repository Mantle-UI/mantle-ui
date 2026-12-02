const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buildReleaseNotes, detectBump, incrementVersion, resolvePullRequestReleaseInfo } = require('./release.js');

const compare = 'https://github.com/Mantle-UI/mantle-ui/compare/v10.14.1...v10.15.0';

function makePr(number, title, labels, body = '') {
    return { number, title, url: 'https://github.com/Mantle-UI/mantle-ui/pull/' + number, labels: labels.map((name) => ({ name })), body };
}

function notes(prs) {
    return buildReleaseNotes('10.15.0', '2026-12-02', compare, prs);
}

function sectionEntries(markdown) {
    const sections = {};
    let heading;

    for (const line of markdown.split('\n')) {
        if (line.startsWith('## ') && !line.startsWith('## [')) {
            heading = line.slice(3);
            sections[heading] = [];
        }

        if (heading && line.startsWith('- ')) {
            sections[heading].push(Number(/\[#(\d+)\]/.exec(line)[1]));
        }
    }

    return sections;
}

test('puts each eligible PR in one section, in fixed priority and input order', () => {
    const prs = [
        makePr(1, 'Docs with metadata', ['documentation', 'javascript']),
        makePr(445, 'Upgrade dependencies', ['dependencies', 'javascript']),
        makePr(3, 'Enhancement and bug', ['bug', 'enhancement']),
        makePr(4, 'Dependencies and docs', ['documentation', 'dependencies']),
        makePr(5, 'Breaking change and enhancement', ['enhancement', 'breaking-change']),
        makePr(6, 'Bug and dependencies', ['dependencies', 'bug']),
        makePr(7, 'Other metadata', ['accessibility']),
        makePr(8, 'Second feature', ['type: new feature'])
    ].map((pr) => resolvePullRequestReleaseInfo(pr, new Map(), []));

    assert.deepEqual(sectionEntries(notes([...prs, prs[1]])), {
        'Breaking Changes': [5],
        Features: [3, 8],
        'Bug Fixes': [6],
        Dependencies: [445, 4],
        Docs: [1],
        Other: [7]
    });
    assert.equal(notes(prs).match(/\[#445\]/g).length, 1);
});

test('combines PR and linked issue labels and retains their links without duplicating a PR', () => {
    const pr = makePr(12, 'Change behavior', ['bug'], 'Closes #100');
    const issues = new Map([
        [100, { labels: ['enhancement'] }],
        [101, { labels: ['documentation'] }]
    ]);
    const result = resolvePullRequestReleaseInfo(pr, issues, [100, 101]);
    const markdown = notes([result]);

    assert.deepEqual(sectionEntries(markdown), { Features: [12] });
    assert.match(markdown, /\(issues: #100, #101\)/);
    assert.ok(markdown.includes('[Full Changelog](' + compare + ')'));
});

test('keeps existing release eligibility and major, minor and patch selection', () => {
    const getInfo = (...labels) => resolvePullRequestReleaseInfo(makePr(10, 'Change', labels), new Map(), []);
    const patch = getInfo('dependencies', 'javascript');
    const feature = getInfo('enhancement', 'bug');
    const breaking = getInfo('breaking-change', 'feature');

    assert.equal(getInfo('Status: Needs Triage').effectiveLabel, null);
    assert.equal(getInfo().effectiveLabel, null);
    assert.equal(incrementVersion('10.14.1', detectBump([patch])), '10.14.2');
    assert.equal(incrementVersion('10.14.1', detectBump([patch, feature])), '10.15.0');
    assert.equal(incrementVersion('10.14.1', detectBump([patch, feature, breaking])), '11.0.0');
});
