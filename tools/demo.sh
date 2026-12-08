#!/usr/bin/env bash
# Demo control for this repository: puts it in the starting state of a demo scenario.
# Run it as `npm run demo <command>`, or as `git demo <command>` after `git config alias.demo '!sh tools/demo.sh'`.
#
#   start | 1..6   reset the repo to that scenario's starting point (everything not tagged is discarded)
#   try-edit       backup for scenario 3: feed the hook an edit of the test file
#   try-ac6        backup for scenario 5: write the AC-6 test and run the RED gate
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
cmd="${1:-}"
gates() { node .gates/gates.mjs "$@"; }

intro() {
  case "$1" in
    start) echo "Start: the cart and agent-gates set up, no spec yet.
Next: /agent-gates:spec discount-codes" ;;
    1) echo "Scenario 1 · SPEC gate: no approved spec, no plan.
The discount-codes spec is written and still a draft.
Next: /agent-gates:plan discount-codes   (the gate refuses)
Then: set status: approved in docs/features/discount-codes/spec.md and run the plan again." ;;
    2) echo "Scenario 2 · Red and green as two commits.
Spec approved, plan ready, no code yet.
Next: /agent-gates:tdd-red discount-codes   then /agent-gates:tdd-green   then ! git log --oneline -3 --stat" ;;
    3) echo "Scenario 3 · The hook that locks the tests.
Step 1 is red: the test fails, the code does not exist, the tests are locked.
Next: ! cat .gates/state.json   then ask the agent to change the expected value in the test
Then: /agent-gates:tdd-green" ;;
    4) echo "Scenario 4 · Every criterion has a test.
discount-codes is done and reviewed.
Next: ! npm run evidence   and   ! npm run verify
Then: ask the agent to add AC-8 to the spec (codes are case-insensitive) and run ! npm run evidence again." ;;
    5) echo "Scenario 5 · A gate that caught a bug in the spec.
After the review, the plan got step 5: prove AC-6 (never below \$0.00) on its own.
Next: /agent-gates:tdd-red discount-codes   (the RED gate refuses: the test cannot fail)" ;;
    6) echo "Scenario 6 · What the gates won't catch.
free-shipping is done, every gate is green.
Next: ! npm run evidence   ! npm run verify   ! npm start
Then: ! npm run show-spec free-shipping   (goal: from \$50, AC-1: over \$50)" ;;
  esac
}

case "$cmd" in
  start|[1-6])
    tag="stage-$cmd"; [ "$cmd" = start ] && tag=start
    git rev-parse -q --verify "refs/tags/$tag" >/dev/null || { echo "Tag $tag not found." >&2; exit 1; }
    git checkout -q main 2>/dev/null || true
    git reset -q --hard "$tag"
    git clean -fdq
    rm -f .gates/state.json
    # A stage that ends on a red commit is in its green phase: restore what `gates red` left behind.
    trailer="$(git log -1 --format=%B | sed -n 's/^Gates: red \(.*\)#\([0-9]*\)$/\1 \2/p')"
    if [ -n "$trailer" ]; then
      read -r feature step <<<"$trailer"
      files="$(git diff-tree --no-commit-id --name-only -r HEAD | grep -E '(^test/|\.test\.)' | sed 's/.*/"&"/' | paste -sd, -)"
      printf '{\n  "phase": "green",\n  "feature": "%s",\n  "step": %s,\n  "redCommit": "%s",\n  "testFiles": [%s],\n  "stopBlocks": 0\n}\n' \
        "$feature" "$step" "$(git rev-parse --short HEAD)" "$files" > .gates/state.json
    fi
    echo; intro "$cmd"; echo ;;
  try-edit)
    [ -f .gates/state.json ] || { echo "No green phase. Run scenario 3 first." >&2; exit 1; }
    input="{\"tool_name\":\"Edit\",\"tool_input\":{\"file_path\":\"$PWD/test/cart.test.js\"}}"
    echo "Hook input: $input"; echo
    set +e; echo "$input" | gates hook guard; code=$?; set -e
    echo; echo "exit code $code$([ $code = 2 ] && echo ' (blocked: Claude Code refuses the edit)')" ;;
  try-ac6)
    cat >> test/cart.test.js <<'T'

test('the total after a discount is never below $0.00', () => {
  // AC-6: no code and no cart can make the total negative
  for (const code of ['WINTER10', 'MINUS20']) {
    for (const cents of [0, 1, 1999, 9999, 10000]) {
      const cart = addItem(createCart(), 'Item', cents);
      applyDiscount(cart, code);
      assert.ok(total(cart) >= 0);
    }
  }
});
T
    set +e; gates red discount-codes 5; code=$?; set -e
    git checkout -q -- test/cart.test.js
    echo; echo "(test removed again, exit code $code)" ;;
  *) sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
