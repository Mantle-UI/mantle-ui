#!/usr/bin/env bash
set -euo pipefail

fail() {
  printf '::error::%s\n' "$1" >&2
  exit 1
}

mode="${1:-}"
[[ "$mode" == preview || "$mode" == publish ]] || fail 'Invalid release candidate action.'
[[ "${GITHUB_REPOSITORY:-}" == Mantle-UI/mantle-ui && "${GITHUB_REF:-}" == refs/heads/main ]] ||
  fail 'Run Release from the official repository main branch.'

actor_allowlist="$(printf '%s' "${ALLOWED_RELEASE_ACTORS:-}" | tr ',;' '\n' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sed '/^$/d')"
[[ -n "${ACTOR:-}" && -n "$actor_allowlist" ]] && grep -Fxq -- "$ACTOR" <<< "$actor_allowlist" ||
  fail 'The actor is not in RELEASE_ALLOWED_ACTORS.'

version_pattern='^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)-rc\.(0|[1-9][0-9]*)$'
requested_version="${RC_VERSION:-}"
tag="v${requested_version#v}"
requested_source="${RC_SOURCE:-}"
[[ ${#tag} -le 100 && "$tag" =~ $version_pattern ]] || fail 'Expected an RC version like 11.0.0-rc.1.'
[[ -n "$requested_source" ]] || fail 'Specify an approved candidate branch or its full commit SHA.'
[[ "$mode" != publish || "${CONFIRM_RC:-}" == true ]] || fail 'RC publication was not confirmed.'

branch_allowlist="$(printf '%s' "${ALLOWED_RC_SOURCE_BRANCHES:-feature/v11-theming-recovery}" |
  tr ',;' '\n' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sed '/^$/d')"
allowed_refs=()
while IFS= read -r allowed_branch; do
  [[ -n "$allowed_branch" && "$allowed_branch" != main && "$allowed_branch" != refs/* ]] ||
    fail 'Configure RELEASE_RC_SOURCE_BRANCHES with approved short branch names other than main.'
  allowed_ref="refs/heads/$allowed_branch"
  git check-ref-format "$allowed_ref" >/dev/null || fail 'Invalid branch in RELEASE_RC_SOURCE_BRANCHES.'
  allowed_refs+=("$allowed_ref")
done <<< "$branch_allowlist"

source_sha=
source_ref=
if [[ "$requested_source" =~ ^[0-9a-f]{40}$ ]]; then
  source_sha="$requested_source"
  remote_tips="$(git ls-remote --exit-code --refs origin "${allowed_refs[@]}")" ||
    fail 'Cannot resolve the approved candidate branches.'
  while IFS=$'\t' read -r tip ref; do
    if [[ "$tip" == "$source_sha" ]] && printf '%s\n' "${allowed_refs[@]}" | grep -Fxq -- "$ref"; then
      source_ref="$ref"
      break
    fi
  done <<< "$remote_tips"
  [[ -n "$source_ref" ]] || fail 'The SHA is not the current tip of an approved candidate branch.'
else
  [[ "${CONFIRM_RC:-}" != true ]] || fail 'Confirm publication with the exact commit SHA from a preview.'
  source_ref="refs/heads/$requested_source"
  printf '%s\n' "${allowed_refs[@]}" | grep -Fxq -- "$source_ref" ||
    fail 'The branch is not in RELEASE_RC_SOURCE_BRANCHES.'
  remote_tip="$(git ls-remote --exit-code --refs origin "$source_ref")" ||
    fail 'Cannot resolve the approved candidate branch.'
  IFS=$'\t' read -r source_sha resolved_ref <<< "$remote_tip"
  [[ "$source_sha" =~ ^[0-9a-f]{40}$ && "$source_ref" == "$resolved_ref" ]] ||
    fail 'Unexpected remote branch response.'
fi
source_branch="${source_ref#refs/heads/}"
version="${tag#v}"
tag_ref="refs/tags/$tag"
workflow=.github/workflows/npm-publish.yml
control_sha="$(git rev-parse HEAD)"

check_source_tip() {
  local remote_tip
  remote_tip="$(git ls-remote --exit-code --refs origin "$source_ref")" ||
    fail 'Cannot resolve the remote candidate branch.'
  [[ "$remote_tip" == "$source_sha"$'\t'"$source_ref" ]] ||
    fail 'The candidate SHA is not the current tip of the approved branch.'
}

check_unpublished() {
  local status=0 release_exists npm_status
  git ls-remote --exit-code --refs origin "$tag_ref" >/dev/null || status=$?
  case "$status" in
    0) fail 'This Git tag already exists; it will not be moved or reused.' ;;
    2) ;;
    *) fail 'Could not verify whether the Git tag exists.' ;;
  esac

  release_exists="$(gh api --paginate --slurp "repos/$GITHUB_REPOSITORY/releases?per_page=100" |
    RC_CHECK_TAG="$tag" node -e '
      const pages = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
      if (!Array.isArray(pages) || !pages.every(Array.isArray)) process.exit(1);
      console.log(pages.flat().some(release => release.tag_name === process.env.RC_CHECK_TAG));
    ')" || fail 'Could not check for existing GitHub releases.'
  [[ "$release_exists" == false ]] || fail 'A GitHub release already uses this tag.'

  npm_status="$(curl --silent --show-error --max-time 30 --output /dev/null --write-out '%{http_code}' \
    "https://registry.npmjs.org/@mantle-ui%2Freact/$version")" ||
    fail 'Could not check the npm registry.'
  case "$npm_status" in
    404) ;;
    200) fail 'This npm version is already published.' ;;
    *) fail 'Unexpected npm registry response; refusing to publish.' ;;
  esac
}

check_source_tip
git fetch --no-tags --depth=1 origin "$source_ref"
[[ "$(git rev-parse 'FETCH_HEAD^{commit}')" == "$source_sha" ]] ||
  fail 'The candidate branch changed while it was fetched.'
git cat-file -e "$control_sha:$workflow" &&
  git diff --quiet "$control_sha" "$source_sha" -- "$workflow" ||
  fail 'The candidate must carry the same npm publishing workflow as main.'

for file in package.json package-lock.json; do
  [[ "$(git ls-tree --format='%(objectmode)' "$source_sha" -- "$file")" == 100644 ]] ||
    fail 'The candidate must contain regular package.json and package-lock.json files.'
done

check_unpublished

prepared="$(mktemp -d "${RUNNER_TEMP:?RUNNER_TEMP is required}/mantle-rc-XXXXXXXX")"
for file in package.json package-lock.json; do
  git show "$source_sha:$file" > "$prepared/$file.original"
  cp "$prepared/$file.original" "$prepared/$file"
done

(
  cd "$prepared"
  npm version "$version" --no-git-tag-version --ignore-scripts --workspaces=false --offline
  EXPECTED_VERSION="$version" node <<'NODE'
  const assert = require('node:assert/strict');
  const fs = require('node:fs');
  const version = process.env.EXPECTED_VERSION;
  const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
  const manifest = read('package.json.original');
  const lock = read('package-lock.json.original');
  assert.equal(manifest.name, '@mantle-ui/react');
  assert.equal(lock.name, manifest.name);
  assert.equal(lock.version, manifest.version);
  assert.equal(lock.packages[''].version, manifest.version);
  manifest.version = version;
  lock.version = version;
  lock.packages[''].version = version;
  assert.deepEqual(read('package.json'), manifest);
  assert.deepEqual(read('package-lock.json'), lock);
NODE
)

if [[ "$mode" == preview ]]; then
  printf 'Preview: %s from %s at %s. Only package.json and package-lock.json would change. No tag or release created.\n' \
    "$tag" "$source_branch" "$source_sha"
  exit 0
fi

app_slug="${RELEASE_APP_SLUG:-}"
[[ "$app_slug" =~ ^[a-zA-Z0-9-]+$ ]] || fail 'The GitHub App identity is missing.'
bot="$app_slug[bot]"
bot_id="$(gh api "/users/$bot" --jq .id)"
[[ "$bot_id" =~ ^[0-9]+$ ]] || fail 'Cannot resolve the GitHub App identity.'

candidate="$prepared/candidate"
git worktree add --detach "$candidate" "$source_sha"
cp "$prepared/package.json" "$prepared/package-lock.json" "$candidate/"
git -C "$candidate" diff --check
[[ "$(git -C "$candidate" diff --name-only)" == $'package-lock.json\npackage.json' ]] ||
  fail 'Only the manifest and lockfile version may change.'
git -C "$candidate" -c core.hooksPath=/dev/null -c commit.gpgsign=false \
  -c "user.name=$bot" -c "user.email=$bot_id+$bot@users.noreply.github.com" \
  commit -m "chore(release): $tag" --only -- package.json package-lock.json
[[ "$(git -C "$candidate" rev-parse HEAD^)" == "$source_sha" ]] || fail 'Unexpected release commit parent.'
git -C "$candidate" -c core.hooksPath=/dev/null -c tag.gpgsign=false \
  -c "user.name=$bot" -c "user.email=$bot_id+$bot@users.noreply.github.com" tag -a "$tag" -m "$tag"

check_source_tip
check_unpublished
git -C "$candidate" -c core.hooksPath=/dev/null -c credential.helper= \
  -c "credential.helper=!gh auth git-credential" push origin "$tag_ref:$tag_ref"
gh release create "$tag" --repo "$GITHUB_REPOSITORY" --verify-tag --prerelease --latest=false \
  --title "$tag" --notes "Release candidate based on commit $source_sha."
