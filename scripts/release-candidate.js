const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { buildCandidateNotes, findMigrationGuide } = require('./release-candidate-notes');
const { planCandidateVersion, selectCandidate } = require('./release-candidate-version');

const REPOSITORY = 'Mantle-UI/mantle-ui';
const PUBLISH_WORKFLOW = '.github/workflows/npm-publish.yml';
const MANIFESTS = ['package.json', 'package-lock.json'];
const PACKAGE_NAME = '@mantle-ui/react';
const SHA = /^[0-9a-f]{40}$/;

function run(command, args, options) {
    return spawnSync(command, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...options });
}

function requireSuccess(result, message) {
    if (result.status !== 0 || result.error) {
        throw new Error(message);
    }

    return result.stdout.trimEnd();
}

function splitList(value = '') {
    return value
        .split(/[,;\n]/)
        .map((part) => part.trim())
        .filter(Boolean);
}

function readCandidateTip(sourceRef, git) {
    const tip = requireSuccess(git(['ls-remote', '--exit-code', '--refs', 'origin', sourceRef]), 'Cannot resolve the approved candidate branch.');
    const [sha, ref, ...remaining] = tip.split('\t');

    if (!SHA.test(sha) || ref !== sourceRef || remaining.length) {
        throw new Error('Unexpected remote candidate branch response.');
    }

    return sha;
}

async function registryStatus(version) {
    const url = 'https://registry.npmjs.org/@mantle-ui%2Freact/' + version;
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: 'error' });

    await response.body?.cancel();

    return response.status;
}

async function checkUnpublished(tag, tagRef, version, git, gh, getRegistryStatus) {
    const tagCheck = git(['ls-remote', '--exit-code', '--refs', 'origin', tagRef]);

    if (tagCheck.status === 0) {
        throw new Error('This Git tag already exists; it will not be moved or reused.');
    }

    if (tagCheck.status !== 2 || tagCheck.error) {
        throw new Error('Could not verify whether the Git tag exists.');
    }

    const pages = JSON.parse(gh(['api', '--paginate', '--slurp', 'repos/' + REPOSITORY + '/releases?per_page=100'], 'Could not check for existing GitHub releases.'));

    if (!Array.isArray(pages) || !pages.every(Array.isArray)) {
        throw new Error('Could not check for existing GitHub releases.');
    }

    if (pages.flat().some((release) => release.tag_name === tag)) {
        throw new Error('A GitHub release already uses this tag.');
    }

    const status = await getRegistryStatus(version).catch(() => {
        throw new Error('Could not check the npm registry.');
    });

    if (status === 200) {
        throw new Error('This npm version is already published.');
    }

    if (status !== 404) {
        throw new Error('Unexpected npm registry response; refusing to publish.');
    }
}

function prepareVersion(git, exec, prepared, sourceSha, version) {
    const originals = MANIFESTS.map((file) => {
        const contents = requireSuccess(git(['show', sourceSha + ':' + file]), 'Cannot read candidate manifest: ' + file);

        fs.writeFileSync(path.join(prepared, file), contents + '\n');

        return JSON.parse(contents);
    });
    const [manifest, lock] = originals;
    const args = ['version', version, '--no-git-tag-version', '--ignore-scripts', '--workspaces=false', '--offline'];
    const windowsNpm = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
    const result = process.platform === 'win32' ? exec(process.execPath, [windowsNpm, ...args], { cwd: prepared }) : exec('npm', args, { cwd: prepared });

    requireSuccess(result, 'npm could not prepare the candidate version.');
    assert.equal(manifest.name, PACKAGE_NAME);
    assert.equal(lock.name, manifest.name);
    assert.equal(lock.version, manifest.version);
    assert.equal(lock.packages[''].version, manifest.version);
    manifest.version = version;
    lock.version = version;
    lock.packages[''].version = version;

    for (const [index, file] of MANIFESTS.entries()) {
        assert.deepEqual(JSON.parse(fs.readFileSync(path.join(prepared, file), 'utf8')), originals[index], 'Only version fields may change in ' + file);
    }
}

function isVersionOnlyComparison(git, { plan, sourceSha, previousCommit, diff }) {
    if (diff !== 'M\0package-lock.json\0M\0package.json\0') {
        return false;
    }

    const read = (args, message) => requireSuccess(git(args), message);
    const objectType = read(['cat-file', '-t', plan.previous.object], 'Cannot inspect the previous RC tag.');
    const parent = read(['show', '-s', '--format=%P', previousCommit], 'Cannot inspect the previous RC commit parent.');

    if (objectType !== 'tag' || parent !== sourceSha) {
        return false;
    }

    const [manifest, lock] = MANIFESTS.map((file) => JSON.parse(read(['show', sourceSha + ':' + file], 'Cannot read the candidate manifest.')));
    const previousVersion = plan.previous.tag.slice(1);

    manifest.version = previousVersion;
    lock.version = previousVersion;
    lock.packages[''].version = previousVersion;

    return [manifest, lock].every((expected, index) => {
        const previous = JSON.parse(read(['show', previousCommit + ':' + MANIFESTS[index]], 'Cannot read the previous RC manifest.'));

        return isDeepStrictEqual(previous, expected);
    });
}

