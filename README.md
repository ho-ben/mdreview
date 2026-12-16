# MD Review

[Open the app](https://ho-ben.github.io/mdreview/). In Android Chrome choose Add to Home screen → Install. Open a Markdown checklist from Files. Wait for the first online load before working offline.

A and R toggle decisions. Use left and right arrows to navigate, C to comment, Escape to leave the editor, / to find an edit, and Ctrl or Command + S to download. Filter by decision or comments. The menu includes document notes, saved checklists and a shareable template.

## Markdown format

Start with [template.md](template.md) and [FORMAT.md](FORMAT.md). Use one GFM task per review item with explicit wording, decision and comments fields. The app detects either task blocks or legacy response tables. Normal download keeps the original format. The format menu can also export a task list copy. The final NOTES item accepts general feedback without a vote.

## Storage

No backend. Imports create independent copies in this browser's local storage, shared by sites on the same origin. Use one tab at a time. Download backups before switching devices or clearing browser data. No file is uploaded by this app.

Serve the folder on localhost or HTTPS. Bump the service worker cache version after changing assets. Bundled libraries are Marked and DOMPurify, with licenses in vendor.

## Multiple checklists and backups

Choose **••• → Saved checklists & backups** to switch files, see progress or open another Markdown file. Each import is independent, even when filenames match.

**Back up all** downloads one unencrypted JSON file containing all checklist text, decisions, comments, positions and the active checklist. Store it privately. To transfer reviews, choose **Restore backup** on the destination device, select the JSON file and confirm. Exact matches are reused. Different versions are added as separate copies. This is a manual snapshot. Download a fresh copy after further edits. The main download button still exports just the current review as Markdown.

## Scientific reviews

Describe the source section, subsection and line above the comparison. These are searchable. After the comparison leave a blank line and add Markdown evidence tables, notes, or a fourth-level heading. Wide equations and tables scroll independently. Use superscript and subscript tags or TeX math such as `$x_i$`, `$$\Delta=2$$`, `\(x\)` and `\[x\]`. KaTeX and its fonts are bundled for offline viewing. Unsupported expressions fall back to the original text. Full LaTeX document compilation and bibliography resolution are outside this viewer.

When reopening an updated file with the same document title, go to **Saved checklists & backups → Copy earlier responses**. This option appears when a saved review has answers that can fill untouched items with identical IDs, titles, labels and comparison text. Notes and source locations can differ. Review the new context before keeping a previous decision.

## Reviewing on a phone or Fold

Tap a filename or use **••• → Overleaf project** once per checklist. Paste the editor address. After setup, tap the filename to open the project. Tap **Search for …** to copy just the phrase for Overleaf project search. This does not edit Overleaf or grant access. Project addresses are included in private JSON backups and excluded from Markdown exports.

Revisions show word changes automatically. Toggle Redlines for clean text. Equations and code are kept intact. Very long comparisons show the original passages without highlights. Use **Edit wording** (E) for a Markdown preview. Save with Ctrl/Command + Enter, then vote again. A saved edit replaces the proposal. Keep an earlier export for the original. A legacy response table becomes a task block when its wording is edited.

Tap Done (A) on tasks or a numbered option (1–9) on decisions. Tap again to clear. Narrow screens stack passages. At 600 CSS pixels and wider they sit alongside each other. The checklist stays open when folding or unfolding.
