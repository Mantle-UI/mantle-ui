const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { releaseCandidate } = require('./release-candidate');
const { resolvePullRequestReleaseInfo } = require('./release');

const branch = 'feature/v11-theming-recovery';
const tag = 'v11.0.0-rc.1';
const packageJson = { name: '@mantle-ui/react', version: '10.15.2', scripts: { version: 'node -e "process.exit(9)"' } };
const lockfile = { name: packageJson.name, version: packageJson.version, lockfileVersion: 3, packages: { '': { name: packageJson.name, version: packageJson.version } } };

function run(command, args, options) {
    return spawnSync(command, args, { encoding: 'utf8', ...options });
}

function fixture(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mantle-rc-test-'));
    const cwd = path.join(dir, 'control');
    const remote = path.join(dir, 'origin.git');
    const runner = path.join(dir, 'runner');
    const workflow = '.github/workflows/npm-publish.yml';

    t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
    fs.mkdirSync(cwd);
    fs.mkdirSync(runner);

    const git = (args, where = cwd) => {
        const result = run('git', args, { cwd: where });

        assert.equal(result.status, 0, result.stderr);

        return result.stdout.trim();
    };

    git(['init', '--bare', remote]);
    git(['init', '-b', 'main']);
    git(['config', 'user.name', 'Release test']);
    git(['config', 'user.email', 'release-test@example.test']);
    git(['config', 'commit.gpgsign', 'false']);
    git(['config', 'core.autocrlf', 'false']);
    git(['config', 'core.hooksPath', path.join(dir, 'no-hooks')]);
    git(['remote', 'add', 'origin', remote]);
    fs.mkdirSync(path.join(cwd, '.github', 'workflows'), { recursive: true });
    fs.writeFileSync(path.join(cwd, workflow), 'name: Publish to npm\n');
    fs.writeFileSync(path.join(cwd, 'CHANGELOG.md'), 'Stable changelog\n');
    fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify(packageJson, null, 4) + '\n');
    fs.writeFileSync(path.join(cwd, 'package-lock.json'), JSON.stringify(lockfile, null, 4) + '\n');
    git(['add', '.']);
    git(['commit', '-m', 'Stable']);
    const main = git(['rev-parse', 'HEAD']);

    git(['switch', '-c', branch]);
    fs.writeFileSync(path.join(cwd, 'feature.txt'), 'v11 only\n');
    git(['add', '.']);
    git(['commit', '-m', 'Candidate']);
    const source = git(['rev-parse', 'HEAD']);

    git(['tag', '-a', 'v10.15.2', '-m', 'Stable baseline', main]);
    git(['push', 'origin', 'main', branch, 'refs/tags/v10.15.2']);
    git(['switch', 'main']);

    const env = {
        GITHUB_REPOSITORY: 'Mantle-UI/mantle-ui',
        GITHUB_REF: 'refs/heads/main',
        ACTOR: 'release-user',
        ALLOWED_RELEASE_ACTORS: 'other; release-user',
        RUNNER_TEMP: runner,
        RELEASE_APP_SLUG: 'release-test'
    };
    const calls = [];
    const repo = { full_name: 'Mantle-UI/mantle-ui' };
    const github = {
        releases: [[]],
        notes: [],
        failCreate: false,
        labelPresent: true,
        prs: [
            {
                number: 497,
                state: 'open',
                draft: true,
                title: 'Tokenized v11 themes',
                body: 'Token-based CSS and runtime presets.\n\n- Update the cascade order.\n\nCloses #492',
                labels: [{ name: 'breaking-change' }],
                head: { repo, ref: branch, sha: source },
                base: { repo, ref: 'main' }
            }
        ],
        linked: [{ number: 492, repository: { nameWithOwner: repo.full_name } }],
        issues: { 492: { number: 492, title: 'Theming scope', labels: [{ name: 'bug' }] } }
    };
    const exec = (command, args, options) => {
        if (command !== 'gh') {
            return run(command, args, options);
        }

        calls.push(args);

        if (args[0] === 'api') {
            if (args[1].startsWith('/users/')) {
                return { status: 0, stdout: '42\n' };
            }

            if (args[1] === 'graphql') {
                return {
                    status: 0,
                    stdout: JSON.stringify({ data: { repository: { pullRequest: { closingIssuesReferences: { nodes: github.linked, pageInfo: { hasNextPage: false } } } } } })
                };
            }

            const route = args.at(-1);

            const prs = github.prs.map((pr) => ({ ...pr, labels: [...pr.labels, ...(github.labelPresent ? [{ name: 'Release Candidate' }] : [])] }));

            if (route.includes('/pulls?')) {
                return { status: 0, stdout: JSON.stringify([prs]) };
            }

            if (route.includes('/pulls/')) {
                const pr = prs.find((item) => item.number === Number(route.split('/').at(-1)));

                return { status: 0, stdout: JSON.stringify(pr || null) };
            }

            if (route.includes('/issues/')) {
                return { status: 0, stdout: JSON.stringify(github.issues[route.split('/').at(-1)]) };
            }

            assert.match(route, /\/releases\?/);

            return { status: 0, stdout: JSON.stringify(github.releases) };
        }

        const releaseTag = args[2];

        assert.equal(git(['cat-file', '-t', releaseTag], remote), 'tag', 'The remote tag must already exist before GitHub release creation');
        github.notes.push(fs.readFileSync(args[args.indexOf('--notes-file') + 1], 'utf8'));

        return github.failCreate ? { status: 1, stdout: '' } : { status: 0, stdout: 'Fixture prerelease URL\n' };
    };
    const noTags = () => assert.equal(git(['tag', '--list', '*-rc.*'], remote), '');
    const invokeRaw = (mode, overrides = {}, getRegistryStatus = async () => 404) => releaseCandidate(mode, { cwd, env: { ...env, ...overrides }, exec, getRegistryStatus });
    const invoke = async (...args) => (await invokeRaw(...args)).message;

    const planToken = async (options) => {
        const { message, confirmation } = await invokeRaw('plan', options);

        assert.match(confirmation, /^\S+$/);
        assert.ok(!message.includes(confirmation), 'Internal handoff must not appear in the visible plan');

        return confirmation;
    };

    return { git, remote, main, source, calls, github, workflow, cwd, noTags, invoke, planToken };
}

