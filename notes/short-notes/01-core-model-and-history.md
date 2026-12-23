# Git: core model + reading history

➕ = added or clarified beyond the original notes

## 1. Concepts

**Problem:** many files, many people, changes over time.
**Git gives:** save points, parallel work, and a record of who changed what and why.

### Commits

```
42c527b ◀── 8dda2c2 ◀── 4750707 ◀── ... ◀── e8d7e27
scaffold                                     latest
(arrow = "my parent is")
```

- **Commit** = full snapshot + author + message + parent
- **Hash** = commit ID, calculated from its content
- Commits are never edited. A "change" to one makes a new commit
- Everything lives in `.git`. Delete it and local history is gone, files stay

### Three places a change lives

```
 WORKING TREE         STAGING AREA          REPOSITORY (.git)
 files you edit       draft of next         permanent
                      commit                snapshots
      │ ───git add───▶      │ ───git commit───▶     │
      └────── git diff ─────┘                       │
                            └── git diff --staged ──┘
```

Staging lets you pick what goes into a commit (the bug fix, not the debug log).

### Branch and HEAD

```
HEAD ──▶ main ──▶ 28c0728
```

- **Branch** = pointer to its latest commit
- **HEAD** = "you are here", normally points at the current branch
- A new commit moves the branch. HEAD follows because it points at the branch

### Naming a commit

```
e8d7e27 ◀── 28c0728 ◀── 75f94b1 ◀── 5e729ea ◀── main ◀── HEAD
              HEAD~2      HEAD~1       HEAD
```

A commit can be named by **hash**, **HEAD** or **HEAD~n** (n parents back).

### File states

| State | Meaning |
|---|---|
| Untracked (`??`) | New file. Git sees it but isn't tracking it |
| Tracked | In the last commit or in staging |
| Ignored | Untracked and matches a `.gitignore` rule |

## 2. Commands

### Daily flow

```
edit → status → diff → add → diff --staged → commit → log / show
```

| Command | What it does |
|---|---|
| `git status` | What changed, and where it is |
| `git status --short` | Same, one line per file |
| `git diff` | Unstaged edits (working vs staging) |
| `git add <path>` | Stages a file. Starts tracking a new one |
| `git diff --staged` | What the commit will hold |
| `git commit -m "type: summary"` | Saves the staged snapshot |

### Reading history

Put `--no-pager` right after `git` to print without the pager.

| Command | What it does |
|---|---|
| `git log` | Commit history |
| `git log --oneline` | One line per commit, short hash (daily use) |
| `git log -p` | History with the diffs |
| `git log --stat` | History with files and line counts |
| `git log --grep="text"` | Search commit **messages** |
| `git log -S "string"` | Search **code**: commits that changed how often the string appears |
| `git log --oneline -- <file>` | Commits that touched one file |
| `git show <id>` | One commit in detail |
| `git show --stat <id>` | One commit: files and line counts |
| `git diff <old> <new>` | Difference between two commits |
| `git diff <old> <new> --name-status` | Changed file names only (`A` added, `M` modified) |

### Ignoring files

`.gitignore` sits at the repo root and is committed, so the team shares it.

| Pattern / command | Effect |
|---|---|
| `.env` | Ignores files with that name |
| `logs/` | Ignores the logs folder |
| `*.log` | Ignores every `.log` file, in any folder |
| `git check-ignore -v <path>` | Shows the rule and line that match. No output = not ignored |

## 3. Pitfalls and safe ways

### Secrets ⚠️

- Add `.env`, logs and `node_modules` to `.gitignore` **before** the first add
- `.gitignore` does nothing for files that are already tracked
- ➕ To stop tracking a file but keep it on disk: `git rm --cached <file>`, then commit
- Deleting a committed secret does not remove it from history
- ➕ If a real secret gets committed, **change (rotate) it**, especially if pushed
- Use only fake keys in practice

### Committing

| Pitfall | Safe way |
|---|---|
| `git add .` picks up unwanted files | Add by path, check `git diff --staged` |
| Unrelated changes in one commit | One change per commit, so each can be reverted alone |
| Vague message (`fix`) | `type: summary` that says what changed |
| `servicename` when code says `serviceName` | Use the exact identifier, so search finds it |
| Empty `git diff` read as "no changes" | Check `git status`: changes may be staged, ➕ or untracked |

### Searching history

| Pitfall | Safe way |
|---|---|
| First commit of a file = commit that added the code | `git log -S "string"` |
| ➕ Taking the top `-S` result as the first one | Newest is listed first, so check the **bottom** |
| Trusting the commit message | Read the diff |
| `git log --stat <id>` for one commit (it walks all parents) | `git show --stat <id>` |
| `--pretty=oneline` prints 40-character hashes | `--oneline` |
| Path typo (`order.ts` for `orders.ts`) | Check the file name |

### Good to know

- **Related commits:** one commit added a logger file, a later one switched it on. Removing only the first breaks the import
- **`git show main` = `git show HEAD`** only while you are on `main`
- **"Ahead of origin/main by 3"** = 3 local commits not pushed yet
- ➕ **CRLF warning:** Windows line endings will be converted to LF. Usually harmless

## 4. Cold checklist (no resources)

### Able to do

⭐ = still to retest

- [ ] Take one edit: status → diff → add → diff --staged → commit
- [ ] Commit 2 unrelated changes separately, without `add .`
- [ ] Find the commit that first added a code string ⭐
- [ ] Find commits by message text
- [ ] Show the diff of one commit
- [ ] Show files and line counts for one commit (`show`, not `log`) ⭐
- [ ] Count commits touching one file ⭐
- [ ] List files added between 2 commits (`--name-status`) ⭐
- [ ] Name a commit by hash, `HEAD`, `HEAD~2`
- [ ] Ignore a file, a folder and `*.log`, and prove each

### Able to explain

- [ ] What problem does Git solve?
- [ ] Why can't a commit be edited? What happens instead?
- [ ] What are the 3 places, and which command moves changes between them?
- [ ] Why does staging exist?
- [ ] `git diff` vs `git diff --staged`?
- [ ] Tracked vs untracked?
- [ ] What do branch and HEAD point at? What moves on commit?
- [ ] When is `git show main` the same as `git show HEAD`?
- [ ] Message says `fix`. How do you find who added a function?
- [ ] Why is "first commit on a file" the wrong answer?
- [ ] What does "ahead of origin/main by 3 commits" mean?

## 5. 60-second revision

```
work ──git add──▶ staging ──git commit──▶ repo
HEAD ──▶ branch ──▶ latest commit
```

- Commit = snapshot + parent. Never edited
- `diff` = work vs staged. `diff --staged` = staged vs last commit
- Names: hash, `HEAD`, `HEAD~1`
- Find: message → `--grep` · code → `-S` · file → `-- <file>`
- One commit → `show --stat <id>`
- Two commits → `diff c1 c2 --name-status`
- `??` untracked · `A` added · `M` modified
- `.gitignore` works on untracked files. Prove it with `check-ignore -v`
- Read the diff, not just the message