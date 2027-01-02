---
name: wallet-update
description: Use to research or update feature data for an existing Walletbeat wallet. Use wallet-create for an unlisted wallet.
argument-hint: '[wallet-name]'
---

# Update wallet data

Identify the wallet from `$ARGUMENTS` or the request. Find its entry in [the registry](../../../data/wallets.ts) and open its data file. Ask about ambiguous names, variants, or fields. For an unlisted wallet, use [wallet-create](../wallet-create/SKILL.md).

Follow the [contributor file steps](../../../resources/docs/contribute/wallet-data/wallet-data.md#contributor-file) before editing feature data. Keep the work within the requested fields, including corrections to known values.

## Research each field

1. Explain what the field measures. Check its type and testing notes in the [feature reference](../../../resources/docs/features/features.md). Show the contributor the corresponding value in [the software wallet example](../../../data/software-wallets/completed.tmpl.ts) when applicable.
2. Explain how to test the wallet or inspect its code. Check the actual variant and source with the contributor. Never infer a value from another wallet or its rating.
3. Help the contributor record the verified value with a reference. Follow the [encoding rules](../../../resources/docs/contribute/wallet-data/wallet-data.md#how-data-fields-are-encoded). Keep unknown values explicit. If the evidence for a correction is inconclusive, report the gap instead of overwriting the existing value.
4. Check which attributes consume the changed feature and verify their evaluations.

### Comments guidance

Data comments rarely help readers because they never appear on the site. Put evidence in `ref`, and use `overrides.attributes.*` for explanations that belong with a rating. Avoid restating either in a comment.

Use a [durable comment](../../../resources/docs/contribute/authoring/authoring.md#comments-tests-and-verification) only when a future contributor needs a non-obvious retest procedure, a condition that warrants retesting, or a nuance the schema cannot express. Link an issue for a known schema gap.

### Evidence and types

Use the [wallet data examples](../../../resources/docs/contribute/wallet-data/wallet-data.md#what-counts-as-a-source) for evidence, pinned code links, and screenshots. Use a real source for `MustRef` fields such as audit reports. Check the [variant and nullable feature rules](../../rules/50-wallet-schema.mdc#wallet-features) before interpreting a partial result.

## Verify the update

Follow [verification and signing](../../../resources/docs/contribute/setup/setup.md#verify-and-sign-changes). Review the affected variants with the contributor and report what is still unknown.
