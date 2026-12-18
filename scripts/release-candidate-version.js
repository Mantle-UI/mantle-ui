const { createHash } = require('node:crypto');
const { findLastStableTag, incrementVersion, resolvePullRequestReleaseInfo } = require('./release');

const VERSION_NUMBER = '((?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*))';
const RC_TAG = new RegExp('^v' + VERSION_NUMBER + '-rc\\.(0|[1-9]\\d*)$');
const STABLE_TAG = new RegExp('^v' + VERSION_NUMBER + '$');
const RC_LABEL = 'Release Candidate';
const BUMPS = [
    ['breaking-change', ['breaking-change']],
    ['feature', ['feature', 'enhancement', 'type: new feature']],
    ['bug', ['bug']]
];
const CLOSING_ISSUES_QUERY = [
    'query($owner: String!, $name: String!, $number: Int!) {',
    '  repository(owner: $owner, name: $name) {',
    '    pullRequest(number: $number) {',
    '      closingIssuesReferences(first: 100) {',
    '        pageInfo { hasNextPage }',
    '        nodes { number repository { nameWithOwner } }',
    '      }',
    '    }',
    '  }',
    '}'
].join('\n');

function pages(gh, route) {
    const result = JSON.parse(gh(['api', '--paginate', '--slurp', route], 'Cannot read GitHub release metadata: ' + route));

    if (!Array.isArray(result) || !result.every(Array.isArray)) {
        throw new Error('Unexpected paginated GitHub response.');
    }

    return result.flat();
}

function eligible(pr, repository) {
    return (
        pr?.state === 'open' &&
        !pr.merged_at &&
        pr.base?.repo?.full_name === repository &&
        pr.base.ref === 'main' &&
        pr.head?.repo?.full_name === repository &&
        typeof pr.head.ref === 'string' &&
        Boolean(pr.head.ref) &&
        pr.head.ref !== 'main' &&
        /^[0-9a-f]{40}$/.test(pr.head.sha) &&
        Number.isSafeInteger(pr.number) &&
        pr.number > 0 &&
        pr.labels?.some((label) => label.name === RC_LABEL)
    );
}

function readPr(repository, number, gh) {
    const pr = JSON.parse(gh(['api', 'repos/' + repository + '/pulls/' + number], 'Cannot read PR #' + number + '.'));

    if (!eligible(pr, repository) || pr.number !== number) {
        throw new Error('PR #' + number + ' must be open (drafts allowed), target main from this repository, and have the Release Candidate label.');
    }

    return pr;
}

function selectCandidate(repository, requestedPr, gh) {
    const request = requestedPr?.trim();

    if (request) {
        const match = /^#?([1-9]\d*)$/.exec(request);
        const number = Number(match?.[1]);

        if (!Number.isSafeInteger(number)) {
            throw new Error('Enter a pull request number, for example 497.');
        }

        return readPr(repository, number, gh);
    }

    const route = 'repos/' + repository + '/pulls?state=open&base=main&per_page=100';
    const candidates = pages(gh, route)
        .filter((pr) => eligible(pr, repository))
        .sort((a, b) => a.number - b.number);

    if (candidates.length === 0) {
        throw new Error('No open PRs (including drafts) into main have the Release Candidate label.');
    }

    if (candidates.length > 1) {
        const choices = candidates.map((pr) => '#' + pr.number + ' (' + pr.head.ref + ')').join(', ');

        throw new Error('Multiple release candidates: ' + choices + '. Enter one PR number in the Release workflow.');
    }

    return candidates[0];
}

