# Git: GitHub team flow

## 1. Concepts

### Pull request (PR)

A **GitHub** review layer on a branch, not a Git feature.

```
local feat/x ──push──▶ origin/feat/x ──open PR──▶ review ──approve──▶ merge ──▶ main
                             ▲                      │
                             └──── push fixes ◀─────┘   same PR updates itself
```

- **Head** = branch with the changes. **Base** = where they land
- The reviewer sees `git diff main...feat/x` (changes since the fork point)

### Merge buttons

| Button | Lands on main | `git branch -d` afterwards |
|---|---|---|
| Merge commit | Your commits + a merge commit | Works |
| Squash and merge | **One** new commit | Refuses |
| Rebase and merge | Copies with new hashes | Refuses |

`-d` refuses because your commits aren't reachable from main, only copies are.

### Reviews

| | Single comment | Start a review |
|---|---|---|
| Others see it | At once | When submitted |
| Notifications | One each | One |
| Verdict | None | Comment / Approve / Request changes |

- You can't approve your own PR
- Line comments make a thread you can resolve. Conversation-tab comments can't be resolved

### Branch protection

Turns "we agreed" into "GitHub refuses". Local Git can't see the rules.

| Rule | Stops |
|---|---|
| Require a pull request | Direct pushes to main |
| Block force pushes | Rewriting main |
| Restrict deletions | Deleting main |
| Require linear history | Merge commits |
| Require up to date | Merging a PR that is behind (needs status checks) |
| Require approvals | Merging without a reviewer (use 0 on a solo repo) |

- Refusal shows `GH006` (classic) or `GH013` (rulesets). Read the `remote:` line
- Admins can bypass unless bypassing is disallowed
- Protection stops mistakes, not bad code

### Forks

```
UPSTREAM (original, read only)
   │ fork        ▲ PR (head = your branch, base = upstream)
   ▼             │
MY FORK = origin
   │ clone       ▲ push
   ▼             │
MY LAPTOP    origin = fork, upstream = original
```

A fork doesn't update itself.

### Email and secrets

- `user.email` is written into every commit and is public on a public repo
- The **noreply** address (`<id>+<username>@users.noreply.github.com`) is safe to share. It only affects **new** commits
- **Rotate** = revoke the old secret at the provider and issue a new one

## 2. Commands

### PR and cleanup

| Command | What it does |
|---|---|
| `git push -u origin feat/x` | Publish a branch |
| `git push --force-with-lease` | Update your PR branch after a rebase |
| `git push origin --delete <branch>` | Delete the remote branch |
| `git fetch --prune` | Drop bookmarks of deleted remote branches |
| `git branch -r` | List remote-tracking branches |
| `git diff main <branch>` | Empty = the content is in main |

### Fork

| Command | What it does |
|---|---|
| `git remote add upstream <url>` | Add the original repo |
| `git remote set-url --push upstream no_push` | Block accidental pushes |
| `git fetch upstream` | Fetch (remote name, **not** `upstream/main`) |
| `git log main..upstream/main` | What the project changed |
| `git merge --ff-only upstream/main` | Sync your local main |
| `git pull --ff-only upstream main` | Fetch and sync in one step |

### Email and secret checks

| Command | What it does |
|---|---|
| `git config --global user.email "<noreply>"` | Set your commit email |
| `git log -1 --format="%an <%ae>"` | Check the author |
| `git check-ignore -v --no-index <paths>` | Which rule matches. A rule starting with `!` means **allowed** |
| `git log -S"secret" origin/<branch>` | Must print nothing after cleanup |
| `git ls-tree -r --name-only origin/<branch>` | Files in the pushed branch |
| `git grep -n <text> origin/<branch>` | Search the pushed branch |

## 3. Safe ways

### PR flow

```
branch → tsc + script → push → PR → review → push fixes → squash merge → cleanup
```

If main moved: `git fetch` → `git rebase origin/main` → check → `git push --force-with-lease`.

### Cleanup after merge

