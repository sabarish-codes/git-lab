# Git: debugging with history

## 1. Concepts

Reading current code shows what it does **now**. History shows **when** it changed, **who** changed it and **why**.

```
symptom → reproduce with a command → find a GOOD commit → bisect → first bad commit
                                                                        │
                              fix or revert ◀── show / blame: who, why ◀┘
```

| Question | Tool |
|---|---|
| When did it break? | `git bisect` |
| Who last touched this line? | `git blame` |
| When did this text first appear? | `git log -S` |
| What happened to this function? | `git log -L` |
| Why was it changed? | `git show <hash>` |

### Bisect = binary search over history

```
good                                    bad
 c1 ─ c2 ─ c3 ─ c4 ─ c5 ─ c6 ─ c7 ─ c8

 test c4: works  → bug is in c5..c8
 test c6: broken → bug is in c5..c6
 test c5: broken → c5 is the first bad commit
```

| Commits | Tests needed (about) |
|---|---|
| 8 | 3 |
| 200 | 8 |
| 1000 | 10 |

It needs a repeatable test and a known good commit. Small commits that each build make it quick.

### Terms

| Term | Meaning |
|---|---|
| **Regression** | Worked before, broken now |
| **Skip** | Commit that can't be tested |
| **Detached HEAD** | HEAD on a commit, not a branch. New commits there can get lost |
| **Pickaxe** | `log -S`: commits where the number of matches changed |
| **`.git-blame-ignore-revs`** | List of formatter commits for blame to skip |

```
normal:    HEAD ──▶ main ──▶ f999b37
detached:  HEAD ───────────▶ 792121d
```

## 2. Commands

### Bisect

| Command | What it does |
|---|---|
| `git bisect start <bad> <good>` | Start with both ends (**bad first**) |
| `git bisect good` / `bad` | Mark the commit being tested |
| `git bisect skip` | Can't test this one |
| `git bisect log` | Record of your marks |
| `git bisect reset` | End and return to your branch |
| `git bisect run <script>` | Automatic: exit 0 = good, 125 = skip, other 1–127 = bad |

| The test run | Mark |
|---|---|
| Runs, prints OK | `good` |
| Runs, prints FAIL | `bad` |
| Crashes or won't build | `skip` |

### Blame

| Command | What it does |
|---|---|
| `git blame <file>` | Last commit, author and date per line |
| `git blame -L 10,20 <file>` | Only lines 10–20 |
| `git blame -L '/text/,+1' -- <file>` | Choose the line by its text |
| `git blame -w ...` | Ignore whitespace-only changes |
| `git blame <commit> -- <file>` | Blame as of that commit |
| `git blame --ignore-revs-file .git-blame-ignore-revs <file>` | Skip listed commits |

GitHub's blame view also honours `.git-blame-ignore-revs`.

### Log and show

| Command | What it does |
|---|---|
| `git log -S"text"` | Commits that added or removed that text |
| `git log -G"regex"` | Commits that changed a matching line |
| `git log -L :funcName:path` | History of one function |
| `git show <hash>` | Message and diff |
| `git show -s --format="%h %an %ad %s" --date=short <hash>` | One-line who, when, what |

### Look or run?

| You want to | Do |
|---|---|
| Read history, blame, view an old file | Pass the commit to the command |
| **Run** old code | `git switch --detach <hash>`, then `git switch main` |

## 3. Safe ways

### Bisect routine

1. Clean tree (stash if needed)
2. `git bisect start <bad> <good>`
3. Test and mark until it names a commit
4. **Does that commit explain the symptom?** If not, suspect a wrong mark
5. `git bisect log` (before reset)
6. `git bisect reset` → `git status -sb` shows `## main`
7. Prove it: `<hash>~1` OK, `<hash>` FAIL with no crash

### Fix

One new commit on top, one change, message naming the **regression**:

```
fix: restore uppercase discount codes in discountPercent
```

## 4. Pitfalls

| Pitfall | Safe way |
|---|---|
| Marking a crashing commit `bad` | `skip`. A wrong `bad` sends the search earlier, past the real culprit |
| Trusting bisect's answer blindly | Check it explains the symptom |
| Committing during bisect | You're detached. Don't |
| Forgetting `bisect reset` | Finish on your branch |
| `reset` before saving the log | `bisect log` first |
| Treating blame as the cause | It shows the **last** touch. Read the diff |
| Blame names a `style` / `format` commit | Try `-w`. It only skips **whitespace** changes; for other formatting use `--ignore-rev <hash>` |
| Blaming the first suspicious line | Blame the line that produces the symptom |
| Switching detached just to read | Pass the commit instead |
| `no changes added to commit` | `git add <file>` first |

## 5. Cold checklist (no resources)

⭐ = open gap, retest

### Able to do

- [ ] Reproduce a bug with a script and find a good tag
- [ ] Bisect by hand
- [ ] `skip` an untestable commit ⭐
- [ ] Save `bisect log`, then reset ⭐
- [ ] Prove `<hash>~1` OK and `<hash>` FAIL
- [ ] Find the commit that changed a line's meaning, without a hint ⭐
- [ ] Find when text appeared with `log -S`
- [ ] Blame or show an old commit without switching
- [ ] Fix forward with a message naming the regression
- [ ] Ignore every secret-file variant ⭐

### Able to explain

- [ ] Why does bisect need a repeatable test and a good commit?
- [ ] Which mark for OK, FAIL and crash?
- [ ] What goes wrong if a crash is marked `bad`?
- [ ] What state are you in during bisect? Why not commit?
- [ ] Bisect's answer looks unrelated. What now?
- [ ] Plain `blame` vs `blame -w`?
- [ ] What is `.git-blame-ignore-revs` for?
- [ ] `log -S` vs `blame`: when each?
- [ ] When detach, and when pass the commit?
- [ ] `merge --quit` vs `--abort`? ⭐

## 6. 60-second revision

```
start <bad> <good> → test → good | bad | skip → log → reset
```

- OK = `good` · FAIL = `bad` · crash = `skip`
- The answer must **explain** the symptom
- Blame = last touch, not cause
- `-w` skips whitespace changes
- `log -S` = when text was added or removed
- Read old code by passing the commit. Detach only to run it
- Fix: one commit, name the regression