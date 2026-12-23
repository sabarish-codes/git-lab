# Git: remotes

## 1. Concepts

A **remote** is a copy of the repo on a server. History lives in **three** places:

```
 GITHUB (origin)               MY MACHINE
 ┌─────────────┐               ┌──────────────────────────────┐
 │ main        │ ── fetch ───▶ │ origin/main   bookmark       │
 │ (shared     │               │                              │
 │  truth)     │ ◀── push ──── │ main          my own branch  │
 └─────────────┘               └──────────────────────────────┘
```

| Term | Meaning |
|---|---|
| **origin** | Nickname for the GitHub URL |
| **origin/main** | GitHub's main at your **last contact**. Not live, can't commit to it |
| **Upstream** | Link from a local branch to `origin/<branch>`, set by `push -u` |
| **Ahead N** | N commits you have that GitHub doesn't |
| **Behind N** | N commits GitHub has that you haven't integrated |
| **Diverged** | Ahead and behind at once |
| **Forced update** | The remote branch was rewritten |
| **Lease** | Push only if GitHub is where your bookmark says |
| **Rescue branch** | A branch that only keeps commits alive |
| **Unreachable commit** | Nothing points at it. Only the reflog remembers it, for a while |

- A teammate doesn't know you rewrote a branch until they `fetch`
- Unreachable commits can expire from the reflog after about 30 days

## 2. Commands

### Sync

| Command | What it does | Changes |
|---|---|---|
| `git fetch` | Downloads new commits | Bookmarks only, always safe |
| `git pull` | Fetch + integrate | Your branch and files |
| `git pull --ff-only` | Updates only if fast-forward | Your branch, safely |
| `git push` | Uploads commits (fast-forward only) | GitHub |
| `git push -u origin main` | Push and set upstream | GitHub + tracking link |
| `git push --force-with-lease` | Push a rewritten branch | GitHub |

### Look

| Command | Answers |
|---|---|
| `git remote -v` | What is origin? |
| `git branch -vv` | What tracks what, ahead/behind |
| `git status -sb` | Short status (can be stale) |
| `git ls-remote origin <branch>` | GitHub's **real** tip, no fetch needed |
| `git log main..origin/main` | What does GitHub have that I don't? |
| `git log origin/main..main` | What do I have that GitHub doesn't? |
| `git diff <a> <b>` | Do the final files differ? |
| `git range-diff <base> <mine> <theirs>` | Pairs up matching commits |

| `range-diff` mark | Meaning | Do |
|---|---|---|
| `=` | Same change and message (hash may differ) | Nothing |
| `!` | Paired, but the change or message **differs** | Read the difference |
| `<` | Only in mine | Real work, or dropped on purpose? |
| `>` | Only in theirs | They have something you don't |

### Move and rewrite

| Command | What it does |
|---|---|
| `git reset --hard origin/<branch>` ⚠️ | Makes the current branch, staging and files match GitHub's |
| `git branch rescue/x <tip>` | Gives commits a name so they survive |
| `git cherry-pick <hash>` | Brings one commit back |
| `git rebase -i <hash>` | Edits the commits after `<hash>` |
| `git branch -D <name>` ⚠️ | Deletes a branch even if unmerged |

### `rebase --onto`

```
git rebase --onto <where to put> <skip up to here> <last to copy>
                                  (excluded)        (included)

A ◀ B ◀ C ◀ D ◀ E    feat
--onto main C feat  → copies D, E
--onto main B feat  → copies C, D, E
```

- Preview first: `git log --oneline <from>..<till>`
- Name the **parent** of the first commit you want
- `git rebase main` = `git rebase --onto main main <current branch>`
- Use it when the two differ, e.g. move only your stats commits after the commits under them were squashed into main

With commits c1..c5:

| Command | Result |
|---|---|
| `git rebase -i c2` | Edit c3, c4, c5 |
| `git rebase --onto c2 c4 feat` | Drop c3 and c4, keep c5 |

