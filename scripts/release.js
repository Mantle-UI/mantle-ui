const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BUMP_PRIORITY = {
    bug: 1,
    feature: 2,
    'breaking-change': 3
};
const FEATURE_LABELS = new Set(['enhancement', 'feature', 'type: new feature']);
const IGNORED_RELEASE_LABELS = new Set(['status: needs triage', 'release candidate']);
const STABLE_RELEASE_TAG = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const CLOSING_KEYWORDS_PATTERN = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)\b/gi;

const RELEASE_SECTIONS = [
    { title: 'Breaking Changes', matches: (labels) => labels.includes('breaking-change') },
    { title: 'Features', matches: (labels) => labels.some((label) => FEATURE_LABELS.has(label)) },
    { title: 'Bug Fixes', matches: (labels) => labels.includes('bug') },
    { title: 'Dependencies', matches: (labels) => labels.includes('dependencies') },
    { title: 'Docs', matches: (labels) => labels.includes('documentation') || labels.includes('docs') },
    { title: 'Other', matches: () => true }
];

function run(command, args, options = {}) {
    const result = spawnSync(command, args, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        ...options
    });

    if (result.status !== 0) {
        throw new Error(result.stderr.trim() || `Command failed: ${command} ${args.join(' ')}`);
    }

    return result.stdout.trim();
}

function findLastStableTag(cwd = process.cwd()) {
    const stableTags = run('git', ['tag', '--merged', 'HEAD', '--list', 'v[0-9]*'], { cwd })
        .split(/\r?\n/)
        .filter((tag) => STABLE_RELEASE_TAG.test(tag));

    if (!stableTags.length) {
        throw new Error('No reachable stable release tag was found.');
    }

    return run('git', ['describe', '--tags', '--abbrev=0', ...stableTags.flatMap((tag) => ['--match', tag])], { cwd });
}

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, content) {
    fs.writeFileSync(filePath, `${JSON.stringify(content, null, 4)}\n`);
}

function parseVersion(version) {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);

    if (!match) {
        throw new Error(`Unsupported version format: ${version}`);
    }

    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3])
    };
}

function incrementVersion(version, bump) {
    const parsed = parseVersion(version);

    if (bump === 'breaking-change') {
        return `${parsed.major + 1}.0.0`;
    }

    if (bump === 'feature') {
        return `${parsed.major}.${parsed.minor + 1}.0`;
    }

    return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
}

function normalizeLabels(labels) {
    return labels.map((label) => label.name.toLowerCase()).filter(Boolean);
}

function getHighestPriorityLabel(labels) {
    return labels.reduce((highest, label) => {
        if (!highest || BUMP_PRIORITY[label] > BUMP_PRIORITY[highest]) {
            return label;
        }

        return highest;
    }, null);
}

function extractClosingIssueNumbers(body) {
    const issueNumbers = new Set();
    const text = body || '';
    let match;

    while ((match = CLOSING_KEYWORDS_PATTERN.exec(text)) !== null) {
        issueNumbers.add(Number(match[1]));
    }

    return [...issueNumbers];
}

function fetchMergedPullRequests(lastTagDate) {
    const mergedSinceDate = lastTagDate.slice(0, 10);
    const prs = JSON.parse(run('gh', ['pr', 'list', '--state', 'merged', '--base', 'main', '--search', `merged:>=${mergedSinceDate}`, '--limit', '200', '--json', 'number,title,url,mergedAt,labels,body']));

    return prs.filter((pr) => pr.mergedAt > lastTagDate).sort((left, right) => new Date(left.mergedAt) - new Date(right.mergedAt));
}

