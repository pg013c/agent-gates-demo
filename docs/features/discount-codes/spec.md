---
status: approved
---
# Discount codes

## Goal
A customer can enter a discount code in the cart and pay a lower total. The demo cart supports two codes: WINTER10 (10% off) and MINUS20 ($20 off orders from $100).

## Acceptance criteria
- **AC-1:** WINTER10 takes 10% off the cart total: a $75.00 cart totals $67.50 after the code.
- **AC-2:** The WINTER10 discount is rounded down to a whole cent, so the customer pays the extra fraction: a $19.99 cart (discount 199.9¢ → 199¢) totals $18.00, not $17.99.
- **AC-3:** MINUS20 takes $20.00 off a cart whose total is $100.00 or more: a $100.00 cart totals $80.00, a $150.00 cart totals $130.00.
- **AC-4:** MINUS20 on a cart under $100.00 takes nothing off and raises no error: a $99.99 cart still totals $99.99.
- **AC-5:** Entering a code the cart does not know fails with the error "Unknown discount code", and the total stays unchanged: entering `SUMMER5` on a $50.00 cart raises that error and the cart still totals $50.00.
- **AC-6:** The total after a discount is never below $0.00: WINTER10 on an empty cart totals $0.00.
- **AC-7:** A cart with no code entered totals as before: a $50.00 cart with no code totals $50.00.

## Out of scope
- Using more than one code on the same cart.
- Expiry dates of codes.
- Upper/lower case: only the exact codes `WINTER10` and `MINUS20` are covered.