function prepareCandidateNotes(git, { plan, sourceSha, sourceBranch, candidate, prepared }) {
    let previousCommit;
    let releaseCommit;
    let diff;
    let migrationGuide;
    let versionOnly = false;

    if (plan.previous) {
        const { tag, object } = plan.previous;

        requireSuccess(git(['fetch', '--no-tags', 'origin', 'refs/tags/' + tag]), 'Cannot fetch the previous RC tag: ' + tag);
        const fetched = requireSuccess(git(['rev-parse', 'FETCH_HEAD']), 'Cannot resolve the previous RC tag.');

        if (fetched !== object) {
            throw new Error('The previous RC tag changed while it was fetched.');
        }

        previousCommit = requireSuccess(git(['rev-parse', object + '^{commit}']), 'The previous RC tag does not point to a commit.');
        releaseCommit = requireSuccess(git(['rev-parse', 'HEAD'], candidate), 'Cannot resolve the new RC commit.');
        diff = requireSuccess(git(['diff', '--name-status', '-z', '--no-renames', '--no-ext-diff', '--no-textconv', previousCommit, releaseCommit, '--']), 'Cannot compare the two candidate releases.');
        versionOnly = isVersionOnlyComparison(git, { plan, sourceSha, previousCommit, diff });
    } else {
        const guide = findMigrationGuide({ repository: REPOSITORY, branch: sourceBranch, sourceSha, body: plan.body });

        if (guide && requireSuccess(git(['ls-tree', '--format=%(objectmode)', sourceSha, '--', guide]), 'Cannot inspect the candidate migration guide.') === '100644') {
            migrationGuide = guide;
        }
    }

    const notes = path.join(prepared, 'RELEASE_NOTES.md');

    fs.writeFileSync(notes, buildCandidateNotes({ repository: REPOSITORY, plan, sourceSha, previousCommit, releaseCommit, diff, migrationGuide, versionOnly }));

    return notes;
}

