# MD Review

[Open the app](https://ho-ben.github.io/mdreview/). In Android Chrome choose Add to Home screen → Install. Open a Markdown checklist from Files. Wait for the first online load before working offline.

A and R toggle decisions. Use left and right arrows to navigate, C to comment, Escape to leave the editor, / to find an edit, and Ctrl or Command + S to download. Filter by decision or comments. The menu includes document notes, saved checklists and a shareable template.

## Markdown format

Use a unique ID, space, middle dot and space before each item title. Follow the heading with optional context, one three-column table with one data row, and optional notes. Escape literal pipes with a backslash.

```md
# Review
## Introduction
### 01a · Opening

| Current wording | Proposed wording | Your response |
| --- | --- | --- |
| We studied this. | We studied **reading**. |  |
```

The response cell stores Accepted, Rejected or Pending with an optional comment following a spaced HTML line break. Exported files can be opened again. Text formatting is supported. HTTP and HTTPS links open separately. Local references display as text and images are omitted.

## Storage

No backend. Imports create independent copies in this browser's local storage, shared by sites on the same origin. Use one tab at a time. Download backups before switching devices or clearing browser data. No file is uploaded by this app.

Serve the folder on localhost or HTTPS. Bump the service worker cache version after changing assets. Bundled libraries are Marked and DOMPurify, with licenses in vendor.

## Multiple checklists and backups

Choose **••• → Saved checklists & backups** to switch files, see progress or open another Markdown file. Each import is independent, even when filenames match.

**Back up all** downloads one unencrypted JSON file containing all checklist text, decisions, comments, positions and the active checklist. Store it privately. To transfer reviews, choose **Restore backup** on the destination device, select the JSON file and confirm. Exact matches are reused. Different versions are added as separate copies. This is a manual snapshot. Download a fresh copy after further edits. The main download button still exports just the current review as Markdown.

## Scientific reviews

Describe the source section, subsection and line above the comparison. These are searchable. After the comparison leave a blank line and add Markdown evidence tables, notes, or a fourth-level heading. Wide equations and tables scroll independently. Use superscript and subscript tags or TeX math such as `$x_i$`, `$$\\Delta=2$$`, `\\(x\\)` and `\\[x\\]`. KaTeX and its fonts are bundled for offline viewing. Unsupported expressions fall back to the original text. Full LaTeX document compilation and bibliography resolution are outside this viewer.

When reopening an updated file with the same document title, go to **Saved checklists & backups → Copy earlier responses**. This option appears when a saved review has answers that can fill untouched items with identical IDs, titles, labels and comparison text. Notes and source locations can differ. Review the new context before keeping a previous decision.

## Other comments

End each checklist with the optional **Other comments** item shown in the downloadable template. Keep the ID `NOTES` and second column label `Comment only`. The app saves and exports this entry without a vote and excludes it from progress totals.

```md
## General feedback

### NOTES · Other comments

Leave any remaining questions, concerns or suggestions here. This item is optional.

| Scope | Comment only | Your response |
| --- | --- | --- |
| Whole checklist | No decision needed. |  |
```
