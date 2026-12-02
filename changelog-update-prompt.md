# How to update the changelog

Use this whenever new commits land on `main`. It takes about 5 minutes.

## 1. Collect the new history

From a copy of the repository:

```bash
git fetch origin
git log <last-reviewed-commit>..origin/main --reverse --date=short --format='%h|%ad|%an|%s'
git log <last-reviewed-commit>..origin/main --merges --date=short --format='%h %ad %s'
```

The last reviewed commit is listed at the top of `changelog.md` (currently `187852a`).

## 2. Paste this prompt into your AI assistant, with the output from step 1

> You are updating `changelog.md` for StageCall, a gig marketplace app for artists and venues.
> Below is the Git log since commit `<last-reviewed-commit>`. Draft new entries **only from this log**.
>
> Rules:
> 1. Group entries under the pull request that merged them, newest first, with the merge date.
> 2. Sort each entry into **Added**, **Improved**, **Fixed** or **Known issues**.
> 3. Every entry ends with its commit hash in backticks, e.g. (`5bec8d9`).
> 4. Write for artists and venue owners: say what changed for them, not which file changed.
> 5. Do not invent features. If a commit message is unclear, write the entry and add **[CHECK: …]** with your question; do not guess.
> 6. Do not repeat entries already in the changelog.
> 7. Do not remove items from Known issues; if a commit appears to fix one, add the fix under **Fixed** and mark the old item **[CHECK: fixed by `<hash>`?]**.
>
> Git log:
> ```
> <paste here>
> ```

## 3. Check the draft yourself (don't skip)

- [ ] For each entry, run `git show <hash> --stat` and confirm the change is real and described correctly.
- [ ] Resolve every **[CHECK]** tag: ask the teammate who wrote the commit, or open the app.
- [ ] For any **Fixed** item, open the live app and confirm the fix shows up there.
- [ ] Update "Last reviewed" and the latest commit at the top of `changelog.md`.