1. Delete the remote branch
2. `git fetch --prune`
3. `git switch main` → `git pull --ff-only`
4. Delete the local branch

If `-d` refuses: `git diff main <branch>` should be empty. If main has moved on, compare the files the branch changed. Then `-D`.

### Push to protected main refused

```
reset --mixed HEAD~1 → switch -c fix/x → check → commit → push → PR
```

After the squash merge, `pull --ff-only` on main works because local main is clean.

### Sync a fork

```
fetch upstream → switch main → merge --ff-only upstream/main → push origin main
```

### Open source habits

Read CONTRIBUTING.md, keep PRs small, match the style, don't rewrite after review starts, and **check the base repository** before creating a PR (GitHub defaults to the original).

### Leaked secret ⚠️ (order matters)

| Step | Action |
|---|---|
| 1 | **Rotate at the provider** first |
| 2 | Confirm the old key is revoked |
| 3 | Take the secret out of code, use an env var |
| 4 | Add the `.gitignore` rule |
| 5 | Clean history if needed |
| 6 | Put the **new** key in the untracked local file and confirm it works |

**History cleanup:** for a branch nobody pulled, `reset --mixed` to before the bad commit → re-commit files by name → `push --force-with-lease`. For wider cases use `git filter-repo` or BFG (hashes change, teammates re-clone).

**Ignore rule:**

```
*.env
*.env.*
!*.example
```

## 4. Pitfalls

| Pitfall | Why / safe way |
|---|---|
| Rebasing locally only | The PR doesn't change until you push |
| Opening a second PR for fixes | Push to the same branch |
| Looking for a way around `GH006` | Go through a PR |
| `-D` without proof | Diff first |
| `fetch --prune` keeps `origin/<branch>` | It still exists on GitHub. Delete it there |
| Editing your `.env` = "rotation" | The key works until the **provider** revokes it |
| Rotating but not installing the new key | The app still uses the revoked one |
| Deleting the file, `revert`, or deleting the branch | The secret stays in old commits |
| Force push or making the repo private | Clones, forks and caches may still have it |
| `.gitignore` for a tracked file | It affects untracked files only |
| Guessing a cause ("file is read-only") | Test it with a command |
| Wrong folder: `not a git repository` | Check the prompt path, `cd` into the repo |
| Changing the plan quietly | Tell the reviewer first |
| Rewriting a branch a teammate is on | Tell them first |

## 5. Cold checklist (no resources)

⭐ = open gap, retest

### Able to do

- [ ] Open a PR, push a fix, rebase, `--force-with-lease`, squash, clean up
- [ ] Use the exact PR title given ⭐
- [ ] Prove a squashed branch is in main, then `-D`
- [ ] Recover from `GH006` without bypass
- [ ] Fork, add `upstream`, block its push URL, sync with `--ff-only`
- [ ] Set and check the noreply email
- [ ] Handle a leaked secret in the right order
- [ ] Prove the secret is gone from the pushed branch
- [ ] Write the env ignore rule and verify it

### Able to explain

- [ ] What does a PR add that Git doesn't?
- [ ] Why does `-d` refuse after squash or rebase merge?
- [ ] After rebasing a PR branch, what must you do?
- [ ] Single comment vs review?
- [ ] Name 4 protection rules and what each stops
- [ ] What does linear history remove?
- [ ] Head vs base? What is the default base on a fork PR?
- [ ] `origin` vs `upstream`?
- [ ] Does the noreply email change old commits?
- [ ] Leaked key: what first, what second, what never fixes it?
- [ ] Can someone who cloned before cleanup read the key?

## 6. 60-second revision

```
push → PR → review → squash → cleanup
leak → rotate → verify → clean → ignore → new key
```

- Push more commits = PR updates. After rebase, `--force-with-lease`
- Squash/rebase merge → `-d` refuses → diff proof → `-D`
- `GH006` = protected: branch + PR
- Fork: `origin` = yours, `upstream` = original
- Noreply email covers new commits only
- Ignore: `*.env`, `*.env.*`, `!*.example`