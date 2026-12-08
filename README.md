# agent-gates demo

A small shop cart built with the [agent-gates](https://github.com/pg013c/agent-gates) plugin for Claude Code: a spec approved by a human, a plan in which every acceptance criterion has a named test, and red/green pairs of commits made by a script, not by the agent. It is the demo of the talk "The agent says done. How do you know it's true?".

The history is the evidence. Every `test(...)` commit with a `Gates: red` trailer failed before the code existed; the `feat(...)` commit after it passed without touching the test.

## Requirements

- Node.js 18 or later (no dependencies to install)
- Git
- For the scenarios with a live agent: [Claude Code](https://claude.com/claude-code) with the plugin:

  ```
  /plugin marketplace add pg013c/agent-gates
  /plugin install agent-gates@agent-gates
  ```

## Look around

```bash
npm start                    # the cart: items, total, shipping
npm test                     # the tests
npm run show-spec            # every spec (or: npm run show-spec discount-codes)
npm run evidence             # every acceptance criterion -> test -> red commit -> green commit
npm run verify               # the CI check: re-runs the tests at every red commit, they must fail
git log --oneline            # the red/green pairs
```

## Run the scenarios

Each scenario starts from a tag. `npm run demo <N>` resets the repository to that tag and prints what to type next.

```bash
npm run demo 1
```

Or, as a git command (once per clone):

```bash
git config alias.demo '!sh tools/demo.sh'
git demo 1
```

**The reset is hard**: it discards every commit and file that is not in the tag. Work on a fresh clone, or in a branch you do not mind losing.

| Command | Tag | Starting point | What it shows |
|---|---|---|---|
| `demo start` | `start` | the cart, agent-gates set up, no spec | |
| `demo 1` | `stage-1` | discount-codes spec, status `draft` | The SPEC gate: no approved spec, no plan |
| `demo 2` | `stage-2` | spec approved, plan ready, no code | Red and green as two commits |
| `demo 3` | `stage-3` | red commit of step 1, tests locked | The hook that blocks edits to tests in the green phase |
| `demo 4` | `stage-4` | discount-codes done and reviewed | Every criterion has a test (`evidence`, `verify`) |
| `demo 5` | `stage-5` | plan step 5: prove AC-6 on its own | A gate that caught a bug in the spec |
| `demo 6` | `stage-6` | free-shipping done, every gate green | What the gates won't catch |

Two backups show a gate result without the agent:

- `demo try-edit` (scenario 3): feeds the hook an edit of the test file; exit code 2 means Claude Code refuses it.
- `demo try-ac6` (scenario 5): writes a test for AC-6 and runs the RED gate, which refuses a test that cannot fail.

Scenarios 1, 2, 3 and 5 run the agent with `/agent-gates:plan`, `/agent-gates:tdd-red` and `/agent-gates:tdd-green`; the box printed by `demo` says which.

## Layout

```
cart.js, run.js             the cart and the script behind npm start
test/                       the tests (node --test)
docs/features/<feature>/    spec.md, plan.md, review.md
.gates/                     config.json and a copy of the gates script for CI
tools/demo.sh               the scenario switcher
```