## 3. Safe ways

### Land on a moved main

```
fetch → rebase → resolve (keep both) → tsc + script → push
```

A rejected or stale state is fixed by fetching and rebasing, not by forcing.

### Push a cleaned-up branch

1. Tell the teammate first
2. `git fetch`
3. Run `tsc` + check script
4. `git push --force-with-lease`

The lease proves you've seen GitHub's latest. It does **not** mean your teammate agrees.

### Fix a clone after a rewrite

```
(forced update) → note old tip → status clean → git diff → anything real?
                                                   ├─ no  → reset --hard origin/<branch>
                                                   └─ yes → rescue first
```

**If there is real work:**

1. `git branch rescue/x <tip>`
2. `git reset --hard origin/<branch>`
3. One commit: `git cherry-pick <hash>`. Several: `git rebase --onto origin/<branch> <last copied commit> rescue/x`
4. Check, then push
5. Delete the rescue branch only after confirming

After step 3 with `rebase --onto`, you are on `rescue/x`. Move your branch to it with `git switch <branch>` then `git merge --ff-only rescue/x`.

## 4. Pitfalls

| Pitfall | Safe way |
|---|---|
| Trusting "behind 0" or `status -sb` | `fetch` or `ls-remote` first |
| Plain `pull` on a rewritten branch | `fetch`, read, then decide |
| Rebasing after a rewrite | It can bring wip/debug commits back |
| Comparing hashes to prove work is safe | Compare **content** with `git diff` |
| `reset --hard` with uncommitted edits | They're gone for good. Commit or stash first |
| Saving work by adding it to `.gitignore` | Only affects untracked files. Use a rescue branch |
| Using the reflog as a backup plan | Name a branch before the risky move |
| Checking after push | `tsc` + script **before** every push |
| `git rebase -i --onto feat c2 feat` | Useless here. Use `git rebase -i c2` |
| `invalid upstream` | Typo in the revision, often a missing space |
| `-d` refuses to delete | Commits aren't merged. Check content before `-D` |

## 5. Cold checklist (no resources)

⭐ = open gap, retest

### Able to do

- [ ] Read ahead/behind in `status -sb` and `branch -vv`
- [ ] List what GitHub has that you don't, and the reverse
- [ ] Get GitHub's real tip
- [ ] Read a `(forced update)` fetch line
- [ ] Prove two branches have the same content
- [ ] Reset a clone to GitHub safely
- [ ] Build a rescue branch and cherry-pick back ⭐
- [ ] Write `rebase --onto` and preview with `git log A..B`
- [ ] Rewrite a branch with `rebase -i`
- [ ] Land on a moved main with a plain push
- [ ] Handle "not fully merged" without just merging ⭐
- [ ] Ignore every secret-file variant ⭐

### Able to explain

- [ ] What are the 3 places history lives?
- [ ] What is `origin/main`, and why isn't it live?
- [ ] What do fetch, pull and push each change?
- [ ] When does GitHub accept a push?
- [ ] What do ahead 3, behind 2 mean?
- [ ] When is `reset --hard` safe?
- [ ] What does `--force-with-lease` prove, and not prove?
- [ ] Which `--onto` argument is excluded?
- [ ] What does `git rebase main` expand to?
- [ ] Why not rely on the reflog?
- [ ] `merge --quit` vs `--abort`? ⭐

## 6. 60-second revision

```
GitHub main ──fetch──▶ origin/main ◀── bookmark, not live
     ▲──────push────── my main
```

- `fetch` = safe. `pull --ff-only` = safe update. `push` = fast-forward only
- Real tip: `git ls-remote origin <branch>`
- `A..B` = in B, not in A
- `(forced update)` = rewritten. Compare content
- Reset: note tip → clean status → diff → `reset --hard origin/<branch>`
- Real work at risk: rescue branch first
- `--onto <where> <after this> <till this>`
- Force only with lease, after telling the teammate
- `tsc` + script, **then** push