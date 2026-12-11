#!/bin/bash

# If Coinspect data changed according to git, open a pull request for it
# against GIT_REMOTE_BASE_BRANCH. The pull request merges itself once checks
# pass, unless COINSPECT_VALUES_CHANGED is 'true': then a human must review it,
# because the refresh changes what Coinspect asserts about some wallet.

set -euo pipefail
set +x

for var in GIT_REMOTE_URL GIT_REMOTE_BASE_BRANCH GH_TOKEN COINSPECT_VALUES_CHANGED; do
	if [[ -z "${!var:-}" ]]; then
		echo "Missing $var" >&2
		exit 1
	fi
done

if ! git status --porcelain data/coinspect/ data/software-wallets/coinspect/ | grep -q .; then
	echo 'Coinspect data is unchanged.' >&2
	exit 0
fi

upstream_commit="$(grep -oE '[0-9a-f]{40}' data/coinspect/upstream-commit.ts | head -n 1)"
branch="coinspect/refresh-${upstream_commit:0:12}"

git checkout -b "$branch"
git add data/coinspect/ data/software-wallets/coinspect/
git commit -m "Automated Coinspect snapshot update to ${upstream_commit:0:12}."
git push --force "$GIT_REMOTE_URL" "$branch"

body_file="$(mktemp)"
trap 'rm -f "$body_file"' EXIT
{
	echo "Coinspect snapshot refresh to upstream commit \`$upstream_commit\`."
	echo
	if [[ "$COINSPECT_VALUES_CHANGED" == 'true' ]]; then
		echo 'This refresh changes what Coinspect asserts about some wallets, so it does not merge itself. Review the changes below.'
		echo
		echo '```diff'
		cat "${COINSPECT_FINDINGS_DIFF:-/dev/null}"
		echo '```'
	else
		echo 'No Coinspect-derived feature value changes. This pull request merges itself once checks pass.'
	fi
} >"$body_file"

if [[ -z "$(gh pr list --head "$branch" --state open --json number --jq '.[0].number // empty')" ]]; then
	gh pr create --base "$GIT_REMOTE_BASE_BRANCH" --head "$branch" \
		--title "Coinspect snapshot update to ${upstream_commit:0:12}" --body-file "$body_file"
fi

# Events caused by GITHUB_TOKEN, such as opening this pull request, do not
# start workflows, so start the required checks explicitly.
gh workflow run check.yaml --ref "$branch"

if [[ "$COINSPECT_VALUES_CHANGED" != 'true' ]]; then
	gh pr merge "$branch" --auto --squash
fi
