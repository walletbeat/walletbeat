---
title: Walletbeat authoring principles
description: Choose what to reuse, where a change belongs, and how to check it.
---

# Walletbeat authoring principles

Walletbeat turns evidence about wallets into ratings that people can inspect. A contributor should be able to trace a rating back to its sources, use the site before scripts load, and build it independently. Apply these principles from the first design decision through review, even when a reviewer comments on only one part of the change.

## Authoring glossary

- A **consumer** is a person or part of the system that relies on a behavior. Readers reach this guide from the [Contribute index](/resources/docs/contribute/). The guide and the index must both work.
- A **primitive** provides reusable behavior. An **override** changes one use of it. A link inherits its style from [the link primitive](/src/styles/css-attributes.css). A view can override its color locally.
- A **feature** records a fact about a wallet. An **attribute** evaluates feature data. Its **rating** tells the reader whether the wallet meets the criteria. Use the [wallet schema](/.agents/rules/50-wallet-schema.mdc) to decide where a fact or a judgment belongs.
- The **receiving diff** is the full change against the intended base. Inspect it for unrelated edits and missing requirements, even if the last commit looks right.

## Irreducibility and proximity

Start with the behavior each consumer needs. Give each independent fact one owner and derive the rest. For each addition, ask what would fail without it. A shorter diff that leaves two sources of truth costs more to maintain.

Look for existing helpers in tests and scripts as well as application code. For UI changes, check [native element defaults](/src/styles/global.css), [CSS attributes](/resources/docs/css-attribute-authoring.md), and [shared components](/src/components). For example, an `<a href="…">` already has link styling. Use `data-link="camouflaged"` for a link that should inherit its surrounding color until hover. Neither case needs a new component.

Keep one-off values and overrides at their use, such as in a view's local style block. Add a primitive only for reusable behavior that existing primitives cannot express. Name it for that behavior and put it at the closest common owner. Prefer declarative solutions. Minimize new identifiers, patterns, files, and generated artifacts. When replacing a mechanism, update its callers together and remove the old path. Avoid compatibility code for hypothetical consumers.

## Dependencies and progressive enhancement

Start with native HTML and CSS. For example, a disclosure built with `<details>` and `<summary>` can open from the keyboard before hydration. Keep content and controls usable when JavaScript is absent or delayed. When a capability needs code, detect support for that capability and isolate the enhancement so that its absence leaves the basic interaction intact.

Weigh all credible alternatives, including reuse and adding a dependency. Compare functionality, performance, resource use, and maintenance together. A smaller bundle cannot make up for a control that stops working. Check current [`MDN` documentation](https://developer.mozilla.org/) and [Chromium's Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance). For build and publishing changes, verify that others can still build, serve, and check the site if a maintainer or service disappears.

## Comments, tests, and verification

Explain a constraint that a future reader could miss. Leave change history to the commit or PR. Keep evidence for wallet data in the source reference. See [when a data comment helps](/.agents/skills/wallet-update/SKILL.md#comments-guidance).

Test the class of failures at the boundary where a consumer would notice. Check grammar across generated Markdown instead of asserting the last character of one output. Use types for structural guarantees. Remove diagnostic probes that add no coverage.

Choose evidence that could expose the failure. Open a menu at the width where it clips and check that every item is reachable. A picture of the closed menu cannot show whether an item is hidden. For performance, measure the interaction itself. Before changing a shared rule, check a case it should accept and one it should reject.

## Project rules

- [Naming](/.agents/rules/10-naming.mdc) and [TypeScript](/.agents/rules/20-typescript.mdc)
- [Explicit data encoding](/resources/docs/contribute/wallet-data/wallet-data.md#how-data-fields-are-encoded) and [nullable feature blobs](/.agents/rules/50-wallet-schema.mdc#nullable-feature-blobs-partial-research)
- [Verification and signing](/resources/docs/contribute/setup/setup.md#verify-and-sign-changes) and [agent attribution on GitHub](/resources/docs/contribute/setup/setup.md#agent-attribution-on-github)