function findCandidatePr(repository, branch, sha, prNumber, gh) {
    const [owner, name] = repository.split('/');
    const pr = readPr(repository, prNumber, gh);

    if (pr.head.sha !== sha || pr.head.ref !== branch) {
        throw new Error('The selected PR no longer points to the pinned candidate branch and commit.');
    }

    const response = JSON.parse(gh(['api', 'graphql', '-f', 'query=' + CLOSING_ISSUES_QUERY, '-f', 'owner=' + owner, '-f', 'name=' + name, '-F', 'number=' + pr.number], 'Cannot read the candidate PR linked issues.'));
    const links = response.data?.repository?.pullRequest?.closingIssuesReferences;

    if (response.errors?.length || !Array.isArray(links?.nodes) || links.pageInfo?.hasNextPage !== false) {
        throw new Error('Could not verify all linked candidate issues.');
    }

    const candidateBody = (typeof pr.body === 'string' ? pr.body : '')
        .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
        .replace(/^\s{0,3}(```+|~~~+)[^\n]*\n[\s\S]*?(?:\n\s{0,3}\1[^\n]*(?:\n|$)|$)/gm, '\n')
        .replace(/^ {0,3}>[^\n]*/gm, '')
        .replace(/(`+)[^`\n]*\1/g, '');
    const bodyIssues = resolvePullRequestReleaseInfo({ ...pr, body: candidateBody }, new Map(), []).bodyLinkedIssueNumbers;
    const explicitFixes = new Set([...candidateBody.matchAll(/\bfix(?:e[sd])?\s+#(\d+)\b/gi)].map(([, number]) => Number(number)));
    const linkedIssues = links.nodes.filter((issue) => issue.repository?.nameWithOwner === repository).map((issue) => issue.number);
    const referencedNumbers = [...new Set([...bodyIssues, ...linkedIssues])].sort((a, b) => a - b);
    const labels = new Set((pr.labels || []).map((label) => label.name.toLowerCase()));

    const issues = [];

    for (const number of referencedNumbers) {
        if (!Number.isSafeInteger(number) || number <= 0) {
            throw new Error('Invalid issue number in candidate metadata.');
        }

        const issue = JSON.parse(gh(['api', 'repos/' + repository + '/issues/' + number], 'Cannot read candidate issue #' + number));

        if (issue.number !== number || !Array.isArray(issue.labels)) {
            throw new Error('Unexpected issue metadata for #' + number);
        }

        if (!issue.pull_request) {
            const issueLabels = issue.labels.map(({ name }) => name.toLowerCase());

            issues.push({ number, title: typeof issue.title === 'string' ? issue.title : '', labels: issueLabels.sort(), fixedByKeyword: explicitFixes.has(number) });

            for (const label of issueLabels) {
                labels.add(label);
            }
        }
    }

    const bump = BUMPS.find(([, aliases]) => aliases.some((label) => labels.has(label)))?.[0];

    if (!bump) {
        throw new Error('Add a breaking-change, feature, or bug label to PR #' + pr.number + ' or a linked issue.');
    }

    return {
        number: pr.number,
        issueNumbers: issues.map(({ number }) => number),
        issues,
        bump,
        title: typeof pr.title === 'string' ? pr.title : '',
        body: typeof pr.body === 'string' ? pr.body : ''
    };
}

function remoteTags(gitOutput) {
    const rows = gitOutput(['ls-remote', '--tags', '--refs', 'origin'], 'Cannot read remote tags.');
    const tags = new Map();

    for (const line of rows.split(/\r?\n/).filter(Boolean)) {
        const [sha, ref] = line.split('\t');

        if (/^[0-9a-f]{40}$/.test(sha) && ref?.startsWith('refs/tags/')) {
            tags.set(ref.slice('refs/tags/'.length), sha);
        }
    }

    return tags;
}

function previousSeries(gitOutput, tags, prNumber) {
    const annotations = gitOutput(['for-each-ref', '--format=%(refname)%09%(objectname)%09%(objecttype)%09%(subject)', 'refs/tags'], 'Cannot inspect previous RC series.');
    const series = new Set();

    for (const line of annotations.split(/\r?\n/)) {
        const [ref, sha, objectType, subject] = line.split('\t');
        const tag = ref.slice('refs/tags/'.length);
        const match = RC_TAG.exec(tag);

        if (match && tags.get(tag) === sha && objectType === 'tag' && subject === tag + ' (Mantle RC PR #' + prNumber + ')') {
            series.add(match[1]);
        }
    }

    if (series.size > 1) {
        throw new Error('PR #' + prNumber + ' already has more than one RC series.');
    }

    return [...series][0];
}

function isNewer(candidate, stable) {
    const left = candidate.split('.').map(BigInt);
    const right = stable.split('.').map(BigInt);
    const firstDifference = left.findIndex((part, index) => part !== right[index]);

    return firstDifference !== -1 && left[firstDifference] > right[firstDifference];
}

function planCandidateVersion({ repository, branch, sourceSha, prNumber, cwd, gh, gitOutput }) {
    const pr = findCandidatePr(repository, branch, sourceSha, prNumber, gh);
    const baseline = findLastStableTag(cwd);
    const tags = remoteTags(gitOutput);
    const target = previousSeries(gitOutput, tags, pr.number) || incrementVersion(baseline.slice(1), pr.bump);

    if (!STABLE_TAG.test('v' + target) || !isNewer(target, baseline.slice(1)) || tags.has('v' + target)) {
        throw new Error('The RC target is no longer newer than the stable release. Use a new candidate PR.');
    }

    let last = 0n;
    let previous = null;

    for (const [tag, object] of tags) {
        const match = RC_TAG.exec(tag);

        if (match?.[1] === target && BigInt(match[2]) > last) {
            last = BigInt(match[2]);
            previous = { tag, object };
        }
    }

    const tag = 'v' + target + '-rc.' + (last + 1n);

    if (tag.length > 100) {
        throw new Error('Generated RC version is too long.');
    }

    const fingerprint = createHash('sha256')
        .update(JSON.stringify([repository, branch, sourceSha, pr.number, pr.issueNumbers, pr.bump, baseline, target, tag, previous, pr.issues, ...(previous ? [] : [pr.title, pr.body])]))
        .digest('hex')
        .slice(0, 24);

    return { ...pr, baseline, tag, previous, confirmation: sourceSha + '.' + fingerprint + ':' + branch };
}

module.exports = { planCandidateVersion, selectCandidate };
