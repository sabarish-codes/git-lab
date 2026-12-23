# Git: branching and merging

➕ = added or clarified beyond the original notes

## 1. Concepts

- **Branch** = a movable pointer to a commit, used as a separate line of work
- It is light because Git creates only a pointer, not a copy of the code
- **Merge** = bring another branch's work into the current one

```
main:   A ◀── B ◀── C
                     ╲
feat:                 D ◀── E
```

### Two kinds of merge

```
1. Fast-forward (main did not move)

   before:  A ◀ B ◀ C(main) ◀ D ◀ E(feat)
   after:   A ◀ B ◀ C ◀ D ◀ E(main, feat)

2. Merge commit (main moved too)

   A ◀ B ◀ C ◀── G ◀──── M (main)
               ╲        ╱
                D ◀── E (feat)
```

| | Fast-forward | Merge commit |
|---|---|---|
| When | main has nothing that feat lacks | both have new commits |
| What happens | main's pointer moves forward | new commit with **2 parents** |
| Graph | straight line | fork and join |

### Other terms

| Term | Meaning |
|---|---|
| **Conflict** | Both sides changed the same lines, so Git can't choose |
| **Reflog** | Local log of where HEAD and branches pointed. Your undo safety net |

## 2. Commands

| Command | What it does |
|---|---|
| `git branch` | ➕ Lists local branches |
| `git branch <name>` | Creates a branch, stays where you are |
| `git switch <name>` | Switches branch |
| `git switch -c <name>` | Creates and switches |
| `git merge <name>` | Merges `<name>` **into the current branch** |
| `git merge --abort` | Cancels a merge during a conflict |
| `git branch -d <name>` | Deletes a merged branch |
| `git --no-pager log --oneline --graph --all` | Graph of all branches |
| `git rebase main` | ➕ Replays the current branch's commits on top of main |
| `git reflog -4` | Last 4 positions of HEAD |
| `git reset --hard <hash>` | Moves the current branch to `<hash>` ⚠️ |

## 3. Safe ways and pitfalls

### Safe merge flow

```
status clean → switch main → merge feat → tsc → branch -d feat
```

1. `git status` (must be clean)
2. `git switch main`
3. `git merge feat/x`
4. `npx tsc --noEmit`
5. `git branch -d feat/x`

### Conflict

```
conflict ──┬── resolve: edit file → git add → git commit
           └── give up: git merge --abort
```

- ➕ When resolving, remove the `<<<<<<<`, `=======`, `>>>>>>>` markers
- `--abort` returns main to its pre-merge state and leaves feat untouched. Start with a clean status so this is reliable
- Conflict even after rebasing? main has probably moved since. Abort → `git switch feat/x` → `git rebase main` → test → merge

### Merge finished, then `tsc` fails

**Not pushed:**

```
git status --short          # must be clean
git reflog -4               # find the line just BELOW "merge feat/x"
git reset --hard <that hash>
```

Then fix on `feat/x`, test and merge again.

**Already pushed:** don't reset, use `git revert`. ➕ For a merge commit that is `git revert -m 1 <merge-hash>`.

### Pitfalls

| Pitfall | Safe way |
|---|---|
| Merging while on the wrong branch | Switch to the target first |
| Merging untested code | Run `tsc` before and after |
| ⚠️ `reset --hard` wipes uncommitted changes to tracked files | Check status first, note the current hash |
| Resetting commits others already have | Use `git revert` |
| Rebasing because "it's only one branch" | Ask: **does anyone else have these commits?** If yes, don't rebase |
| Treating `-d` refusal as a bug | It protects unmerged work. Merge first |

## 4. Cold checklist (no resources)

### Able to do

- [ ] Create a branch, commit, merge as a fast-forward
- [ ] Move main, merge, get a merge commit
- [ ] Read `git log --oneline --graph --all`
- [ ] Cause a conflict and resolve it
- [ ] Abort a merge during a conflict
- [ ] Undo a finished merge using the reflog
- [ ] Delete a merged branch with `-d`

### Able to explain

- [ ] Why is Git branching light?
- [ ] When is a merge a fast-forward, and when a merge commit?
- [ ] How many parents does a merge commit have?
- [ ] What does `git merge --abort` restore?
- [ ] Merge done, tests fail, not pushed. What do you do?
- [ ] Why does `-d` sometimes refuse?
- [ ] Already pushed. Why not reset?
- [ ] When is rebase unsafe?

## 5. 60-second revision

```
fast-forward = pointer moves        merge commit = 2 parents
```

- Branch = pointer. `git switch -c <name>` creates and switches
- You merge **into** the branch you're on
- Flow: clean → switch → merge → `tsc` → delete
- Conflict: fix → `add` → `commit`, or `merge --abort`
- Undo, local only: `reflog` → `reset --hard <hash>`
- Pushed: `revert`, never reset
- Shared commits: don't rebase