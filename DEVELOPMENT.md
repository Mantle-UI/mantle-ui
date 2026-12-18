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
  Runs the packaging pipeline and leaves Rollup in watch mode.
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

Use the existing **Release** workflow on `main`. Leave `release_kind` on
`stable` for the regular stable release. For a release candidate:

1. The default candidate branch is `feature/v11-theming-recovery`. To authorize
   other branches, set `RELEASE_RC_SOURCE_BRANCHES` to their exact names
   separated by commas or newlines. The selected branch
   must contain the same `npm-publish.yml` workflow as `main`; bring that file
   over through the normal review process before picking the candidate SHA.
2. Select `rc`, enter the allowed candidate branch in `rc_source`, and leave
   `publish_rc` unchecked. Release finds the open PR for that exact branch
   and commit against `main`. Its labels and those of linked issues determine
   the bump from the latest reachable stable tag: `breaking-change` (major),
   `feature` (minor), or `bug` (patch). Preview shows the generated version,
   source, relevant PR and issues, and a confirmation code.
3. Run **Release** again with the confirmation code in `rc_source` and
   `publish_rc` checked. No version entry is needed. The code binds the
   publication to the previewed commit and version; changes require a new
   preview. An existing RC series for that PR keeps its target version and
   increments the RC number. The usual actor allowlist and protected
   `release` environment apply.
4. The action creates a detached version-only commit and an annotated tag
   without updating any branch. It publishes a GitHub prerelease without
   setting it as latest, then triggers **Publish to npm** to update `next`
   rather than `latest`.

If the source branch has moved, preview the new SHA before publishing.
Existing tags, GitHub releases, and npm versions are rejected. If GitHub
release creation fails after the tag was pushed, inspect the existing
tag rather than deleting or moving it. After success, check
`npm dist-tag ls @mantle-ui/react`. Preview users can install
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
