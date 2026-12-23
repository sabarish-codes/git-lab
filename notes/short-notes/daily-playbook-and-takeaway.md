# Git Playbook: Daily Commands + Key Takeaways

**Default way:** `fetch` → `pull --ff-only` → branch → **rebase** → **PR** → squash merge

## Key takeaways

1. **Look before you move:** `status`, `diff`, `log`
2. **One change per commit**, with a message that names it
3. **Fetch first**, then `pull --ff-only`
4. **Rebase** your own branch, **PR** into main
5. **Shared history:** add with `revert`, don't rewrite
6. **Conflicts:** keep both people's intent
7. **No conflict doesn't mean correct:** run checks
8. **Check before** push, merge or delete
9. **Committed work is usually recoverable** (`reflog`), uncommitted often isn't
10. **Leaked secret:** rotate first

## 1. Start work

```
git switch main
git fetch
git log --oneline main..origin/main   # what is coming in
git pull --ff-only
git switch -c feat/x
```

## 2. Commit

```
git status --short
git diff
git add <file>
git diff --staged
git commit -m "type: summary"
```

## 3. Update and raise PR

```
git fetch
git --no-pager log --oneline --graph --all -10   # where is everything?
git rebase origin/main
npx tsc --noEmit                 # + tests / check script
git push -u origin feat/x        # first push
git push --force-with-lease      # pushed before, then rebased (own branch only)
```

Open PR → review fixes are just commit + `git push` → **Squash and merge**

## 4. After merge

```
git switch main
git fetch --prune
git pull --ff-only
git push origin --delete feat/x  # if GitHub didn't delete it
git diff main feat/x             # empty = safe
git branch -D feat/x             # -d refuses after squash
```

If the diff isn't empty, check that it's only newer work on main.

## 5. Conflicts (keep both sides)

```
git log --oneline -5 origin/main -- <file>   # why did they change it?
# edit file, remove markers
git add <file>
git diff --staged
git rebase --continue            # or: git rebase --abort
git grep -n <oldName>            # renamed things still called?
```

## 6. Undo

| Situation | Command |
|---|---|
| Discard an edit (no recovery) | `git restore <file>` |
| Unstage | `git restore --staged <file>` |
| Fix last commit (not pushed) | `git commit --amend` |
| Redo last commit (not pushed) | `git reset --mixed HEAD~1` |
| Bad commit already on main | `git revert -e <hash>` on a branch → PR |
| Lost commit or branch | `git reflog` → `git branch rescue/x <hash>` |
| Park unfinished work | `git stash push -m "name"` → `git stash pop` |

## 7. Debugging

**Find what and who**

```
git log --oneline -- <file>
git diff branch1 branch2         # how do two branches differ?
git log -S"text"                 # when was it added/removed?
git show <hash>
git blame -w -L '/text/,+1' -- <file>
```

**Find when it broke**

```
git bisect start <bad> <good>
git bisect good | bad | skip     # skip = won't run
git bisect reset
```

## 8. Hotfix to a release branch

```
git fetch
git switch release/x
git pull --ff-only
git cherry-pick -x <hash>
# run checks
git push                         # if protected: branch + PR
```

## 9. Secrets

- Ignore first: `.env`, `.env.*`, `!.env.example` (check: `git check-ignore -v <path>`)
- Leaked: **rotate at the provider first**, then clean Git, then add the new key locally

## 10. Never

- Rebase or force-push `main`, or commits others are using
- `reset --hard` or `branch -D` without checking what you lose
- Push or merge before checks pass