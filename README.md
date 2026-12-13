# PyGround

A browser-based Python practice studio with a 100-day learning path, 22 topic guides, and 4,400 current topic exercises. Each visitor runs Python in a web worker and saves their progress in their own browser.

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

GitHub Actions verifies the curriculum, builds a catalog with on-demand topic files and publishes the static site. The main bank contains 200 entries per topic. It keeps 260 original exercises and combines domain rules with distinct analysis goals for 4,140 new ones. The compiler rejects identical titles, prompts, reference implementations and output sequences among new problems. Each has 50 fixtures. The original practice links, XP and drafts remain available. Each published ID is pinned to a calculation and a report in `tools/exercise-map.txt`. The second implementation in `tests/review.py` checks all 207,000 expected outputs and the displayed example calculations independently of the generator. Cases and reference answers are public for self-study.

## Reproduce the applied exercise review

Use Python 3.12 or later and Node.js 22 or later from the repository root.

```sh
python tools/applied.py work/review
python tests/review.py work/review
python tests/applied.py work/review
```

The review writes one row per question to `work/review/review.csv`. It checks each combination of a row calculation and a report against separately implemented calculations. The reference test also executes the programs displayed in the editor. Exercises intentionally share skills. The labels estimate difficulty within each topic.

This revision corrects the top tier for charges of 30. Bias update now uses a third of the residual to distinguish it from Smoothed forecast. Raw argument bytes counts UTF-8 bytes. Earlier drafts and credits stay with their original IDs. Check the updated rules before submitting earlier answers again.

## Study locally

Run `python tools/local.py` from the repository root. The launcher opens a loopback-only site. Keep the same port to retain guest data. With Node installed the launcher builds the split banks and hashed asset URLs. Without Node it serves the full local data files.

For offline science labs, run `python tools/local.py --science` once online and use the same command offline. It checks cached packages against the bundled Pyodide checksums. Use guest mode for offline study. Accounts and embedded videos require internet. To keep a guest copy, use Backup on the homepage before clearing browser storage. Lab drafts are local and separate from synced exercise submissions.

Each day links to a lab for predicting, debugging, completing and writing programs. Check the optional library and model labs on days 41, 42, 45, 48, 55, 59, 64, 79, 86, 90, 93 and 100. Local projects include starter files and pytest exercises for each ten-day track. Use a separate folder and virtual environment for each project.

## Course mastery

Open Assessments for 14 weekly reviews, the Day 100 final and a separate applied challenge for each of the 22 topics. A review requires three correct responses and a passing practical. Course mastery combines 100 daily problems with all 15 assessments. The four science assessments use pandas, NumPy and scikit-learn. The Iris and wine examples use datasets bundled with scikit-learn. The 15 downloadable projects include five additional portfolio projects.

Assessment code and passes sync for signed-in learners using existing owner-scoped progress records. Guest backups include assessment work and dataset project drafts. Local project code stays on the device. These exercises use public reference programs for formative self-assessment. They are unsuitable for proctored testing.

Thirteen daily problems have additional scale checks generated on submission. Reported time includes worker startup and data transfer. It is a local diagnostic, not a cross-device ranking or a proof of asymptotic complexity.

## Math and AI labs

Open Math & AI labs for 23 interactive calculations, three real scikit-learn datasets, a documentation search project and a downloadable Python assistant. The assistant has search, model chat, retrieval-grounded answers and a bounded tool router. It connects to a local Ollama instance. No hosted model key is needed. Use the model instructions in the lab and verify answers against the displayed evidence.

Build using Python 3.10 or newer and Node 22 or newer. The launcher automatically compiles the applied bank and loads one topic at a time. Raw hosting of the source directory without a build is unsupported. Run the tests from the repository root. The browser test compiles and checks the generated bank as well as the original exercises.

Problem IDs 1–4500 retain existing meaning. Applied IDs occupy 4501–8640. Assessment IDs use 9000 plus day or 9200 plus topic. Keep these ranges separate when adding content. The Firebase project identifier and compatibility reads for prior browser storage are retained deliberately.
