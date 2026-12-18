const { RELEASE_SECTIONS } = require('./release');

function oneLine(value = '') {
    return value
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function markdownText(value) {
    return oneLine(value)
        .replace(/[\\`*_[\]~|]/g, '\\$&')
        .replace(/[&<>@]/g, (character) => '&#' + character.charCodeAt(0) + ';');
}

function pullRequestSummary(body) {
    const plain = body
        .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
        .replace(/^ *(```+|~~~+)[^\n]*\n[\s\S]*?(?:\n *\1[^\n]*(?:\n|$)|$)/gm, '\n')
        .replace(/!\[([^\]]*)\]\([^\n)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^\n)]*\)/g, '$1')
        .trim();
    const lines = plain
        .split(/\r?\n/)
        .filter((line) => !/^\s*(?:(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?|supersedes)\s+#\d+|[-*] \[[ xX]\]|<)/i.test(line))
        .slice(0, 40);
    const summary = lines
        .map((line) => {
            const prose = line.replace(/`([^`]+)`/g, '$1');
            const bullet = /^\s*[-*] (.+)$/.exec(prose);
            const heading = /^\s*#{1,6}\s+(.+)$/.exec(prose);

            if (bullet) {
                return '- ' + markdownText(bullet[1]);
            }

            return markdownText(heading?.[1] || prose);
        })
        .join('\n')
        .trim();

    return summary.length > 7000 ? summary.slice(0, 7000).trimEnd() + '\n\n_See the source pull request for the full description._' : summary;
}

function changeSummary(entries) {
    if (!entries) {
        return ['The tagged source trees are identical.'];
    }

    const parts = entries.split('\0');

    if (parts.pop() !== '' || parts.length % 2 !== 0) {
        throw new Error('Unexpected Git output while summarizing RC changes.');
    }

    const changes = [];
    const types = { A: 'Added', M: 'Modified', D: 'Removed', T: 'Type changed' };

    for (let index = 0; index < parts.length; index += 2) {
        const status = parts[index];
        const file = parts[index + 1];

        if (!Object.hasOwn(types, status) || !file) {
            throw new Error('Unexpected Git change status while summarizing RC changes.');
        }

        changes.push({ status, file });
    }

    const counts = Object.entries(types)
        .map(([status, label]) => {
            const count = changes.filter((change) => change.status === status).length;

            return count ? count + ' ' + label.toLowerCase() : null;
        })
        .filter(Boolean);
    const versionFiles = new Set(['package.json', 'package-lock.json']);
    const display = [...changes.filter(({ file }) => !versionFiles.has(file)), ...changes.filter(({ file }) => versionFiles.has(file))];
    const visible = display.slice(0, 12);
    const remaining = display.length - visible.length;
    const files = visible.map(({ status, file }) => '- ' + types[status] + ': ' + markdownText(file));

    if (remaining > 0) {
        files.push('- … and ' + remaining + ' more. See the full comparison.');
    }

    return [changes.length + (changes.length === 1 ? ' file changed (' : ' files changed (') + counts.join(', ') + ').', '', ...files];
}

function cumulativeIssueNotes(issues, repoUrl) {
    const lines = ['', '## All fixes in this RC', ''];

    if (!issues.length) {
        return [...lines, 'The source PR has no verified closing links to issues.'];
    }

    lines.push('Issues marked for closure by the source PR. This list covers the whole candidate, not just changes since the previous RC.');
    const grouped = new Map(RELEASE_SECTIONS.map((section) => [section, []]));
    const bugSection = RELEASE_SECTIONS.find(({ matches }) => matches(['bug']));
    const otherSection = RELEASE_SECTIONS.at(-1);

    for (const issue of issues) {
        const section = RELEASE_SECTIONS.find(({ matches }) => matches(issue.labels));

        grouped.get(section === otherSection && issue.fixedByKeyword ? bugSection : section).push(issue);
    }

    for (const [{ title }, entries] of grouped) {
        if (!entries.length) {
            continue;
        }

        lines.push('', '### ' + title, '');

        for (const issue of entries) {
            const label = '#' + issue.number + (issue.title ? ' ' + markdownText(issue.title) : '');

            lines.push('- [' + label + '](' + repoUrl + '/issues/' + issue.number + ')');
        }
    }

    return lines;
}

function buildCandidateNotes({ repository, plan, sourceSha, previousCommit, releaseCommit, diff, migrationGuide, versionOnly }) {
    const repoUrl = 'https://github.com/' + repository;
    const prLink = '[#' + plan.number + '](' + repoUrl + '/pull/' + plan.number + ')';
    const sourceLink = '[' + sourceSha.slice(0, 12) + '](' + repoUrl + '/commit/' + sourceSha + ')';
    const lines = ['This is a release candidate, not a stable release.', '', '**Source:** Pull request ' + prLink + ' · Commit ' + sourceLink];

    if (plan.previous) {
        const comparison = repoUrl + '/compare/' + previousCommit + '..' + releaseCommit;

        lines.push(
            '',
            '## New since ' + plan.previous.tag,
            '',
            ...(versionOnly ? ['No library source changes. Only the release version was updated in the package manifest and lockfile.'] : changeSummary(diff)),
            '',
            '[Full comparison: ' + plan.previous.tag + ' → ' + plan.tag + '](' + comparison + ')'
        );
    } else {
        const summary = pullRequestSummary(plan.body);

        lines.push('', '## Candidate highlights', '', '**' + markdownText(plan.title || 'Pull request ' + plan.number) + '**');

        if (plan.bump === 'breaking-change') {
            lines.push('', '**Breaking changes:** Review the migration details before upgrading.');
        }

        if (summary) {
            lines.push('', summary);
        } else {
            lines.push('', 'See ' + prLink + ' for the candidate scope.');
        }

        if (migrationGuide) {
            lines.push('', '[Migration guide for this candidate](' + repoUrl + '/blob/' + sourceSha + '/' + migrationGuide + ')');
        }
    }

    lines.push(...cumulativeIssueNotes(plan.issues, repoUrl));

    return lines.join('\n') + '\n';
}

function findMigrationGuide({ repository, branch, sourceSha, body }) {
    const blob = 'https://github.com/' + repository + '/blob/';
    const prefixes = [blob + branch + '/', blob + sourceSha + '/'];
    const links = body.replace(/<!--[\s\S]*?(?:-->|$)/g, '').matchAll(/\[([^\]\n]*\bmigration\b[^\]\n]*)\]\((https:\/\/[^\s)]+)\)/gi);

    for (const [, , url] of links) {
        const prefix = prefixes.find((value) => url.startsWith(value));
        const file = prefix && url.slice(prefix.length);

        if (file && /^(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.md$/i.test(file)) {
            return file;
        }
    }

    return null;
}

module.exports = { buildCandidateNotes, findMigrationGuide };
