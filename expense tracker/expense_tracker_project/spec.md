# Expense Tracker with Charts — Specification

## 1. Purpose
A browser-based student expense tracker built with plain HTML, CSS and JavaScript. It allows a user to record expenses, review summaries, view a category bar chart, filter by month and export the visible data to CSV. Data is stored in the browser using localStorage.

## 2. Inputs
- Description: text, required.
- Amount: rupees, greater than zero, maximum ₹1,000,000 and no more than two decimal places.
- Category: Food, Travel, Study, Shopping, Bills or Other.
- Date: a real calendar date in YYYY-MM-DD format.
- Month filter: All months or a month containing saved expenses.

## 3. Outputs
- Expense list sorted by date newest first; entries on the same date are ordered newest first.
- Total spent, expense count and top category for the currently selected month.
- Canvas bar chart with one bar per category, proportional heights, values and category labels.
- CSV file named `expenses.csv` containing the currently visible expenses.
- Expenses persist after a browser refresh on the same browser/device.

## 4. Rules
| ID | Rule |
|---|---|
| R1 | Description is required and must contain 1–50 characters after trimming leading and trailing spaces. |
| R2 | Amount must be a number above 0, at most 2 decimal places, and no greater than 1,000,000. Other formats are rejected. |
| R3 | Date must be a real calendar date. For example, 2026-02-30 is rejected. |
| R4 | Categories are Food, Travel, Study, Shopping, Bills and Other. |
| R5 | Money is stored as whole paise (integers) so arithmetic is exact. |
| R6 | List is sorted newest date first. For the same date, newest entry first. |
| R7 | Month filter only hides expenses; it never deletes them. |
| R8 | User text is displayed as text, never interpreted as HTML. |
| R9 | Damaged or invalid saved data is skipped without crashing the app. |
| R10 | CSV handles commas, quotes and line breaks, and neutralises formula-leading descriptions. |
| R11 | A delete action requires confirmation; cancelling leaves the expense unchanged. |
| R12 | If a selected month no longer contains expenses, the filter returns to All months. |

## 5. Test cases and expected results
1. Add description `Lunch`, amount `12.50`, category `Food`, valid date: one row appears and total is ₹12.50.
2. Empty description is rejected with a validation message.
3. Spaces-only description is rejected.
4. A 50-character description is accepted; a 51-character description is rejected.
5. Amounts `abc`, `0`, `-5`, `12.345`, `1e3` and `1,000` are rejected.
6. Amounts `12.5` and `1000000` are accepted.
7. Add ₹0.10 and ₹0.20: total displays exactly ₹0.30.
8. Date `2026-02-30` is rejected.
9. Add expenses in two months and select one month: list, total, count, top category and chart show only that month.
10. Delete an expense and choose Cancel: the row and totals remain unchanged.
11. Delete an expense and choose OK: the row disappears and summaries update.
12. Refresh the page: valid saved expenses remain.
13. Corrupt localStorage JSON: app still opens and accepts a new expense.
14. Enter `<b>hi</b>` as description: it appears literally as text, not bold HTML.
15. Export a description containing comma, quote and line break: CSV quoting preserves the description.
16. Export a description beginning with `=`: exported cell is prefixed to prevent spreadsheet formula execution.
17. Export with no visible expenses: message `Nothing to export.` appears and no file is downloaded.
18. Delete the final item in a selected month: filter returns to All months.
19. Add two expenses on the same date: the later entry appears first.
20. Resize to a narrow phone-sized viewport: controls and summary cards stack without horizontal overflow.

## 6. Out of scope
No account login, cloud synchronisation, database, external chart library, third-party JavaScript library or payment integration.
