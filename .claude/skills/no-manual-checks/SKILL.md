---
name: no-manual-checks
description: The user tests this project by hand. Use for every code or design change in this repo, before running a build, test, browser preview, screenshot or script only to verify the work.
---

# No verification runs

The user checks changes by hand, to save time. After making a change, stop and hand it over.

- Do not run builds, tests, dev servers, headless browsers, screenshots or test scripts just to verify a change.
- Do read the code involved carefully before and after editing. That replaces the run.
- Running something is fine when it is the task itself (such as `npm run posters`), when it is needed to find the cause of a bug the user reported, or when the user asks for a check.
- Before a commit or push, still look at what is included, so that no key or `.env` file is published.

## Handing over

- Say plainly that the change has not been run.
- List, in a few short steps, what to try by hand and what should happen.
- Point out anything uncertain, so the user knows where to look first.
