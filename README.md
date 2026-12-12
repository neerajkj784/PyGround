# PyGround

A browser-based Python practice studio with a 100-day learning path, 22 topic guides, and 4,400 topic exercises. Each visitor runs Python in a web worker and saves their progress in their own browser.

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

In repository Settings, open Pages and deploy from the root of the main branch. For local development, run python -m http.server in the repository directory and open the printed address.
