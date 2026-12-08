# Plan: discount-codes

| Step | AC | Test | Files |
|---|---|---|---|
| 1 | AC-1, AC-6, AC-7 | `WINTER10 takes 10% off, an empty cart stays $0.00 and no code changes nothing` | cart.js, test/cart.test.js |
| 2 | AC-2 | `WINTER10 rounds the discount down to a whole cent` | cart.js, test/cart.test.js |
| 3 | AC-3, AC-4 | `MINUS20 takes $20 off from $100 and nothing below` | cart.js, test/cart.test.js |
| 4 | AC-5 | `an unknown code fails with Unknown discount code and keeps the total` | cart.js, test/cart.test.js |
| 5 | AC-6 | `the total after a discount is never below $0.00` | cart.js, test/cart.test.js |

## Notes
- API: `applyDiscount(cart, code)` stores the code on the cart (`cart.discountCode`) and throws `Error('Unknown discount code')` for codes it does not know, leaving the cart unchanged. `total(cart)` returns the total after the discount, so `run.js` and the existing tests keep working.
- Discount maths stays in whole cents: WINTER10 = `Math.floor(subtotal / 10)`, MINUS20 = 2000 when subtotal ≥ 10000, else 0. The result is clamped with `Math.max(0, …)`.
- AC-6 (never below $0.00) and AC-7 (no code, total unchanged) cannot fail on their own: with the current code, or after step 1, they already pass, and the RED gate refuses a step whose tests all pass. They are checked in the step 1 test, which fails because `applyDiscount` does not exist yet.
- AC-4 is grouped with AC-3 for the same reason: once MINUS20 has a threshold, "nothing below $100" passes immediately.
- Step 1 green uses the simplest formula, `Math.round(subtotal * 0.9)`, which gives $17.99 for $19.99. Step 2 then has a real failing test and changes it to rounding the discount down (→ $18.00).
- Step 5 was added after the review (finding 1): prove AC-6 on its own, not only through the step 1 test.
