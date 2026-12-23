# Git: undo and recovery

## 1. Concepts

Two questions pick the tool:

1. **Where** is the mistake?
2. **Does anyone else have it?** Mine only → rewrite. Shared → **add** to history.

```
working tree ─add─▶ staging ─commit─▶ local commit ─push─▶ GitHub
   (edits)         (draft)           (history)           (shared)
```

| Mistake is in | Undo with | Effect |
|---|---|---|
| Unstaged edit | `git restore <file>` | Edit thrown away, **no recovery** |
| Staged | `git restore --staged <file>` | Unstaged, edit kept |
| Last local commit | `git commit --amend` | Replaced by a new commit |
| Unpushed commits | `git reset` | Branch moves back |
| Pushed commits | `git revert <hash>` | New commit cancels the old one |
| "Lost" commit | `git reflog` | Find the hash, name it |
| Half-done work | `git stash` | Shelved for later |

### Three reset modes

| Mode | Branch | Staging | Files | Undone work is |
|---|---|---|---|---|
| `--soft` | moves | kept | kept | still staged |
| `--mixed` (default) | moves | reset | kept | unstaged |
| `--hard` ⚠️ | moves | reset | reset | uncommitted work **erased** |

### Reset vs revert

```
reset:   A ◀ B ◀ C ◀ D   →   A ◀ B                     (C, D leave the branch)
revert:  A ◀ B ◀ C ◀ D   →   A ◀ B ◀ C ◀ D ◀ D⁻¹       (D is cancelled)
```

### Recoverable or not

| Lost | Recoverable? |
|---|---|
| Committed work | Yes, through the reflog |
| Uncommitted edit erased by `reset --hard` or `restore` | **No** |

The reflog is local to this clone and expires (about 30 days for unreachable commits). It is a safety net, not a plan.

### Squash merge and stash

- **Squash merge:** branch work lands on main as one new commit, so `-d` says `not fully merged`
- **Stash:** a shelf for uncommitted edits

```
edits ─git stash─▶ shelf ─git stash pop─▶ edits back
```

## 2. Commands

### Look first

| Command | What it does |
|---|---|
| `git status` | State, often suggests the undo |
| `git diff` | What you could lose |
| `git reflog` | Where HEAD has been |
| `git log --oneline --all` | Commits on every branch |
| `git branch --no-merged origin/main` | Branches with unmerged commits |

### Undo and rescue

| Command | What it does |
|---|---|
| `git restore <file>` ⚠️ | Discard unstaged edit |
| `git restore --staged <file>` | Unstage |
| `git reset --soft/--mixed/--hard <target>` | Move the branch |
| `git revert <hash>` | Cancel a commit safely |
| `git revert -e <hash>` | Same, and write **why** |
| `git branch rescue/x <hash>` | Keep a commit alive |
| `git merge --ff-only <branch>` | Bring a commit back onto main |

### Stash

| Command | What it does |
|---|---|
| `git stash` | Shelve tracked changes |
| `git stash push -m "name"` | Shelve with a name |
| `git stash push -- <path>` | Shelve one path |
| `git stash -u` | Include untracked files |
| `git stash list` / `show -p` | See the shelf |
| `git stash pop` | Restore and remove |
| `git stash apply` | Restore and keep |
| `git stash drop` | Delete an entry |

## 3. Safe ways

### Bad commit already pushed

```
pull --ff-only → revert -e <hash> → tsc + script → push → tell the author
```

| | `git revert` | Hand-written fix |
|---|---|---|
| Use when | The whole commit is bad | It has good parts, or later work builds on it |
| Risk | Conflict with later changes | Fixing it wrong |

If uncommitted edits block the revert: `stash` → `revert` → `stash pop`.

### Split a messy commit (not pushed)

1. `git reset --mixed HEAD~1`
2. `git add <file>` by name
3. `git commit`, repeat per change
4. `git show --stat HEAD` to confirm the files

Junk files and secrets stay unstaged.

### Commit landed on main by mistake (not pushed)

1. `git reset --mixed <parent hash>`
2. `git switch -c feat/x`
3. `git add <file>` → `git commit`
4. `git push -u origin feat/x`

### Work vanished

```
git reflog → git branch rescue/x <hash> → THEN fix
```

If main is the commit's parent, `git merge --ff-only rescue/x` is enough.

### Delete a squash-merged branch

1. `git diff --stat main...feat/x` to list the files the branch changed
2. `git diff main feat/x -- <those files>` should be empty
3. If not empty, check that every difference is newer work on main
4. `git branch -D feat/x`, that branch only

### Before a `reset --hard` or `branch -D` snippet

```
git status --short
git log --oneline origin/main..HEAD
git branch --no-merged origin/main
```

## 4. Pitfalls

| Pitfall | Safe way |
|---|---|
| `--hard` to "start again" | Use `--mixed` |
| `restore` without looking | `git diff <file>` first |
| Amending after staging the wrong file | Stage only what the commit is for |
| Reset or force push on shared history | `revert` |
| Revert says `nothing added to commit` | You're behind: `pull --ff-only` |
| `reset` to the current hash does nothing | Give the parent you want |
| `-d` refuses after a squash merge | Prove by content, then `-D` once |
| `git diff A..B` read like `git log A..B` | For `diff` it equals `git diff A B` |
| `main...feat/x` to prove content | It compares from the fork point. Use `main feat/x` for proof |
| Cherry-pick where fast-forward fits | Check the commit's parent |
| Unnamed stash left overnight | `push -m`, pop the same day |
| Conflict on `stash pop` | The entry is kept, nothing is lost |
| Checks after push | `tsc` + script **before** push |

## 5. Cold checklist (no resources)

⭐ = open gap, retest

### Able to do

- [ ] Pick the undo tool from the two questions
- [ ] Revert a pushed commit and write why
- [ ] Recover a lost commit from the reflog
- [ ] Split one commit into two
- [ ] Keep a junk file out of GitHub
- [ ] Move a commit from main to its own branch
- [ ] Unstage with `restore --staged` ⭐
- [ ] Use `reset --soft` ⭐
- [ ] Stash one path, list, pop
- [ ] Resolve a conflict on `stash pop` ⭐
- [ ] Prove a squash-merged branch is on main, then delete
- [ ] Run checks before every push ⭐
- [ ] Ignore every secret-file variant ⭐

### Able to explain

- [ ] Which two questions pick the tool?
- [ ] Why not reset a pushed commit?
- [ ] `--soft` vs `--mixed` vs `--hard`?
- [ ] Why does revert work for shared history?
- [ ] What can the reflog never recover?
- [ ] Why does `-d` refuse after a squash merge?
- [ ] What does plain `stash` leave behind? What does `-u` change?
- [ ] Why can revert refuse to run?
- [ ] `merge --quit` vs `--abort`? ⭐

## 6. 60-second revision

```
mine only → rewrite          shared → add (revert)
```

- `reset`: soft = staged · mixed = unstaged · hard = erased
- Pushed bug: pull → revert `-e` → check → push
- Lost commit: `reflog` → `branch rescue/x`
- Split: `reset --mixed HEAD~1` → add by name
- `diff` before `restore`
- Stash: named, popped the same day
- Squash-merged: compare content, then `-D`
- Checks, **then** push