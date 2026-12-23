# Git: rebase, cherry-pick, conflicts

## 1. Concepts

### Rebase

Replays your commits on top of a new base.

```
before:  A ◀ B ◀ C ◀ M              (main)
              ╲
               D ◀ E                (feat)

after:   A ◀ B ◀ C ◀ M ◀ D' ◀ E'    D', E' = copies with new hashes
```

- A hash comes from content + parent. New parent → new hash, and so on for every later commit
- Old commits are not deleted right away. The reflog can find them
- **Golden rule:** only rewrite commits nobody else has

| Branch | What to do |
|---|---|
| Yours only (even if pushed, nobody pulled) | Rebase freely |
| Others pulled or built on it | Merge only |
| `main` | Never rebase |

### Rebase vs merge

| | Rebase | Merge |
|---|---|---|
| History | Straight line | Fork and join |
| Good | Easy to read, bisect and undo | Records what really happened |
| Cost | New hashes, conflicts can repeat per commit | Noisier graph |

Rebase **updates your branch**. A fast-forward merge or PR **gets it into main**.

### Interactive rebase

You edit the replay plan before Git runs it. **Oldest commit is on top** (reverse of `git log`).

| Word | Effect |
|---|---|
| `pick` | Keep as is |
| `reword` | Change the message only |
| `squash` | Fold into the line above, combine messages |
| `fixup` | Fold into the line above, discard this message |
| `drop` | Remove the commit and its change |
| move a line | Reorder commits |

```
pick  add search                 add search'   (one commit)
fixup wip              ───▶
fixup fix
```

### Cherry-pick

Copies one chosen commit onto the branch you're on. **Backport** = doing this onto a release branch.

```
main:  A ◀ B ◀ C ◀ X'        X' = copy, new hash
feat:      B ◀ X ◀ Y         X = fix, Y = unfinished work
```

Better than copy-paste: it handles many files, merges instead of overwriting, keeps the author, and `-x` records the source.

### Conflicts

A conflict is **two intentions on the same lines**. The result must keep both.

```
teammate:  rename totalRevenue → revenue
you:       count paid orders only
right:     revenue + paid-only logic
wrong:     totalRevenue + paid-only logic    (rename silently undone)
```

## 2. Commands

### Rebase

| Command | What it does |
|---|---|
| `git rebase main` | Replay current branch onto main |
| `git rebase -i main` | Same, editing the plan first |
| `git rebase -i HEAD~3` | Edit the last 3 commits |
| `git rebase -i --onto <new> <old>` | Replay commits after `<old>` onto `<new>` |
| `git rebase --continue` | Carry on after fixing a stop |
| `git rebase --abort` | Cancel, branch back as it was |
| `git commit --amend` | Change the last commit |
| `git config core.editor "code --wait"` | Use VS Code for the plan (this repo) |

#### `git rebase origin/main` is shorthand

```
git rebase --onto <where> <from> <to>
```

| Part | Meaning |
|---|---|
| `<where>` | New base to put the commits on |
| `<from>` | Commits **after** this are taken (itself excluded) |
| `<to>` | Branch to move, up to its tip |

On `feat/x`, these do the same:

```
git rebase origin/main
git rebase --onto origin/main origin/main feat/x
```

So `<where>` and `<from>` are both `origin/main`, and `<to>` is the current branch.

### Cherry-pick

| Command | What it does |
|---|---|
| `git cherry-pick <hash>` | Copy one commit here |
| `git cherry-pick -x <hash>` | Copy and note the source in the message |
| `git cherry-pick A B C` | Copy several, in order |
| `git cherry-pick --continue` | Finish after fixing a conflict |
| `git cherry-pick --abort` | Cancel |

### Investigate and verify

| Command | What it does |
|---|---|
| `git log --oneline -5 main -- <file>` | Recent changes to a file (their intent) |
| `git show <hash>` | Exactly what a commit changed |
| `git show <ref>:<path>` | A file as it was at that commit |
| `git log A..B` | Commits in B that are not in A |
| `git log --grep="text"` | Search commit messages |
| `git log -S text` | Commits that added or removed the text |
| `git status --short` | What is staged |
| `git diff --staged` | What the next commit will contain |
| `git grep -n <name>` | Every use of a name |
| `git ls-files <path>` | Prints the path only if tracked |
| `git rev-parse HEAD^@` | All parents. One hash = not a merge commit |
| `git show -s --format=%B HEAD` | Full commit message |
| `git reflog` | Where HEAD has been |

### Branch and remote

| Command | What it does |
|---|---|
| `git switch -c <name> <hash>` | New branch at any commit |
| `git reset --hard <hash>` ⚠️ | Move current branch there, wiping uncommitted tracked changes |
| `git fetch` | Updates `origin/main`, **not** local `main` |
| `git pull --ff-only` | Update the current branch without a merge commit |
| `git merge --ff-only feat/x` | Merge only if fast-forward is possible |

## 3. Safe ways

### Land a branch

```
fetch → rebase origin/main → CHECK → fetch → nothing missing? → merge --ff-only → push
```

1. `git fetch`
2. `git switch feat/x`
3. `git rebase origin/main`
4. Run all checks (below)
5. `git fetch` again
6. `git log --oneline feat/x..origin/main` must print nothing
7. `git switch main`
8. `git merge --ff-only feat/x`
9. `git push`