async function releaseCandidate(mode, { env = process.env, cwd = process.cwd(), exec = run, getRegistryStatus = registryStatus } = {}) {
    if (mode !== 'plan' && mode !== 'publish') {
        throw new Error('Invalid release candidate action.');
    }

    if (env.GITHUB_REPOSITORY !== REPOSITORY || env.GITHUB_REF !== 'refs/heads/main') {
        throw new Error('Run Release from the official repository main branch.');
    }

    if (!env.ACTOR || !splitList(env.ALLOWED_RELEASE_ACTORS).includes(env.ACTOR)) {
        throw new Error('The actor is not in RELEASE_ALLOWED_ACTORS.');
    }

    if (mode === 'publish' && !env.RC_PLAN) {
        throw new Error('The RC plan from this Release run is required.');
    }

    const git = (args, dir = cwd) => exec('git', args, { cwd: dir });
    const gh = (args, message) => requireSuccess(exec('gh', args, { cwd }), message);
    const candidatePr = selectCandidate(REPOSITORY, env.RC_PR, gh);
    const sourceBranch = candidatePr.head.ref;
    const sourceRef = 'refs/heads/' + sourceBranch;
    const sourceSha = candidatePr.head.sha;

    requireSuccess(git(['check-ref-format', sourceRef]), 'The PR head is not a valid Git branch.');
    const controlSha = requireSuccess(git(['rev-parse', 'HEAD']), 'Cannot resolve the Release workflow commit.');
    const checkSourceTip = () => {
        if (readCandidateTip(sourceRef, git) !== sourceSha) {
            throw new Error('The candidate SHA is not the current tip of the approved branch.');
        }
    };

    checkSourceTip();
    requireSuccess(git(['fetch', '--no-tags', '--depth=1', 'origin', sourceRef]), 'Cannot fetch the candidate branch.');

    if (requireSuccess(git(['rev-parse', 'FETCH_HEAD^{commit}']), 'Cannot resolve the fetched commit.') !== sourceSha) {
        throw new Error('The candidate branch changed while it was fetched.');
    }

    const workflowMatch = 'The candidate must carry the same npm publishing workflow as main.';

    requireSuccess(git(['cat-file', '-e', controlSha + ':' + PUBLISH_WORKFLOW]), workflowMatch);
    requireSuccess(git(['diff', '--quiet', controlSha, sourceSha, '--', PUBLISH_WORKFLOW]), workflowMatch);

    for (const file of MANIFESTS) {
        const mode = requireSuccess(git(['ls-tree', '--format=%(objectmode)', sourceSha, '--', file]), 'Cannot inspect candidate manifests.');

        if (mode !== '100644') {
            throw new Error('The candidate must contain regular package.json and package-lock.json files.');
        }
    }

    const planVersion = () =>
        planCandidateVersion({
            repository: REPOSITORY,
            branch: sourceBranch,
            sourceSha,
            prNumber: candidatePr.number,
            cwd,
            gh,
            gitOutput: (args, message) => requireSuccess(git(args), message)
        });
    const plan = planVersion();

    if (mode === 'publish' && env.RC_PLAN !== plan.confirmation) {
        throw new Error('The RC plan changed after validation. No tag was pushed.');
    }

    const { tag } = plan;
    const version = tag.slice(1);
    const tagRef = 'refs/tags/' + tag;

    await checkUnpublished(tag, tagRef, version, git, gh, getRegistryStatus);

    if (!env.RUNNER_TEMP) {
        throw new Error('RUNNER_TEMP is required.');
    }

    const prepared = fs.mkdtempSync(path.join(env.RUNNER_TEMP, 'mantle-rc-'));

    prepareVersion(git, exec, prepared, sourceSha, version);

    if (mode === 'plan') {
        return {
            confirmation: plan.confirmation,
            message: [
                'Planned ' + tag + ' from ' + sourceBranch + ' at ' + sourceSha,
                'PR #' + plan.number + '; linked issues: ' + (plan.issueNumbers.map((number) => '#' + number).join(', ') || 'none'),
                'Stable baseline: ' + plan.baseline + '; version bump: ' + plan.bump,
                'Release notes: ' + (plan.previous ? 'compare with ' + plan.previous.tag : 'summarize the source PR and linked issues')
            ].join('\n')
        };
    }

    if (!/^[a-zA-Z0-9-]+$/.test(env.RELEASE_APP_SLUG || '')) {
        throw new Error('The GitHub App identity is missing.');
    }

    const bot = env.RELEASE_APP_SLUG + '[bot]';
    const botId = gh(['api', '/users/' + bot, '--jq', '.id'], 'Cannot resolve the GitHub App identity.');

    if (!/^\d+$/.test(botId)) {
        throw new Error('Cannot resolve the GitHub App identity.');
    }

    const candidate = path.join(prepared, 'candidate');

    requireSuccess(git(['worktree', 'add', '--detach', candidate, sourceSha]), 'Cannot create the detached release worktree.');

    for (const file of MANIFESTS) {
        fs.copyFileSync(path.join(prepared, file), path.join(candidate, file));
    }

    requireSuccess(git(['diff', '--check'], candidate), 'The release commit would contain whitespace errors.');

    const changed = requireSuccess(git(['diff', '--name-only'], candidate), 'Cannot inspect release changes.');

    if (changed.split(/\r?\n/).join(',') !== 'package-lock.json,package.json') {
        throw new Error('Only the manifest and lockfile version may change.');
    }

    const noHooks = ['-c', 'core.hooksPath=' + (process.platform === 'win32' ? 'NUL' : '/dev/null')];
    const identity = [...noHooks, '-c', 'user.name=' + bot, '-c', 'user.email=' + botId + '+' + bot + '@users.noreply.github.com'];

    requireSuccess(git([...identity, '-c', 'commit.gpgsign=false', 'commit', '-m', 'chore(release): ' + tag, '--only', '--', ...MANIFESTS], candidate), 'Cannot commit the release version.');

    if (requireSuccess(git(['rev-parse', 'HEAD^'], candidate), 'Cannot resolve the release commit parent.') !== sourceSha) {
        throw new Error('Unexpected release commit parent.');
    }

    const tagSubject = tag + ' (Mantle RC PR #' + plan.number + ')';

    requireSuccess(git([...identity, '-c', 'tag.gpgsign=false', 'tag', '-a', tag, '-m', tagSubject], candidate), 'Cannot create the annotated RC tag.');
    const notes = prepareCandidateNotes(git, { plan, sourceSha, sourceBranch, candidate, prepared });

    checkSourceTip();
    await checkUnpublished(tag, tagRef, version, git, gh, getRegistryStatus);

    if (planVersion().confirmation !== plan.confirmation) {
        throw new Error('The RC plan changed before publication. No tag was pushed.');
    }

    requireSuccess(git([...noHooks, '-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', 'push', 'origin', tagRef + ':' + tagRef], candidate), 'Cannot push the RC tag.');
    return {
        message: gh(
            ['release', 'create', tag, '--repo', REPOSITORY, '--verify-tag', '--prerelease', '--latest=false', '--title', tag, '--notes-file', notes],
            'Tag ' + tag + ' was pushed, but GitHub prerelease creation failed. Verify the existing tag before retrying that step.'
        )
    };
}

if (require.main === module) {
    releaseCandidate(process.argv[2])
        .then(({ message, confirmation }) => {
            console.log(message);

            if (confirmation && process.env.GITHUB_OUTPUT) {
                fs.appendFileSync(process.env.GITHUB_OUTPUT, 'rc_plan=' + confirmation + '\n');
            }

            if (confirmation && process.env.GITHUB_STEP_SUMMARY) {
                fs.appendFileSync(
                    process.env.GITHUB_STEP_SUMMARY,
                    message
                        .split('\n')
                        .map((line) => '    ' + line)
                        .join('\n') + '\n'
                );
            }
        })
        .catch((error) => {
            console.error('::error::' + error.message);
            process.exitCode = 1;
        });
}

module.exports = { releaseCandidate };