test('internal plan resolves the approved branch and writes no tag, release, or branch changes', async (t) => {
    const f = fixture(t);

    const preview = await f.invoke('plan');

    assert.match(preview, new RegExp(f.source));
    assert.match(preview, /v11\.0\.0-rc\.1/);
    assert.match(preview, /PR #497; linked issues: #492/);
    assert.match(preview, /Stable baseline: v10\.15\.2; version bump: breaking-change/);
    f.noTags();
    assert.ok(f.calls.every((args) => args[0] === 'api'));
    assert.equal(f.git(['rev-parse', 'HEAD']), f.main);
    assert.equal(f.git(['status', '--porcelain']), '');
});

test('publish creates only an annotated tag on a version-only commit, then a GitHub prerelease', async (t) => {
    const f = fixture(t);

    assert.equal(await f.invoke('publish', { RC_PLAN: await f.planToken() }), 'Fixture prerelease URL');
    assert.equal(f.git(['cat-file', '-t', tag], f.remote), 'tag');
    assert.equal(f.git(['rev-parse', tag + '^'], f.remote), f.source);
    assert.equal(f.git(['rev-parse', 'main'], f.remote), f.main);
    assert.equal(f.git(['rev-parse', branch], f.remote), f.source);
    assert.equal(f.git(['diff', '--name-only', f.source, tag], f.remote).split(/\r?\n/).join(','), 'package-lock.json,package.json');

    const manifest = JSON.parse(f.git(['show', tag + ':package.json'], f.remote));
    const lock = JSON.parse(f.git(['show', tag + ':package-lock.json'], f.remote));

    assert.deepEqual(manifest, { ...packageJson, version: tag.slice(1) });
    assert.equal(lock.version, manifest.version);
    assert.equal(lock.packages[''].version, manifest.version);
    assert.deepEqual(f.calls.at(-1).slice(0, -1), ['release', 'create', tag, '--repo', 'Mantle-UI/mantle-ui', '--verify-tag', '--prerelease', '--latest=false', '--title', tag, '--notes-file']);
    const [notes] = f.github.notes;

    assert.match(notes, /Candidate highlights/);
    assert.match(notes, /Breaking changes/);
    assert.match(notes, /Tokenized v11 themes/);
    assert.match(notes, /Update the cascade order/);
    assert.match(notes, /## All fixes in this RC/);
    assert.match(notes, /### Bug Fixes/);
    assert.match(notes, /\[#492 Theming scope\]\(https:\/\/github\.com\/Mantle-UI\/mantle-ui\/issues\/492\)/);
    assert.doesNotMatch(notes, /Full comparison|Closes #492/);
});

test('rejects unauthorized actors, invalid PR numbers, and publication without an internal plan', async (t) => {
    const f = fixture(t);

    await assert.rejects(f.invoke('plan', { ACTOR: 'unknown' }), /RELEASE_ALLOWED_ACTORS/);
    await assert.rejects(f.invoke('plan', { RC_PR: 'main' }), /Enter a pull request number/);
    await assert.rejects(f.invoke('publish'), /plan from this Release run is required/);
    assert.equal(f.calls.length, 0);
    f.noTags();
});

test('refuses a candidate with a different publish workflow', async (t) => {
    const f = fixture(t);

    f.git(['switch', branch]);
    fs.appendFileSync(path.join(f.cwd, f.workflow), '# different workflow\n');
    f.git(['commit', '-am', 'Different workflow']);
    f.github.prs[0].head.sha = f.git(['rev-parse', 'HEAD']);
    f.git(['push', 'origin', branch]);
    f.git(['switch', 'main']);
    await assert.rejects(f.invoke('plan'), /same npm publishing workflow/);
    f.noTags();
});

test('refuses an occupied GitHub release or npm version, and fails closed on registry errors', async (t) => {
    const f = fixture(t);

    f.github.releases = [[], [{ tag_name: tag, draft: true }]];
    await assert.rejects(f.invoke('plan'), /GitHub release already uses this tag/);
    f.github.releases = [[]];
    await assert.rejects(
        f.invoke('plan', {}, async () => 200),
        /already published/
    );
    await assert.rejects(
        f.invoke('plan', {}, async () => 500),
        /Unexpected npm registry response/
    );
    f.noTags();
});

test('if GitHub release creation fails after tag push, refuses to reuse or move the tag', async (t) => {
    const f = fixture(t);
    const input = { RC_PLAN: await f.planToken() };

    f.github.failCreate = true;
    await assert.rejects(f.invoke('publish', input), /was pushed, but GitHub prerelease creation failed/);
    const originalTag = f.git(['rev-parse', tag], f.remote);

    await assert.rejects(f.invoke('publish', input), /plan changed/);
    assert.equal(f.git(['rev-parse', tag], f.remote), originalTag);
    assert.equal(f.calls.filter((args) => args[0] === 'release').length, 1);
});

test('refuses publication if the source branch moves during preparation', async (t) => {
    const f = fixture(t);
    const registry = async () => {
        f.git(['update-ref', 'refs/heads/' + branch, f.main, f.source], f.remote);

        return 404;
    };

    await assert.rejects(f.invoke('publish', { RC_PLAN: await f.planToken() }, registry), /not the current tip/);
    f.noTags();
});

test('uses the highest linked issue label and refuses to guess from a documentation label', async (t) => {
    const f = fixture(t);

    f.github.prs[0].labels = [{ name: 'documentation' }];
    f.github.issues[492].labels = [{ name: 'enhancement' }, { name: 'bug' }];
    assert.match(await f.invoke('plan'), /v10\.16\.0-rc\.1/);
    f.github.issues[492].labels = [{ name: 'bug' }];
    assert.match(await f.invoke('plan'), /v10\.15\.3-rc\.1/);
    f.github.issues[492].labels = [];
    await assert.rejects(f.invoke('plan'), /Add a breaking-change, feature, or bug label/);
    f.noTags();
});

test('multiple marked PRs require an explicit selection and list the candidates', async (t) => {
    const f = fixture(t);
    const other = 'feature/next-major';

    f.git(['push', 'origin', f.source + ':refs/heads/' + other]);
    f.github.prs.push({ ...f.github.prs[0], number: 498, head: { ...f.github.prs[0].head, ref: other } });
    await assert.rejects(f.invoke('plan'), /Multiple release candidates: #497 .*#498 \(feature\/next-major\)/);
    const selected = await f.invoke('plan', { RC_PR: '#498' });

    assert.match(selected, /from feature\/next-major/);
    assert.match(selected, /PR #498/);
    f.noTags();
});

test('open drafts are eligible, but closed, merged, unmarked, and fork PRs are not', async (t) => {
    const f = fixture(t);
    const pr = f.github.prs[0];

    f.github.prs.push({ ...pr, number: 498, state: 'closed', merged_at: '2026-12-18T12:00:00Z' });
    f.github.prs.push({ ...pr, number: 499, state: 'closed' });
    f.github.prs.push({ ...pr, number: 500, head: { ...pr.head, repo: { full_name: 'someone/mantle-ui' } } });
    assert.match(await f.invoke('plan'), /PR #497/);
    for (const number of [498, 499, 500]) {
        await assert.rejects(f.invoke('plan', { RC_PR: String(number) }), /must be open/);
    }

    f.github.labelPresent = false;
    await assert.rejects(f.invoke('plan'), /No open PRs/);
    await assert.rejects(f.invoke('plan', { RC_PR: '497' }), /must be open/);
    f.noTags();
});

test('if the selected PR closes after planning, do not publish from it', async (t) => {
    const f = fixture(t);
    const plan = await f.planToken();

    f.github.prs[0].state = 'closed';
    await assert.rejects(f.invoke('publish', { RC_PR: '497', RC_PLAN: plan }), /must be open/);
    f.noTags();
});

test('the marker label alone does not affect a stable release', () => {
    const info = resolvePullRequestReleaseInfo({ labels: [{ name: 'Release Candidate' }] }, new Map(), []);

    assert.deepEqual(info.releaseLabels, []);
    assert.equal(info.effectiveLabel, null);
});

test('changed labels invalidate the internal plan', async (t) => {
    const f = fixture(t);
    const confirmation = await f.planToken();

    f.github.prs[0].labels = [{ name: 'feature' }];
    await assert.rejects(f.invoke('publish', { RC_PLAN: confirmation }), /plan changed/);
    assert.match(await f.invoke('plan'), /v10\.16\.0-rc\.1/);
    f.noTags();
});

test('preserves the PR release series and increments past the highest remote RC tag', async (t) => {
    const f = fixture(t);

    f.git(['tag', '-a', 'v11.0.0-rc.3', '-m', 'v11.0.0-rc.3 (Mantle RC PR #497)', f.source]);
    f.git(['push', 'origin', 'refs/tags/v11.0.0-rc.3']);
    f.github.prs[0].labels = [{ name: 'feature' }];
    assert.match(await f.invoke('plan'), /v11\.0\.0-rc\.4/);
});

test('can publish from a marked PR on another branch without a branch allowlist', async (t) => {
    const f = fixture(t);
    const other = 'feature/next-major';

    f.git(['push', 'origin', f.source + ':refs/heads/' + other]);
    f.github.prs[0].head.ref = other;
    const plan = await f.planToken();

    assert.equal(await f.invoke('publish', { RC_PLAN: plan }), 'Fixture prerelease URL');
    assert.equal(f.git(['rev-parse', other], f.remote), f.source);
});

test('a first candidate uses the selected PR, not unrelated stable changes', async (t) => {
    const f = fixture(t);

    fs.writeFileSync(path.join(f.cwd, 'stable-only.txt'), 'Unrelated stable change\n');
    f.git(['add', '.']);
    f.git(['commit', '-m', 'Stable-only change']);
    f.git(['tag', '-a', 'v10.15.3', '-m', 'New stable release']);
    f.git(['push', 'origin', 'main', 'refs/tags/v10.15.3']);
    f.github.prs[0].body += '\n\n<!-- Private template instructions -->\n![bad](https://example.test/hidden) <img src="bad">';

    f.git(['switch', branch]);
    const guide = path.join('components', 'doc', 'theming', 'v11-migration.md');

    f.github.prs[0].body += '\nSee the [migration guide](https://github.com/Mantle-UI/mantle-ui/blob/' + branch + '/components/doc/theming/v11-migration.md).';

    fs.mkdirSync(path.join(f.cwd, path.dirname(guide)), { recursive: true });
    fs.writeFileSync(path.join(f.cwd, guide), 'Pinned migration instructions\n');
    f.git(['add', guide]);
    f.git(['commit', '-m', 'Migration guide']);
    f.github.prs[0].head.sha = f.git(['rev-parse', 'HEAD']);
    f.git(['push', 'origin', branch]);
    f.git(['switch', 'main']);

    assert.match(await f.invoke('plan'), /summarize the source PR and linked issues/);
    await f.invoke('publish', { RC_PLAN: await f.planToken() });
    const [notes] = f.github.notes;

    assert.ok(notes.includes('/blob/' + f.github.prs[0].head.sha + '/components/doc/theming/v11-migration.md'));
    assert.doesNotMatch(notes, /stable.only|Private template|example\.test|<img|New since/);
    assert.equal(f.git(['show', tag + ':CHANGELOG.md'], f.remote), 'Stable changelog');
});

test('later RCs use the highest previous tag in the same version series, even on divergent branches', async (t) => {
    const f = fixture(t);

    await f.invoke('publish', { RC_PLAN: await f.planToken() });
    f.git(['tag', '-a', 'v11.0.0-rc.3', '-m', 'v11.0.0-rc.3 (Mantle RC PR #497)', tag]);
    f.git(['tag', '-a', 'v11.0.0-rc.10', '-m', 'v11.0.0-rc.10 (Mantle RC PR #497)', tag]);
    f.git(['tag', '-a', 'v10.15.3-rc.19', '-m', 'Unrelated series', f.main]);
    f.git(['push', 'origin', 'refs/tags/v11.0.0-rc.3', 'refs/tags/v11.0.0-rc.10', 'refs/tags/v10.15.3-rc.19']);
    f.git(['switch', '-c', 'candidate-v11-other', f.main]);
    fs.writeFileSync(path.join(f.cwd, 'replacement.txt'), 'Divergent v11 candidate\n');
    f.git(['add', '.']);
    f.git(['commit', '-m', 'Divergent replacement']);
    f.github.prs[0].head.ref = 'candidate-v11-other';
    f.github.prs[0].head.sha = f.git(['rev-parse', 'HEAD']);
    f.git(['push', 'origin', 'candidate-v11-other']);
    f.git(['switch', 'main']);

    const previousCommit = f.git(['rev-parse', 'v11.0.0-rc.10^{commit}'], f.remote);
    const preview = await f.invoke('plan');

    assert.match(preview, /v11\.0\.0-rc\.11/);
    assert.match(preview, /compare with v11\.0\.0-rc\.10/);
    await f.invoke('publish', { RC_PLAN: await f.planToken() });

    const next = 'v11.0.0-rc.11';
    const newCommit = f.git(['rev-parse', next + '^{commit}'], f.remote);
    const notes = f.github.notes.at(-1);

    assert.ok(notes.includes('/compare/' + previousCommit + '..' + newCommit + ')'));
    assert.match(notes, /New since v11\.0\.0-rc\.10/);
    assert.match(notes, /4 files changed \(1 added, 2 modified, 1 removed\)/);
    assert.match(notes, /Removed: feature\.txt/);
    assert.match(notes, /Added: replacement\.txt/);
    assert.doesNotMatch(notes, /10\.15\.3-rc\.19|Candidate highlights/);
    assert.equal(f.git(['show', next + ':CHANGELOG.md'], f.remote), 'Stable changelog');
});

test('only calls a new candidate version-only when both releases package the same source commit', async (t) => {
    const f = fixture(t);

    await f.invoke('publish', { RC_PLAN: await f.planToken() });
    f.github.prs[0].body += '\n\nFixes #72. Fixes #91. Fixes #111. Closes #112. See #777.\n\n<!-- Fixes #778 -->\n> Fixes #779\n`Fixes #780`\n```md\nFixes #781\n```';
    f.github.linked.push({ number: 72, repository: { nameWithOwner: 'Mantle-UI/mantle-ui' } }, { number: 782, repository: { nameWithOwner: 'example/other' } });
    f.github.issues[72] = { number: 72, title: 'Tooltip accessibility', labels: [] };
    f.github.issues[91] = { number: 91, title: 'New feature wins over bug label', labels: [{ name: 'bug' }, { name: 'enhancement' }] };
    f.github.issues[111] = { number: 111, title: 'Not an issue', labels: [{ name: 'bug' }], pull_request: {} };
    f.github.issues[112] = { number: 112, title: 'Generic closing link', labels: [] };
    await f.invoke('publish', { RC_PLAN: await f.planToken() });

    const versionOnly = f.github.notes.at(-1);

    assert.match(versionOnly, /New since v11\.0\.0-rc\.1/);
    assert.match(versionOnly, /No library source changes/);
    assert.match(versionOnly, /Only the release version was updated/);
    assert.match(versionOnly, /Full comparison/);
    assert.doesNotMatch(versionOnly, /2 files changed/);
    const [delta, fixes] = versionOnly.split('## All fixes in this RC');

    assert.doesNotMatch(delta, /Tooltip accessibility|Theming scope|New feature wins/);
    assert.match(fixes, /### Features[\s\S]*\[#91 New feature wins over bug label\][\s\S]*### Bug Fixes[\s\S]*\[#72 Tooltip accessibility\][\s\S]*\[#492 Theming scope\][\s\S]*### Other[\s\S]*\[#112 Generic closing link\]/);
    assert.equal(fixes.match(/\/issues\/72\b/g).length, 1);
    assert.doesNotMatch(fixes, /\/issues\/(?:111|777|778|779|780|781|782)\b/);
    assert.match(fixes, /list covers the whole candidate, not just changes/);

    f.git(['switch', branch]);
    fs.writeFileSync(path.join(f.cwd, 'package.json'), JSON.stringify({ ...packageJson, description: 'Real package metadata change' }, null, 4) + '\n');
    f.git(['commit', '-am', 'Update package metadata']);
    f.github.prs[0].head.sha = f.git(['rev-parse', 'HEAD']);
    f.git(['push', 'origin', branch]);
    f.git(['switch', 'main']);
    await f.invoke('publish', { RC_PLAN: await f.planToken() });

    const realChange = f.github.notes.at(-1);

    assert.match(realChange, /New since v11\.0\.0-rc\.2/);
    assert.match(realChange, /2 files changed/);
    assert.match(realChange, /Modified: package\.json/);
    assert.match(realChange, /## All fixes in this RC[\s\S]*Tooltip accessibility/);
    assert.doesNotMatch(realChange, /No library source changes|Only the release version/);
});
