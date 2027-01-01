#!/usr/bin/env bash
set -euo pipefail

hold() {
  echo "Production unchanged. $1"
  # A release run should be retried if the registry has not caught up yet.
  if [[ "${GITHUB_EVENT_NAME:-}" == release ]]; then exit 1; fi
  exit 0
}

version=$(node -p "require('./packages/react/package.json').version")
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && "$version" != 0.0.0 ]] ||
  hold "Waiting for a stable version."
node scripts/set-version.ts --check "$version"

tag="refs/tags/v$version"
git rev-parse --verify --quiet "$tag^{commit}" >/dev/null ||
  hold "Waiting for v$version to be tagged."
git merge-base --is-ancestor "$tag" HEAD ||
  hold "The release tag is outside this commit's history."

# Also catch icon changes merged before the version bump.
git diff --quiet "$tag" HEAD -- icons packages scripts/generate.ts scripts/lib scripts/targets \
  ':(exclude)packages/*/README.md' ':(exclude)packages/*/test/**' ||
  hold "The library differs from v$version."

for framework in react vue; do
  package="@azlan-icons/$framework"
  for delay in 0 5 10 20 30; do
    sleep "$delay"
    latest=$(npm view "$package@latest" version --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=10000 || true)
    if [[ "$latest" == "$version" ]]; then break; fi
  done
  [[ "$latest" == "$version" ]] || hold "$package@latest is not v$version on npm."
done

echo "Both packages are available at v$version."
echo "ready=true" >> "${GITHUB_OUTPUT:?}"
