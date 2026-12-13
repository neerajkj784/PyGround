# PyGround

A browser-based Python practice studio with a 100-day learning path, 22 topic guides, and 3,758 topic exercises. Each visitor runs Python in a web worker and saves their progress in their own browser.

## Repository layout

| Location | Contents |
| --- | --- |
| `index.html`, `account.html` | Public entry points for the practice workspace and sign-in page |
| `src/` | Interface, navigation, and browser practice logic |
| `src/auth/` | Sign-in, account sync, and public Firebase configuration |
| `src/styles/` | Shared styles |
| `src/workers/` | Background worker that runs Python submissions |
| `curriculum/` | Daily lessons, topic exercises, and theory guides |
| `firebase/` | Firestore security rules for learner progress |
| `licenses/` | Bundled runtime license |

## Hosting

GitHub Actions verifies the curriculum, builds a catalog with on-demand topic files and publishes the static site. The source contains 4,400 topic entries. Equivalent entries share progress and redirect to their original exercise, leaving 3,758 active questions. Cases and reference answers are public for self-study.

## Study locally

Run `python tools/local.py` from the repository root. The launcher opens a loopback-only site. Keep the same port to retain guest data. With Node installed the launcher builds the split banks and hashed asset URLs. Without Node it serves the full local data files.

For offline science labs, run `python tools/local.py --science` once online and use the same command offline. It checks cached packages against the bundled Pyodide checksums. Use guest mode for offline study. Accounts and embedded videos require internet. To keep a guest copy, use Backup on the homepage before clearing browser storage. Lab drafts are local and separate from synced exercise submissions.

Each day links to a lab for predicting, debugging, completing and writing programs. Check the optional library and model labs on days 41, 42, 45, 48, 55, 59, 64, 79, 86, 90, 93 and 100. Local projects includes starter files and pytest exercises for each ten-day track. Use a separate folder and virtual environment for each project.
