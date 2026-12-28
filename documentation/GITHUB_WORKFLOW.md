# A Pharma ERP — Git & GitHub Workflow

Repository: https://github.com/iamatikahad/APHATMA
Local folder: `C:\Users\Atik\Videos\APHATMA`
Default branch: `main`

---

## One-click push (recommended)

Double-click **`PUSH_TO_GITHUB.bat`** in the project folder.

It will automatically:

1. Check Git is installed
2. Check the GitHub remote (`origin`)
3. Show which files changed
4. Ask `Y/N` before committing
5. Commit with a timestamped message
6. Push to GitHub

If it says **"No new changes to push."** — everything is already on GitHub.

Other helper files in the project root:

| File | Purpose |
|---|---|
| `PUSH_TO_GITHUB.bat` | Commit + push all changes |
| `GIT_PULL.bat` | Pull remote changes (protects local edits) |
| `GIT_STATUS.bat` | Show branch, remote, status, recent commits |
| `GIT_LOG.bat` | Show commit history |

---

## Manual commands (if you prefer the terminal)

```bat
cd C:\Users\Atik\Videos\APHATMA

git status                 :: see what changed
git add -A                  :: stage everything
git commit -m "your message"
git push origin main
```

---

## Pulling updates safely

**Always run `GIT_PULL.bat`** instead of plain `git pull`.

It checks for uncommitted local changes first:

- **Clean tree** → pulls normally.
- **Dirty tree** → offers to stash your changes, pull, then restore them (`git stash pop`).
- **Conflict** → it stops and tells you which files to fix. After editing the conflicted files:

```bat
git add -A
git commit -m "resolved merge conflict"
```

Never resolve a conflict by deleting files blindly — open each file containing `<<<<<<<`, `=======`, `>>>>>>>` markers and keep the correct code.

---

## GitHub authentication

This project uses **Git Credential Manager (GCM)** — the credential helper bundled with Git for Windows.

- First push/pull opens a GitHub login popup (browser or token).
- After that, credentials are stored securely by Windows — **no password is saved in this repo or the BAT files**.
- If login fails: open **Git Credential Manager** from the Start menu, or run `git credential-manager erase` then push again to re-authenticate.
- Do **not** paste Personal Access Tokens into `.bat` files, source code, or chat.

---

## Protecting sensitive files

`.gitignore` already excludes:

- `.env`, `.env.local`, `.env.production` (database passwords, JWT secrets)
- `node_modules/`, `dist/`, build caches
- `backups/` (local DB exports), `*.log`, `tmp/`
- `.pem`, `.key` certificate/key files

`.env.example` files contain **placeholders only** — safe to commit.

**Rules:**

- Never commit `backend/.env` or `frontend/.env`.
- Never commit Oracle passwords, JWT secrets, API keys, or GitHub tokens.
- If a secret was ever committed by accident, it stays in Git history — rotate the secret AND ask for help rewriting history (`git filter-repo`). Deleting the file is not enough.

---

## Checking status & history

- `GIT_STATUS.bat` — branch, remote URL, changed files, last 5 commits.
- `GIT_LOG.bat` — last 20 commits + details of the latest.
- Manual: `git status`, `git log --oneline -10`, `git diff`.

---

## Restoring an earlier commit

**View history:**

```bat
git log --oneline -20
```

**Restore files from an old commit (safe, keeps history):**

```bat
git checkout <commit-hash> -- path/to/file
```

**Undo the last commit but keep your files:**

```bat
git reset --soft HEAD~1
```

**Go back to an old commit entirely (rewrites branch — be careful):**

```bat
git reset --hard <commit-hash>
git push origin main --force-with-lease
```

Only use `--force-with-lease` on commits you are sure about; never `--force` blindly.

---

## Common errors

| Error | Fix |
|---|---|
| `Permission denied (publickey)` | SSH key issue — use HTTPS remote or fix SSH key in GitHub settings |
| `could not read Username` | Credential helper missing — reinstall Git for Windows or run `git config --global credential.helper manager` |
| `rejected (fetch first)` / `non-fast-forward` | Remote has commits you don't — run `GIT_PULL.bat` then push again |
| `Merge conflict` | Follow the conflict steps above |
| `Another git process seems to be running` | Delete the stale `index.lock` file inside `.git/` after confirming no git command is running |

---

## Project layout

```
APHATMA/
├── backend/          Node.js + Express API (Oracle 19c)
├── frontend/         React 19 + Vite + TypeScript
├── db/               Oracle schema, packages, seeds
├── docs/             Project documentation
├── backups/          Local DB backups (git-ignored)
└── *.bat             One-click Git helper scripts
```
