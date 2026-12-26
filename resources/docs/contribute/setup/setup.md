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

Before you can contribute wallet data to Walletbeat, you need to make a copy of the site and its data, run it on your computer, make changes, and be able to submit them for review. This involves knowing how to use a terminal, set up Git, clone the repository, set up a TypeScript development environment, and make PRs on GitHub. If you are not familiar with these concepts, read this section; otherwise skip ahead. All the guides below **assume you are already familiar with this**.

### Get started

Install [Node.js 26 LTS](https://nodejs.org/en/download) (26.15.1 or later) before installing dependencies.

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

3. Browse the site at `http://localhost:4321/`.

### Verify and sign changes

Run `pnpm fix` to apply formatting and refresh generated files, then run `pnpm check:quick` before each commit. Run `pnpm check:all` when the change is ready. It must pass before completing the task or opening a PR. Verify the exact commits you submit: checks that pass on one revision do not carry to another. If you amend, rebase, or otherwise rewrite a commit after verifying it, run the checks again before submission. Investigate failures and resolve them before submission. Some checks refresh tracked outputs such as the image cache. Inspect and include related generated changes.

Use `.cspell.json` for valid spelling exceptions. For changes to grammar rules in `tests/utils/grammar.ts`, fix affected site content in the same change. Install tools such as Inkscape when required by the checks for your change.

CI requires every commit to be signed. Set `commit.gpgsign` to `true` and configure a valid SSH or GPG key before your first commit, since signing a commit afterward rewrites it. [Configure commit signing](https://docs.github.com/en/authentication/managing-commit-signature-verification/telling-git-about-your-signing-key).

### Agent attribution on GitHub

End each agent-written issue, pull request description, review, comment, or reply with a blank line and a sign-off. Italicize everything after the emoji, including the handle. The minimum is `– 🤖 _an agent on behalf of @[username]_`. Replace `[username]` with the GitHub handle of the contributor the agent represents. This sign-off is for GitHub prose, not commit messages or text written only by a human.

Further disclosure is optional, at the level the contributor is comfortable with: name the model — `– 🤖 _[model] on behalf of @[username]_` — and optionally add `via` plus the agent application — `– 🤖 _[model] via [agent application] on behalf of @[username]_`, for example `– 🤖 _GPT-6 Astra via Codex Desktop on behalf of @[username]_`. Name the application specifically enough to identify the runtime that produced the text — `Codex Desktop`, `Codex in T3 Code`, `Pi in T3 Code`, and `Cursor CLI in T3 Code` are different applications. `T3 Code` alone does not identify a runtime, because every T3 thread runs on a specific one. A utility like `gh` that only posted the text does not count. Publish the model’s catalog name without its reasoning level, keeping variant names such as `Sol` or `Astra`. When several agents contributed to the text or the change it describes, list them in contribution order separated by `, `, each model next to the runtime that ran it: `– 🤖 _GPT-6 Astra via Codex Desktop, SWE-2 via Devin CLI in T3 Code on behalf of @[username]_`. Adjacent pairs that share one host group in braces with the host written once: `– 🤖 _{GPT-6 Astra via Pi, SWE-2 via Devin CLI} in T3 Code on behalf of @[username]_`. Adjacent models that share one runtime group the same way: `– 🤖 _{GPT-6 Astra, GPT-6 Sol} via Codex Desktop on behalf of @[username]_`. Braces are the only grouping mechanism and never reorder the chain; write out anything they do not cover. The same model acting through two runtimes appears once for each, unless one accounts for nearly all of its contribution. Honor a contributor's stated preference, a sign-off they approved in the same context, or their explicit waiver for that revision; a waiver does not carry to later text. If their preference is unclear, show the most detailed sign-off you can verify and ask: “May I use this sign-off, or would you prefer less detail? You can name just the model, or use the minimum.” Wait for their choice before posting.

When asking, also explain that keeping the sign-off after a human edit makes the original contribution visible without opening the history. If the contributor later edits the posted text themselves, they may remove it; the original sign-off is normally still visible in GitHub’s [edit history](https://docs.github.com/en/communities/moderating-comments-and-conversations/tracking-changes-in-a-comment). An agent must not remove the sign-off on the contributor’s behalf or automatically restore one after a trivial human edit. Do not guess from the account name or disclose details they have not chosen to share. Include the sign-off in the draft they review; attribution does not grant permission to publish it.

### Contribution workflow

At a high-level, any type of contribution to Walletbeat goes like this:

- Clone the repository locally and install dependencies (see above).
- Make your desired changes; use `pnpm dev` to preview, `pnpm check:quick` to run tests.
- Follow the [authoring principles](../authoring/authoring.md) and [verification steps](#verify-and-sign-changes).
- Create a fork of the Walletbeat repository under your own GitHub account. You can do this by pressing the "Fork" button on the [Walletbeat GitHub repository page](https://github.com/walletbeat/walletbeat)
- Create a new branch in your local clone of the repository. For example: `git checkout -b my-cool-pr`
- Commit your changes to the branch. For example: `git add -p` (to review your changes), then `git commit -m 'Make cool changes to Walletbeat.'`
- Push your branch to your fork: `git push --set-upstream git@github.com:MyGitHubUsername/walletbeat my-cool-pr`
- Open a Walletbeat PR using the link that the `git push` command has given you.

_Need more help?_: For more help on creating PRs, check out [GitHub's own guide](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request). For help on using `git` in general, ask your favorite large language model to assist.

After sending a PR, a Walletbeat contributor should soon review your changes. If there are problems (test failures, invalid data, etc.), your PR may need further work. You can update your PR by pushing additional changes to the same branch. Follow this workflow:

- Make the requested changes in your editor.
- Repeat [verification](#verify-and-sign-changes).
- Commit your changes: `git add -p` then `git commit -m 'Some more fixes'`
- Upload your changes to GitHub: `git push`
- Write a comment on the PR to explain your fixes and to notify your reviewer that they need to take another look at your PR.

Once the PR is merged, you are done!

🫡 **Thank you for contributing to Walletbeat and making the wallet ecosystem stronger!** 🫡

## Choose your adventure

### I want to add or update wallet data to the site

Please read [`/resources/docs/contribute/wallet-data/wallet-data.md`](/resources/docs/contribute/wallet-data/wallet-data.md).

### I want to make UI/UX changes

Please read [`/resources/docs/contribute/ui/ui.md`](/resources/docs/contribute/ui/ui.md).

### I want to learn more about Walletbeat

Please read the [About page](/src/content/about/mission/mission.md).

### I am a coding agent and I am looking for documentation on the codebase's structure

Please read all the guides in `/resources/docs/contribute`, as well as the files in the repository's [`.agents`](/.agents) top-level directory.
