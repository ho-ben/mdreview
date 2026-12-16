# MD Review checklist format

This Markdown format uses GitHub Flavored Markdown task lists for progress. The comparison, decision and comment fields are MD Review conventions. The file remains readable in a text editor. [Open MD Review](https://ho-ben.github.io/mdreview/) or [get the full template](https://ho-ben.github.io/mdreview/template.md).

## Instructions to give a writer or AI assistant

Create a single UTF-8 Markdown file following the example below. Return the Markdown directly, without an enclosing code fence. Use a descriptive document title, sections in reading order and a unique stable ID for each decision. Keep one independently reviewable proposal per item. Quote the exact source wording and give the exact replacement. Specify the section, subsection, filename and line range where available. For an insertion, quote the anchor and state before or after. Explain significant tradeoffs briefly. Flag missing facts for confirmation. Never invent approvals, evidence or references. Default to Pending with an empty comment field. End with one optional Other comments item.

## Minimal example

```markdown
# Paper review

## Introduction

### 04a · Opening motivation

- [ ] Review proposed change

**Location:** Introduction, first paragraph, paper.tex lines 97–102

**Current wording**

Why did we conduct this study?

**Proposed wording**

What changes when readers compare two versions of the same text?

**Rationale**

Give the reader a concrete question.

**Decision:** Pending

**Comments:**

---

## General feedback

### NOTES · Other comments

Leave suggestions that apply to the whole document here.

**Comments:**

---
```

## Rules for round trips

- Use `#` for the title and `##` for sections. Use `### ID · Title` for review items, with a space on either side of the middle dot. IDs contain no spaces. Keep the title and IDs stable to copy matching responses between files.
- Use one task line per decision, normally `- [ ] Review proposed change`. Put location and context underneath. The location is optional. Put the two required bold wording labels on separate lines. Add optional custom labels with a spaced middle dot, for example `**Current wording** · Insert after this sentence`.
- Include both passages. Use “Delete without replacement.” for deletions. For an insertion at the beginning, identify the heading as the anchor. For a task without source prose, describe the present state and desired change.
- The optional `**Rationale**` field can contain paragraphs, lists, citations, Markdown tables, figures and equations. Use level-four headings inside a field. Keep the field labels in the order shown. Use fenced code for literal examples of headings and reserved fields.
- Put `**Decision:** Pending`, `**Decision:** Accepted` or `**Decision:** Rejected` on its own line. The checkbox tracks completion. Both Accepted and Rejected export as `[x]`. Pending exports as `[ ]`. If edited manually, the written decision wins. A checkbox alone cannot distinguish acceptance from rejection.
- Keep `**Comments:**` last. Leave it blank or put the comment underneath. The app writes a Markdown blockquote, prefixing each line with `> ` so literal headings, pipes, horizontal rules and multiple paragraphs survive. When editing manually use the same convention, including a quoted blank line between paragraphs. End each item with a blank line and `---`.
- Reserve `### NOTES · Other comments` for the final optional field. Omit the checkbox, comparison and decision for this item. It does not count toward completion.
- Use `$x_i$` or `$$\Delta=2$$` for math, ordinary Markdown links for citations, and standard Markdown table alignment. For a self-contained figure use `![Caption](data:image/png;base64,...)` with actual PNG, JPEG, GIF or WebP data. Web images appear as links to protect privacy. Relative files need to travel with the Markdown and are not read automatically. Large embedded files consume browser storage.
- Older three-column checklists with a final **Your response** column are still supported. Open either format directly. Download preserves the input format. To convert an older review with its decisions and comments, choose **••• → Format & share template → Export current review as task list**. This downloads a new copy. Preserve the original as a backup.

## Three card types

The wording rules above apply to **Revision** cards. You can omit the type for revisions. To make a **Task** or **Decision**, put the type directly below the checkbox and omit both wording fields. See [template.md](template.md) for a complete checklist including the final Other comments card.

```markdown
### T01 · Verify sample size

- [ ] Check Table 1 against the abstract.

**Type:** Task

**Location:** Results › Table 1

**Search:** Participant characteristics

**Decision:** Pending

**Comments:**

---

### D01 · Choose the table location

- [ ] Select one location

**Type:** Decision

**Options**

- Main text
- Appendix

**Decision:** Pending

**Comments:**

---
```

Tasks record Done or Pending. Decisions record the exact selected bullet text or Pending. Give at least two different plain text options. Use Pending only for unanswered decisions. Put optional context above Options. Each selection checks the box. Select again to clear.

For Overleaf, put a short literal phrase from your source on one line after **Search:**. The app also recognizes the older “Search for **phrase**” convention. Without a search field, revisions use the opening words of the current passage. Link the project in the app. The project address stays out of Markdown.

Saving edited wording clears the previous vote for another review. Editing a legacy table proposal converts that individual item to a task block on export so multiline Markdown remains intact.
