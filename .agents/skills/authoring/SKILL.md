---
name: authoring
description: Use before designing, changing, or reviewing Walletbeat, including data, docs, tests, and scripts. Also use for GitHub drafts and replies.
---

# Authoring

For a GitHub draft, even a reply with no code change, apply [agent attribution](../../../resources/docs/contribute/setup/setup.md#agent-attribution-on-github).

For each change, use [Walletbeat's authoring principles](../../../resources/docs/contribute/authoring/authoring.md) and the linked rules for the affected area.

1. Name the [consumer](../../../resources/docs/contribute/authoring/authoring.md#authoring-glossary), the behavior to change, and a case that must keep working. Trace both to the code or data that owns them.
2. Try composing existing primitives. Identify the missing behavior before adding an abstraction or dependency. For UI, exercise the native interaction before hydration.
3. Read the whole receiving diff against the intended base. For every file and hunk, including generated and untracked files, ask what fails if it is removed. Check for the same problem at other call sites. For shared files, compare the actual hunks and preserve independent edits. Verify both orders before claiming two changes can land independently.
4. Exercise the failure and the valid case on the final change. For [published guides](../../../resources/docs/contribute/setup/setup.md#documentation-pages), check the index, page, and rewritten links. Inspect captures at the affected viewport, state, and scroll position. Report what you could verify and any gaps.
