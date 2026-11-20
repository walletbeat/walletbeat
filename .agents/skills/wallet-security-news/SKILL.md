---
name: wallet-security-news
description: Use to add a Wallet Security News entry about a hack, breach, vulnerability, or other incident, even if no tracked wallet is affected.
argument-hint: '[incident-url-or-description]'
---

# Add wallet security news

Use the incident URL or description in `$ARGUMENTS` or the request. Ask for the source if it is missing. Read the announcement or incident report and compare it with an existing [news entry](../../../data/news/2026-01-06-global-e-breach.ts). Keep edits within `data/news/` and necessary spelling exceptions in `.cspell.json`.

## What data to look for

From the source, extract as many of these as the article supports:

- **Date of the incident / disclosure** → `publishedAt`
- **Date of the last update** → `updatedAt`. Use a date supported by the source.
- **Affected wallet(s)** → `wallets`. Use `metadata.id` from each tracked entry in [the registry](../../../data/wallets.ts). If none are tracked, use `wallets: []`.
- **What happened** → `summary` (2–3 sentences, objective, and factual)
- **A short headline** → `title`

### Classifying the incident

Use the [news schema](../../../src/types/content/news.ts). Select `type` first. Apply the severity criteria for **that type** from `NewsType`. Use `impact.category` for the kind of harm and `impact.fundsImpacted` for whether funds were lost or at risk. Set `status` from the latest evidence.

Show the facts and proposed classification to the contributor and confirm them BEFORE creating the file. If a required fact is missing, ask for evidence. Never guess.

## References

`WalletSecurityNews` already includes `ref`. Cite the primary source.

- **Prefer the official announcement / incident report** from the wallet developer or the affected party (e.g. a `blog` post, a security advisory).
- The `ref.label` should be a human-readable description of the link (e.g. the article's title), and `ref.url` the direct URL.
- Add secondary refs (news coverage, affected-company advisories) only if they add meaningful detail.
- To cite **more than one** source, make `ref` an array of labeled ref objects (each with `label` + `url`). E.g. a blog post plus the vendor's announcement on X:

  ```ts
  ref: [
    { label: 'Trezor blog: Recent customer data exposed in shipping provider incident', url: 'https://trezor.io/blog/news/...' },
    { label: 'Trezor on X: Customer data exposure incident', url: 'https://x.com/Trezor/status/...' },
  ],
  ```

- `refTodo` / `refNotNecessary` are **not** appropriate here — the news entry should always cite the incident source.

## File structure

### 1. Create the news file

Create a single file in `data/news/`:

```
data/news/YYYY-MM-DD-<slug>.ts
```

- `YYYY-MM-DD` = the incident's `publishedAt` (when the incident occurred or was first disclosed).
- `<slug>` = a short, kebab-case slug of the incident, matching the entry's `slug` field.

Example: `data/news/2026-08-06-privy-metabase-security-incident.ts`

Export a single default object with `as const satisfies WalletSecurityNews`. Use `YYYY-MM-DD` strings for dates.

### 2. Register it in the index

Add a static default import to [the news index](../../../data/news/index.ts) and include that value once in `allWalletSecurityNews`. The index sorts by `publishedAt`.

### 3. Add spelling exceptions (only if needed)

Correct typos first. Add a missing proper noun to `.cspell.json` once with its official capitalization. Follow [the dictionary's sort order](../../../tests/cspell.test.ts). Harper reads the same list and handles possessive forms.

If a brand starts with a lowercase letter and Harper flags it, check `PROPER_NOUNS_LOWERCASE_FIRST` in [the grammar checks](../../../tests/utils/grammar.ts). Report a missing exception to the contributor. This task does not authorize editing the grammar checks.

## Testing and verification

Follow the [contributor verification steps](../../../resources/docs/contribute/setup/setup.md#verify-and-sign-changes). Check that the date and slug match the filename and that the entry appears once in the news list. The type checker cannot verify either condition.
