# Plan: free-shipping

| Step | AC | Test | Files |
|---|---|---|---|
| 1 | AC-2 | `a $20.00 order pays $5.99 shipping` | cart.js, test/cart.test.js |
| 2 | AC-1 | `an $80.00 order ships free` | cart.js, test/cart.test.js |

## Notes
- API: `shipping(cart)` returns the shipping cost in cents, based on the subtotal before any discount.
- AC-2 goes first: with a stub that returns 0 its test fails, and its green code (a flat $5.99) makes the AC-1 test fail in step 2.
