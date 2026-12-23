<div>

# 🧪 git-lab

**Do it · Break it · Fix it · Learn it**

My hands-on place to experiment with Git and GitHub, so that I learn better than from tutorials.

</div>

---

> The code here (a small Express + TypeScript orders API) is only practice material.
> The point of this repo is the **Git history** behind it.

## How I used this lab

| Folder on my machine | Role |
|---|---|
| `my-work` | My main clone, pushed to this repo |
| `teammate-work` | A second clone playing a teammate, to create real remote conflicts |
| `fork-lab` | Forking a public repo, working with `origin` and `upstream` |
| `bisect-lab` | A separate local repo with a planted bug |

## How I practised

```
task → try it → check → feedback → log the mistake → retest cold
```

- Tasks were framed as real situations, not command drills
- **Cold rounds:** no docs, no Google, no AI
- Failed attempts were recorded and retried or noted

## What I learnt

| Stage | Topics |
|---|---|
| 1. Core model and history | commits, staging, branch and `HEAD`, `diff` and `log`, history search, `.gitignore` |
| 2. Branching and merging | branches, fast-forward, merge commits, conflicts, `merge --abort`, safe delete |
| 3. Rebase and cherry-pick | `rebase`, interactive rebase, rebase vs merge, `cherry-pick`, backports, conflict resolution |
| 4. Remotes | `fetch`, `pull --ff-only`, `push`, diverged branches, `--force-with-lease`, `rebase --onto` |
| 5. Undo and recovery | `restore`, `reset`, `revert`, `reflog`, `stash`, splitting commits |
| 6. GitHub team flow | pull requests, reviews, squash merge, branch protection, forks, secret leaks |
| 7. Debugging with history | `bisect`, `bisect skip`, `blame`, `blame -w`, `log -S`, detached `HEAD` |
| 8. Final cold round | bug hunt, trial merge, release hotfix, lost commit recovery, branch repair |

## Notes

Study notes live in [`notes/`](notes/).