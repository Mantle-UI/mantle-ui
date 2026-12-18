const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { releaseCandidate } = require('./release-candidate');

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

    git(['push', 'origin', 'main', branch]);
    git(['switch', 'main']);

    const env = {
        GITHUB_REPOSITORY: 'Mantle-UI/mantle-ui',
        GITHUB_REF: 'refs/heads/main',
        ACTOR: 'release-user',
        ALLOWED_RELEASE_ACTORS: 'other; release-user',
        RC_VERSION: tag,
        RC_SOURCE: branch,
        RUNNER_TEMP: runner,
        RELEASE_APP_SLUG: 'release-test'
    };
    const calls = [];
    const github = { releases: [[]], failCreate: false };
    const exec = (command, args, options) => {
        if (command !== 'gh') {
            return run(command, args, options);
        }

        calls.push(args);

        if (args[0] === 'api') {
            return { status: 0, stdout: args[1].startsWith('/users/') ? '42\n' : JSON.stringify(github.releases) };
        }

        assert.equal(git(['cat-file', '-t', tag], remote), 'tag', 'The remote tag must already exist before GitHub release creation');

        return github.failCreate ? { status: 1, stdout: '' } : { status: 0, stdout: 'Fixture prerelease URL\n' };
    };
    const noTags = () => assert.equal(git(['tag', '--list'], remote), '');
    const invoke = (mode, overrides = {}, getRegistryStatus = async () => 404) => releaseCandidate(mode, { cwd, env: { ...env, ...overrides }, exec, getRegistryStatus });

    return { git, remote, main, source, calls, github, workflow, cwd, noTags, invoke };
}

test('preview resolves the approved branch and writes no tag, release, or branch changes', async (t) => {
    const f = fixture(t);

    assert.match(await f.invoke('preview'), new RegExp(f.source));
    f.noTags();
    assert.equal(f.calls.length, 1);
    assert.equal(f.git(['rev-parse', 'HEAD']), f.main);
    assert.equal(f.git(['status', '--porcelain']), '');
});

test('publish creates only an annotated tag on a version-only commit, then a GitHub prerelease', async (t) => {
    const f = fixture(t);

    assert.equal(await f.invoke('publish', { RC_SOURCE: f.source, CONFIRM_RC: 'true' }), 'Fixture prerelease URL');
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
    assert.deepEqual(f.calls.at(-1), ['release', 'create', tag, '--repo', 'Mantle-UI/mantle-ui', '--verify-tag', '--prerelease', '--latest=false', '--title', tag, '--notes', 'Release candidate based on commit ' + f.source + '.']);
});

test('refuses incorrect actors, invalid versions, unconfirmed publishing, or non-pinned publishing', async (t) => {
    const f = fixture(t);

    await assert.rejects(f.invoke('preview', { ACTOR: 'unknown' }), /RELEASE_ALLOWED_ACTORS/);
    await assert.rejects(f.invoke('preview', { RC_VERSION: '11.0.0' }), /Expected an RC version/);
    await assert.rejects(f.invoke('publish', { RC_SOURCE: f.source }), /not confirmed/);
    await assert.rejects(f.invoke('publish', { CONFIRM_RC: 'true' }), /exact commit SHA/);
    await assert.rejects(f.invoke('publish', { RC_SOURCE: f.main, CONFIRM_RC: 'true' }), /current tip/);
    await assert.rejects(f.invoke('preview', { RC_SOURCE: 'main' }), /not in RELEASE_RC_SOURCE_BRANCHES/);
    assert.equal(f.calls.length, 0);
    f.noTags();
});

test('refuses a candidate with a different publish workflow', async (t) => {
    const f = fixture(t);

    f.git(['switch', branch]);
    fs.appendFileSync(path.join(f.cwd, f.workflow), '# different workflow\n');
    f.git(['commit', '-am', 'Different workflow']);
    f.git(['push', 'origin', branch]);
    f.git(['switch', 'main']);
    await assert.rejects(f.invoke('preview'), /same npm publishing workflow/);
    f.noTags();
});

test('refuses an occupied GitHub release or npm version, and fails closed on registry errors', async (t) => {
    const f = fixture(t);

    f.github.releases = [[], [{ tag_name: tag, draft: true }]];
    await assert.rejects(f.invoke('preview'), /GitHub release already uses this tag/);
    f.github.releases = [[]];
    await assert.rejects(
        f.invoke('preview', {}, async () => 200),
        /already published/
    );
    await assert.rejects(
        f.invoke('preview', {}, async () => 500),
        /Unexpected npm registry response/
    );
    f.noTags();
});

test('if GitHub release creation fails after tag push, refuses to reuse or move the tag', async (t) => {
    const f = fixture(t);
    const input = { RC_SOURCE: f.source, CONFIRM_RC: 'true' };

    f.github.failCreate = true;
    await assert.rejects(f.invoke('publish', input), /was pushed, but GitHub prerelease creation failed/);
    const originalTag = f.git(['rev-parse', tag], f.remote);

    await assert.rejects(f.invoke('publish', input), /already exists/);
    assert.equal(f.git(['rev-parse', tag], f.remote), originalTag);
    assert.equal(f.calls.filter((args) => args[0] === 'release').length, 1);
});

test('refuses publication if the source branch moves during preparation', async (t) => {
    const f = fixture(t);
    const registry = async () => {
        f.git(['update-ref', 'refs/heads/' + branch, f.main, f.source], f.remote);

        return 404;
    };

    await assert.rejects(f.invoke('publish', { RC_SOURCE: f.source, CONFIRM_RC: 'true' }, registry), /not the current tip/);
    f.noTags();
});
