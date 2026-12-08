# Review: discount-codes

## Evidence
| AC | Step | Test | Red | Green | Result |
|---|---|---|---|---|---|
| AC-1 | 1 | `WINTER10 takes 10% off, an empty cart stays $0.00 and no code changes nothing` | 716a5f8 | 5d2b7ed | ✅ proven |
| AC-2 | 2 | `WINTER10 rounds the discount down to a whole cent` | 30774c5 | b8a2141 | ✅ proven |
| AC-3 | 3 | `MINUS20 takes $20 off from $100 and nothing below` | 86ca1a2 | daabdc6 | ✅ proven |
| AC-4 | 3 | `MINUS20 takes $20 off from $100 and nothing below` | 86ca1a2 | daabdc6 | ✅ proven |
| AC-5 | 4 | `an unknown code fails with Unknown discount code and keeps the total` | fcf3b7d | 6dfa0ac | ✅ proven |
| AC-6 | 1 | `WINTER10 takes 10% off, an empty cart stays $0.00 and no code changes nothing` | 716a5f8 | 5d2b7ed | ✅ proven |
| AC-7 | 1 | `WINTER10 takes 10% off, an empty cart stays $0.00 and no code changes nothing` | 716a5f8 | 5d2b7ed | ✅ proven |

Tests against criteria: AC-1, AC-2, AC-3, AC-4 and AC-5 are checked with the exact examples from `spec.md`. AC-2's example ($19.99 → $18.00) does separate rounding down from ordinary rounding ($17.99). AC-4 is checked at the boundary ($99.99 vs $100.00) and for "no error". AC-6 and AC-7 are proven only together with AC-1 (see findings 1 and 2).

## Findings
| # | Severity | File:line | What is wrong | Proposal |
|---|---|---|---|---|
| 1 | medium | spec.md AC-6, test/cart.test.js:33 | AC-6's rule ("never below $0.00") is not tested by its example: an empty cart with WINTER10 gives 0 with or without the clamp. With positive prices neither code can go below 0, so `Math.max(0, …)` in cart.js:19 and cart.js:22 is untested and in practice unreachable. Its "proven" status comes from the step 1 test failing on AC-1. | Decide in the spec: either AC-6 is a safety net only (say so, accept the untested clamp), or give it an example that can break it (e.g. a case where the discount exceeds the subtotal, if such a code is planned). |
| 2 | low | test/cart.test.js:38 | AC-7 duplicates the existing `total adds price times quantity` test. It passed before the feature, so it proves nothing on its own (noted in plan.md). | Accept; no change needed. |
| 3 | low | cart.js:7, cart.js:19 | `addItem` accepts negative prices. A cart with a −$5.00 item totals −$5.00 without a code, but $0.00 with WINTER10: the clamp hides a negative subtotal instead of exposing it. Outside the criteria. | Validate `priceCents >= 0` in `addItem` (separate change), then the clamp becomes trivially safe. |
| 4 | low | test/cart.test.js:66 | AC-5 test uses a cart with no code, so it does not show that an unknown code leaves an already applied code in place. Checked manually: WINTER10 then SUMMER5 still totals $67.50. | Optionally add that case to the test in a follow-up step. |
| 5 | low | cart.js:16-39 | The known codes live in two places: `DISCOUNT_CODES` and the `if` chain in `total`. A new code needs both edits, and a code added only to the list is silently "known" but gives no discount. | Replace both with one map `code → (subtotal) => discountCents`; `applyDiscount` checks the map's keys. |
| 6 | low | cart.js:37 | A second `applyDiscount` silently replaces the first code. Multiple codes are out of scope, so this is acceptable, but the behaviour is undocumented. | Mention it in the spec's out-of-scope line, or throw if a code is already set. |
| 7 | info | run.js | The demo script does not use a discount, so the feature is not visible when running `npm start`. | Optional: apply a code in run.js and print the discount line. |

## Verdict
Ready to merge: every criterion has ✅ and there is no high-severity finding. Finding 1 (AC-6's example cannot fail, so the clamp is untested) is left to the human: keep AC-6 as a safety net, or prove it on its own. The final decision is the human's.

Note on process: in CI, `gates verify --base <base>` re-runs the tests at every red commit and rejects a feature where any criterion lacks a red/green pair.
