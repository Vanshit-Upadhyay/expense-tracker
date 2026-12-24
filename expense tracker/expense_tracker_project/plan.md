# Development Plan

Build and test one step at a time. Open `index.html` in a browser after each step.

1. **HTML structure** — form, summary boxes, month filter, Export button, canvas and list.
2. **CSS layout** — centered column up to 760px, cards, responsive summary boxes, inputs and buttons.
3. **Categories and list** — category array, dropdown and safe rendering of expenses newest first.
4. **Add expense and validation** — validate description, amount, category and date; store money as paise.
5. **Summary** — total spent, expense count and top category.
6. **Delete** — per-row Delete button with confirmation.
7. **Save and load** — localStorage persistence and validation of saved data.
8. **Bar chart** — canvas chart with separate bar-height calculation.
9. **Month filter** — filter list, summaries and chart together.
10. **CSV export** — export visible expenses with correct escaping and formula protection.

After each step: inspect the diff, explain new code, test it, keep/fix/reject it, commit the step and update `prompt_log.md`.