function fetchPullRequestLinkedIssueNumbers(repo, pullRequestNumber) {
    const [owner, name] = repo.split('/');
    const response = JSON.parse(
        run('gh', [
            'api',
            'graphql',
            '-f',
            `query=query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      closingIssuesReferences(first: 100) {
        nodes {
          number
        }
      }
    }
  }
}`,
            '-F',
            `owner=${owner}`,
            '-F',
            `name=${name}`,
            '-F',
            `number=${pullRequestNumber}`
        ])
    );

    return response.data?.repository?.pullRequest?.closingIssuesReferences?.nodes?.map((issue) => issue.number) || [];
}

function fetchIssueLabelMap(repo, issueNumbers) {
    const issueMap = new Map();

    const [owner, name] = repo.split('/');

    for (const issueNumber of issueNumbers) {
        const response = JSON.parse(
            run('gh', [
                'api',
                'graphql',
                '-f',
                `query=query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    issue(number: $number) {
      number
      labels(first: 100) {
        nodes {
          name
        }
      }
    }
  }
}`,
                '-F',
                `owner=${owner}`,
                '-F',
                `name=${name}`,
                '-F',
                `number=${issueNumber}`
            ])
        );
        const issue = response.data?.repository?.issue;

        if (!issue) {
            continue;
        }

        issueMap.set(issueNumber, {
            labels: normalizeLabels(issue.labels?.nodes || [])
        });
    }

    return issueMap;
}

function resolvePullRequestReleaseInfo(pr, issueMap, githubLinkedIssueNumbers) {
    const bodyLinkedIssueNumbers = extractClosingIssueNumbers(pr.body);
    const linkedIssueNumbers = [...new Set([...bodyLinkedIssueNumbers, ...githubLinkedIssueNumbers])];
    const linkedIssues = linkedIssueNumbers.map((issueNumber) => issueMap.get(issueNumber)).filter(Boolean);
    const labels = [...new Set([...normalizeLabels(pr.labels || []), ...linkedIssues.flatMap((issue) => issue.labels)])];
    const releaseLabels = labels.filter((label) => !IGNORED_RELEASE_LABELS.has(label));
    const hasFeatureLabel = releaseLabels.some((label) => FEATURE_LABELS.has(label));
    const effectiveLabel = releaseLabels.includes('breaking-change') ? 'breaking-change' : hasFeatureLabel ? 'feature' : releaseLabels.length ? 'bug' : null;

    return {
        number: pr.number,
        title: pr.title,
        url: pr.url,
        mergedAt: pr.mergedAt,
        bodyLinkedIssueNumbers,
        githubLinkedIssueNumbers,
        linkedIssueNumbers,
        labels,
        releaseLabels,
        hasFeatureLabel,
        effectiveLabel
    };
}

function detectBump(prs) {
    const labels = prs.map((pr) => pr.effectiveLabel).filter(Boolean);

    return getHighestPriorityLabel(labels);
}

function updatePackageVersion(filePath, nextVersion) {
    const content = readJson(filePath);

    content.version = nextVersion;

    if (content.packages && content.packages['']) {
        content.packages[''].version = nextVersion;
    }

    writeJson(filePath, content);
}

function formatReleaseItem(pr) {
    const linkedIssuesSuffix = pr.linkedIssueNumbers.length ? ` (issues: ${pr.linkedIssueNumbers.map((issueNumber) => `#${issueNumber}`).join(', ')})` : '';

    return `- ${pr.title} [#${pr.number}](${pr.url})${linkedIssuesSuffix}`;
}

function buildReleaseNotes(nextVersion, today, compareUrl, prs) {
    const grouped = new Map(RELEASE_SECTIONS.map(({ title }) => [title, []]));
    const included = new Set();

    for (const pr of prs) {
        if (included.has(pr.number)) {
            continue;
        }

        const section = RELEASE_SECTIONS.find(({ matches }) => matches(pr.releaseLabels));

        grouped.get(section.title).push(pr);
        included.add(pr.number);
    }

    const sections = [...grouped.entries()].filter(([, items]) => items.length).map(([title, items]) => `## ${title}\n\n${items.map(formatReleaseItem).join('\n')}`);

    return [`## [${nextVersion}](${compareUrl}) (${today})`, '', `[Full Changelog](${compareUrl})`, '', ...sections].join('\n');
}

