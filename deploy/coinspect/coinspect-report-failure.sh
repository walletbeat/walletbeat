#!/bin/bash

# Maintain the single tracking issue for a Coinspect import that needs a human.
# A failed check run replaces the issue body. A run that passes the checks
# closes the issue.

set -euo pipefail
set +x

for var in GH_TOKEN COINSPECT_RESULT RUN_URL; do
	if [[ -z "${!var:-}" ]]; then
		echo "Missing $var" >&2
		exit 1
	fi
done

LABEL='coinspect-import'
TITLE='Coinspect import needs attention'
CHECK_TAIL_LINES=80

# Safe to re-run. Do not pass --force: that would reset a color or description
# set on the label after it was created.
gh label create "$LABEL" \
	--color 'B60205' \
	--description 'Automated Coinspect import is blocked' \
	2>/dev/null || true

existing="$(gh issue list --label "$LABEL" --state open --json number --jq '.[0].number // empty')"
upstream_commit="$(grep -oE '[0-9a-f]{40}' data/coinspect/upstream-commit.ts | head -n 1 || true)"

if [[ "$COINSPECT_RESULT" == 'clear' ]]; then
	if [[ -n "$existing" ]]; then
		gh issue comment "$existing" \
			--body "Checks passed for upstream commit \`${upstream_commit}\`. A refresh pull request was opened. Closing."
		gh issue close "$existing"
		echo "Closed issue #${existing}." >&2
	else
		echo 'Checks passed; no open import issue.' >&2
	fi
	exit 0
fi

body_file="$(mktemp)"
trap 'rm -f "$body_file"' EXIT

if [[ "$COINSPECT_RESULT" == 'workflow' ]]; then
	{
		echo "The Coinspect refresh workflow failed outside the repository checks (upstream commit \`$upstream_commit\`). See the run log."
		echo
		echo "Run: $RUN_URL"
	} >"$body_file"
elif [[ "$COINSPECT_RESULT" != 'checks' ]]; then
	echo "Unknown COINSPECT_RESULT: $COINSPECT_RESULT" >&2
	exit 1
else
	if [[ -z "${COINSPECT_CHECK_OUTPUT:-}" ]] || [[ ! -f "$COINSPECT_CHECK_OUTPUT" ]]; then
		echo 'Missing COINSPECT_CHECK_OUTPUT' >&2
		exit 1
	fi
	detail="$(tail -n "$CHECK_TAIL_LINES" "$COINSPECT_CHECK_OUTPUT")"
	{
		echo "The Coinspect refresh to upstream commit \`$upstream_commit\` failed the repository checks, so no pull request was opened."
		echo
		echo 'A failing `tests/coinspect-integrity.test.ts` usually means a check, report or wallet was added, removed or re-versioned. Add or update the row in `src/schema/coinspect-checks.ts`, run `pnpm coinspect:generate`, and wire or override the wallet data that the test names.'
		echo
		echo "Run: $RUN_URL"
		echo
		echo '<details><summary>Check output (tail)</summary>'
		echo
		echo '```'
		echo "$detail"
		echo '```'
		echo
		echo '</details>'
	} >"$body_file"
fi

if [[ -n "$existing" ]]; then
	gh issue edit "$existing" --body-file "$body_file"
	echo "Updated issue #${existing}." >&2
else
	gh issue create --title "$TITLE" --label "$LABEL" --body-file "$body_file"
fi
