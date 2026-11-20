---
title: Contributor setup for Walletbeat
description: 'Guide on setting up a development environment for Walletbeat.'
shortTitle: 'Contributor setup'
icon: '🐙'
isVisibleInNavigation: true
---

# Contributing to Walletbeat

Thanks for your interest in contributing to Walletbeat!

## Development setup & workflow

Read the [authoring principles](../authoring/authoring.md) before choosing an approach. If you already have Walletbeat running, skip to [verification and signing](#verify-and-sign-changes).

### Get started

Install [Node.js 26 LTS](https://nodejs.org/en/download) (26.15.1 or later) and the [`pnpm`](https://pnpm.io/installation) version specified by `packageManager` in [package.json](/package.json).

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/walletbeat/walletbeat
   cd walletbeat
   pnpm install
   ```

2. Run the website locally:

   ```bash
   pnpm dev
   ```

3. Open the URL printed by the server, usually `http://localhost:4321/`.

### Verify and sign changes

[Configure Git to sign commits](https://docs.github.com/en/authentication/managing-commit-signature-verification/telling-git-about-your-signing-key) with an SSH or GPG key before your first commit. Set `commit.gpgsign` to `true`. Sign every commit, including fixes. [Add the signing key to GitHub](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits) so GitHub can verify the signature.

1. Before each commit, run `pnpm fix`, then `pnpm check:quick`. The first command formats files and regenerates outputs. The second checks lint, syntax, spelling, types, and project rules. Run this pair once when the change is ready to commit.
2. Inspect the diff, including generated files. Commit related changes together. Use a subject under 72 characters. If you need more detail, leave a blank line before the explanation.
3. Run `pnpm check:all` locally on the signed commit. It checks for a signature on the latest commit, runs the unit tests, and builds the site. Inspect changes it produces, including the image cache. If a tracked output belongs in the change, include it and repeat verification on the revised commit.

Resolve failures before you consider the work complete or open a PR. Investigate unrelated failures and report them or fix them separately. Repeat verification after amending or rebasing. CI also checks bundle size and build determinism.

SVG checks can require Inkscape. Reproducibility checks on Linux can require `bwrap`. Only add valid spelling exceptions to `.cspell.json`. Ask the contributor about unfamiliar jargon before adding it. If you change a grammar rule in `tests/utils/grammar.ts`, correct the affected content in the same change.

### Documentation pages

A nested Markdown page publishes at its containing directory. Give a new guide its own directory under `resources/docs/contribute/` so that [Contribute](/resources/docs/contribute/) keeps its index. For example, `authoring/authoring.md` adds a card and a separate page. A Markdown file at the root of [a collection](/src/constants/rendered-collections.ts) uses its filename instead.

Link to repository files and directories. In the built site, follow the card, the links to the page, and its links to sections. Check that sibling cards still work and that each section link reaches the intended heading.

### Agent attribution on GitHub

Include an agent sign-off by default on every GitHub issue, pull request description, review, comment, or reply that an agent writes for you. It belongs in the first draft, even when no code changes. Leave a blank line before it. Commit messages and text written entirely by a person are exempt.

Replace `@username` with the contributor's GitHub handle. Contributors can opt to identify the model and, optionally, the application that ran it.

- **Minimum** — `– 🤖 _an agent on behalf of @username_`
- **Name the model** — `– 🤖 _[model] on behalf of @username_`
- **Add the application** — `– 🤖 _[model] via [application] on behalf of @username_`

The application runs the model. For example, `Codex Desktop` and `Codex in T3 Code` identify different environments. `T3 Code` alone identifies only the host. A utility used only to post the message, such as `gh`, does not identify the application.

Follow the contributor's stated preference or a sign-off they approved in the same context. If you are unsure, put the minimum in the draft. Offer the most detailed version you can verify as an alternative and ask which level they prefer. Wait for their answer before posting. Permission to use a sign-off does not grant permission to publish.

When asking, mention that the contributor may remove the sign-off after editing the text themselves if the original remains in [GitHub's edit history](https://docs.github.com/en/communities/moderating-comments-and-conversations/tracking-changes-in-a-comment). Leave this choice to them. An agent must neither remove it for them nor automatically restore it after their edit.

#### Full disclosure for @darrylyeo

When writing for @darrylyeo, use the full disclosure. List each distinct `model via application` pair in order of first contribution. Keep model variants and omit reasoning levels. Use a comma and a space between pairs. Braces group only adjacent entries that share an application or host, as in `{{Model A, Model B} via Codex, Model C via Pi} in T3 Code`. Keep `on behalf of @darrylyeo` outside the group.

- **Pull request descriptions** end with a divider and one collapsed `<details>` block. Use `<summary>🤖 <em>[chain] on behalf of @darrylyeo</em></summary>`. Inside, list the same contributors in the same order and identify what each did, including work on the change, title, description, and media.
- **Other messages**, including comments and replies, end with `– 🤖 <em>[chain] on behalf of @darrylyeo</em>`. Credit only the agents that contributed to that message.

### Contribution workflow

1. Fork [Walletbeat](https://github.com/walletbeat/walletbeat) and create a branch in your clone. For example, run `git switch -c my-change`.
2. Make your changes, preview them with `pnpm dev`, and [verify and sign them](#verify-and-sign-changes).
3. Push the branch to your fork, for example with `git push --set-upstream git@github.com:USERNAME/walletbeat.git my-change`. [Open a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) from that branch.
4. Use plain, simple English for commits and PRs. Aim for the clarity of ASD-STE100. Summarize this PR's change in the title. In a stack, describe only the change above its base. Show site changes with screenshots or a video. Explain architecture or rating changes in prose or a Mermaid diagram.
5. After review, verify and sign any updates, push them to the same branch, and tell the reviewer what changed.

## Choose your adventure

### I want to add or update wallet data to the site

Please read [`/resources/docs/contribute/wallet-data/wallet-data.md`](/resources/docs/contribute/wallet-data/wallet-data.md).

### I want to make UI/UX changes

Please read [`/resources/docs/contribute/ui/ui.md`](/resources/docs/contribute/ui/ui.md).

### I want to learn more about Walletbeat

Please read the [About page](/src/content/about/mission/mission.md).

### I use a coding agent

Start with [Walletbeat's project instructions](/AGENTS.md). If your agent cannot discover repository skills, open the linked skill files directly.