function prependChangelogEntry(filePath, entry) {
    const current = fs.readFileSync(filePath, 'utf8');
    const header = '# Changelog';

    if (!current.startsWith(header)) {
        throw new Error(`${path.basename(filePath)} is missing the expected "# Changelog" header.`);
    }

    const body = current.slice(header.length).replace(/^\r?\n*/, '');
    const next = `${header}\n\n${entry}\n\n${body.trimStart()}`;

    fs.writeFileSync(filePath, `${next.trimEnd()}\n`);
}

function main() {
    const repo = process.env.GITHUB_REPOSITORY;

    if (!repo) {
        throw new Error('GITHUB_REPOSITORY is required.');
    }

    const packageJsonPath = path.resolve('package.json');
    const packageLockPath = path.resolve('package-lock.json');
    const changelogPath = path.resolve('CHANGELOG.md');
    const releaseNotesPath = path.resolve('RELEASE_NOTES.md');
    const currentVersion = readJson(packageJsonPath).version;
    const lastTag = findLastStableTag();
    const lastTagDate = run('git', ['log', '-1', '--format=%cI', lastTag]);
    const lastTaggedVersion = lastTag.replace(/^v/, '');

    if (currentVersion !== lastTaggedVersion) {
        throw new Error(`package.json version (${currentVersion}) does not match the latest stable tag (${lastTag}).`);
    }

    const mergedPullRequests = fetchMergedPullRequests(lastTagDate);

    if (!mergedPullRequests.length) {
        throw new Error(`No merged pull requests found after ${lastTag}.`);
    }

    const githubLinkedIssueNumbersByPr = new Map(mergedPullRequests.map((pr) => [pr.number, fetchPullRequestLinkedIssueNumbers(repo, pr.number)]));
    const allIssueNumbers = [
        ...new Set(
            mergedPullRequests.flatMap((pr) => {
                const bodyLinkedIssueNumbers = extractClosingIssueNumbers(pr.body);
                const githubLinkedIssueNumbers = githubLinkedIssueNumbersByPr.get(pr.number) || [];

                return [...bodyLinkedIssueNumbers, ...githubLinkedIssueNumbers];
            })
        )
    ];
    const issueMap = fetchIssueLabelMap(repo, allIssueNumbers);
    const releasePullRequests = mergedPullRequests.map((pr) => resolvePullRequestReleaseInfo(pr, issueMap, githubLinkedIssueNumbersByPr.get(pr.number) || [])).filter((pr) => pr.effectiveLabel);
    const detectedBump = detectBump(releasePullRequests);

    if (!detectedBump) {
        throw new Error('No release label found since the latest tag. Apply a repository label to the PR or a linked issue before creating a release.');
    }

    const nextVersion = incrementVersion(currentVersion, detectedBump);
    const today = new Date().toISOString().slice(0, 10);
    const compareUrl = `https://github.com/${repo}/compare/${lastTag}...v${nextVersion}`;
    const releaseNotes = buildReleaseNotes(nextVersion, today, compareUrl, releasePullRequests);

    updatePackageVersion(packageJsonPath, nextVersion);

    if (fs.existsSync(packageLockPath)) {
        updatePackageVersion(packageLockPath, nextVersion);
    }

    prependChangelogEntry(changelogPath, releaseNotes);
    fs.writeFileSync(releaseNotesPath, `${releaseNotes}\n`);
    console.log(`Prepared ${nextVersion} from ${releasePullRequests.length} merged pull request(s) since ${lastTag}.`);
    console.log(`Detected bump: ${detectedBump}`);
}

module.exports = { RELEASE_SECTIONS, buildReleaseNotes, detectBump, findLastStableTag, incrementVersion, resolvePullRequestReleaseInfo };

if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}
