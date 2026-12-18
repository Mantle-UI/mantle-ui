## Local Development

This repository currently has two separate workflows:

- a legacy Next.js docs app used for the existing documentation site
- a Rollup + Gulp library packaging pipeline used to publish
  `@mantle-ui/react`

Mantle UI may move more of this workflow to Vite later, but for now the goal
is to keep the current package build working while making it easier to
understand.

## Prerequisites

- Node.js `>= 18`
- npm

Install dependencies from the repository root:

```shell
npm install --legacy-peer-deps
```

`--legacy-peer-deps` is currently required because the dependency metadata for
`jspdf` and `jspdf-autotable` does not satisfy npm's default peer resolution.

## Docs App Workflow

The docs app still uses Next.js.

Start the docs app in development mode:

```shell
npm run dev:docs
```

Build the docs app:

```shell
npm run build:docs
```

Run the built docs app:

```shell
npm run start:docs
```

The legacy aliases still exist:

- `npm run dev`
- `npm run build`
- `npm run start`

## Library Packaging Workflow

The publishable library artifacts are built into `dist/`.

### Cross-platform build

```shell
INPUT_DIR=components/lib/ OUTPUT_DIR=dist/ NODE_ENV=production npm run build:dist
```

### Windows build

```shell
npm run build:lib:windows
```

### Unix-like build

```shell
npm run build:lib
```

These scripts perform:

1. linting, formatting, and type checks
2. Rollup bundling
3. Gulp resource copying and CSS packaging
4. API docs and web types generation

## Build Script Reference

- `npm run build:bundle`
  Runs the Rollup library bundle only.
- `npm run build:assets`
  Runs the Gulp asset/resource packaging only.
- `npm run build:api`
  Generates API documentation and web types.
- `npm run build:dist`
  Runs the full library packaging pipeline.
- `npm run build:dist:watch`
  Runs the packaging pipeline and leaves Rollup in watch mode. The local
  package's selective static and runtime imports are ready after
  `Mantle package watch build is ready.` appears. Use this package watch
  workflow rather than raw Rollup watch when testing the selective imports.
  Static theme assets are generated at startup, not on subsequent Rollup
  rebuilds. After changing preset tokens, component appearance, or theme CSS,
  restart package watch or run a full package build before comparing static
  and runtime themes.
- `npm run build:verify`
  Runs the repository verification gate, including `security:check`.

## Recommended Usage

- `npm run build:lib:windows`
  Use this when you want to build the publishable Mantle UI package into
  `dist/` on Windows.
- `npm run build:lib`
  Use this when you want the same package build on Unix-like systems.
- `npm run build:verify`
  Use this when you want the extra verification gate before release work,
  especially the audit check.

## Release Workflow

Stable releases are created manually from GitHub Actions with the `Release` workflow on `main`.

The workflow does not publish to npm directly. It prepares the release and creates the GitHub Release, and `.github/workflows/npm-publish.yml` publishes to npm afterwards.

Before running, the workflow checks `github.actor` against the `RELEASE_ALLOWED_ACTORS` repository variable. Set that variable in repository settings as a comma-separated or newline-separated list of allowed GitHub usernames.
The release job targets the protected `release` environment, so required reviewers and other configured deployment protection rules apply to the workflow run.
The workflow authenticates as a dedicated GitHub App for checkout, pushes, tags, and release creation. Configure the repository before first use:

- create and install a GitHub App for the repository
- grant the app at least `Contents: Read & Write`, `Pull requests: Read`, and `Issues: Read`
- add the app to the `main` ruleset bypass list
- set repository variable `RELEASE_APP_CLIENT_ID`
- set repository secret `RELEASE_APP_PRIVATE_KEY`

Release bump detection is based on merged pull requests since the latest reachable stable tag. Prerelease tags are ignored:

- `breaking-change` label on the PR or any linked issue => major
- linked issue type `feature` => minor
- linked issue type `bug` => patch

Priority is `breaking-change > feature > bug`.

Linked issues are resolved from:

- PR body closing references such as `Fixes #123`
- GitHub-linked issue relationships on the pull request

`bug` and `feature` labels do not affect version bumps.

### Create a release candidate

Use **Actions → Release → Run workflow** on `main`.

- **Stable:** Leave **Publish a release candidate** unchecked and the RC PR
  field empty.
- **RC:** Add **Release Candidate** to an open same-repository PR targeting
  `main`. Draft PRs are eligible. The label is a marker, not a workflow trigger.
  Check **Publish a release candidate** and run the workflow. When exactly
  one open PR is marked, leave the RC PR field empty. If several are marked,
  enter the PR number you want. Without an explicit selection the run stops
  and lists the candidates, without publishing anything.

There is one reusable label for all candidates. Closed and merged PRs are
automatically excluded; no label is removed. The usual actor allowlist and
protected `release` environment still apply. The selected branch must carry
the same `npm-publish.yml` workflow as `main`.

The action derives the RC version from the PR, its linked issues and existing
tags. It rechecks the selected PR, its label, and the candidate commit before
pushing a tag. It tags a detached version-only commit without updating either
branch. GitHub marks it as a prerelease, never as latest. **Publish to npm**
puts it under `next` rather than `latest`.

If a run fails after the tag was pushed, verify the existing tag and recover
the failed stage rather than starting a new RC or moving the tag. After
success, check `npm dist-tag ls @mantle-ui/react`. Testers can install
`npm install @mantle-ui/react@next` or pin the exact RC version.

## Developing the Library Against Another App

If you want to test Mantle UI inside another project, build the library to
`dist/` first.

For now, local linking is not fully standardized in this document. If your
downstream app already uses Vite, the simplest approach is usually to consume
the built output from `dist/` or use your preferred local package linking
workflow.

If the team wants a standard local linking path later, document that
separately once the package build is stabilized.

## Known Build Notes

- The current docs app is still Next.js-based even if downstream consumers use
  Vite.
- The packaging flow still uses Rollup and Gulp.
- Some filenames and internal build details still reflect the inherited
  PrimeReact v10 structure and are being cleaned up incrementally.