If local `main` is ahead of an unpushed `origin/main`, rebase onto local `main` instead.

### Check BEFORE merge ⚠️

| Check | Catches |
|---|---|
| `npx tsc --noEmit` | Type errors, only in files it includes (here `src/`) |
| Run the check script | Wrong behaviour, broken callers outside `src/` |
| `git grep -n <old name>` | Calls to renamed functions |
| `git ls-files <debug file>` | Debug code about to ship |
| Marker search (below) | Leftover `<<<<<<<` |
| `git diff <teammate tip> HEAD -- <files>` | Teammate's work you removed (read `-` lines) |

```
Get-ChildItem src -Recurse -Filter *.ts | Select-String '<<<<<<<|>>>>>>>'
```

After the merge, `git diff main HEAD` is empty and proves nothing.

### Resolve a conflict

1. Read their intent: `git log -- <file>`, `git show <hash>`
2. Read your commit: `git show <your hash>`
3. Edit so **both** intents survive
4. `git add <file>`
5. `git status --short` and `git diff --staged`
6. `--continue`

- `M` = staged change. No staged change means your commit will come out empty and vanish

### Stopped mid-rebase

| Situation | Do |
|---|---|
| Conflict | fix → `add` → `--continue` |
| Commit applied cleanly but needs a fix | fix → `add` → `git commit --amend` → `--continue` |
| Want out | `git rebase --abort` |

### Recover a lost branch tip

```
git reflog -60                        # line "moving from main to feat/x" before the rebase
git log --oneline <base>..<old tip>   # confirm
git switch -c rescue <old tip>
```

### Renaming something on main

Allowed. Change the name and every caller in **one commit** and tell the team. For public code, keep the old name for a while.

## 4. Pitfalls

| Pitfall | Safe way |
|---|---|
| "One person on a branch → rebase" | Ask: **does anyone else have these commits?** |
| Keeping one side of a conflict | Keep both intents |
| "`tsc` passed, so it's fine" | Also run the check script |
| "No conflict, so it's fine" | `git grep -n <old name>` |
| Checking after merge and deleting | Check first. This is your most repeated miss |
| Plan left all `pick` | Nothing gets cleaned. `--onto` only moves the base |
| `fixup` in the wrong place | Move the line directly under its target |
| Reordering dependent commits | Run `tsc` after |
| Rewording after merge | Clean the branch before merging |
| Picking the commit that first added a function | Search what the fix **adds** (`-S toFixed`), then `git show` |
| `add/add` conflict on cherry-pick | Probably the wrong commit: `--abort` and re-check |
| Picking then later merging the same branch | The change may show twice in history |
| Force-pushing after a rejected push | `fetch` → `rebase` → push |
| Pushing a rebased solo branch | `--force-with-lease` (Stage 4) |
| `--ff-only` fails | Rebase again. Don't fall back to plain `merge` |
| `HEAD^` used to prove one parent | Use `HEAD^@` |
| `main..feat/x` after deleting the branch | Use `<hash>..HEAD` |
| `--noEmit` or `cherry-pick` typos | Copy the command only, not the words around it |

## 5. Cold checklist (no resources)

⭐ = open gap, retest

### Able to do

- [ ] Rebase onto a moved main and fast-forward merge
- [ ] Prove the old commits still exist (`log <old tip>`, reflog) ⭐
- [ ] In one `rebase -i`: fixup, reorder, drop, reword ⭐
- [ ] Check a file's content at a commit
- [ ] Cherry-pick with `-x` to main and to a release branch
- [ ] Abort a wrong pick and find the right commit with `-S` ⭐
- [ ] Abort a rebase and a cherry-pick
- [ ] At every conflict, run `diff --staged` ⭐
- [ ] Recover an old tip and rebuild with `--onto`
- [ ] Run all checks **before** merge ⭐
- [ ] Land with `fetch` and `--ff-only`
- [ ] Prefix and exact function name on every commit ⭐
- [ ] Handle "not fully merged" without just merging ⭐
- [ ] Ignore every secret-file variant ⭐

### Able to explain

- [ ] Why do hashes change on rebase? Why does the old commit still exist?
- [ ] What does each of rebase and merge cost?
- [ ] When must you never rebase?
- [ ] What does each plan word do? Why does order matter?
- [ ] Why does cherry-pick make a new hash? ⭐
- [ ] Why cherry-pick over copy-paste?
- [ ] What must a conflict resolution keep?
- [ ] Why can `tsc` pass while the code is wrong?
- [ ] What does `--onto` do, and not do?
- [ ] What does `git fetch` change?
- [ ] `--ff-only` or a push fails. What do you do?
- [ ] `merge --quit` vs `--abort`? ⭐

## 6. 60-second revision

```
update:  rebase main          (copies, new hashes)
land:    merge --ff-only      (after checks)
one fix: cherry-pick -x
```

- Never rewrite commits others have. Never rebase `main`
- Plan: oldest on top. `fixup` / `squash` join the line **above**
- Conflict: read history → keep both → `add` → `diff --staged` → `--continue`
- Clean rebase can still break: `grep` old names
- Before merge: `tsc` + script + `grep` + `ls-files` + diff
- `fetch` moves `origin/main` only
- `A..B` = in B, not in A
- Lost tip: `reflog`
- Never force-push to fix a rejection