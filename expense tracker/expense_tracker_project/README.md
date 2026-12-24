# Expense Tracker with Charts

A responsive browser-based expense tracker made with HTML, CSS and vanilla JavaScript.

## Features
- Add expenses with description, amount, category and date.
- Validate input and store amounts as integer paise.
- View expenses newest first and delete with confirmation.
- View total spent, number of expenses and top category.
- View a canvas bar chart grouped by category.
- Filter the list, summaries and chart by month.
- Export the currently shown expenses to `expenses.csv`.
- Save expense data in browser localStorage.

## Run the app
1. Download or clone this project folder.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Open `index.html` in a modern web browser.
4. Add sample expenses and refresh the page to check browser storage.

No installation, server, external library or API key is required.

## Files
- `index.html` — page structure and form controls.
- `style.css` — responsive visual styling.
- `script.js` — validation, storage, rendering, chart, filtering and CSV export.
- `spec.md` — requirements and test cases.
- `plan.md` — ten-step development plan.
- `prompt_log.md` — development prompt and review record.
- `AI_USE.md` — disclosure of AI assistance.

## Validation rules
Descriptions must contain 1–50 characters after trimming. Amounts must be positive, no more than ₹1,000,000 and have at most two decimal places. Dates must be real calendar dates. Categories are Food, Travel, Study, Shopping, Bills and Other. Amounts are stored in paise. User descriptions are rendered as text. Invalid stored records are ignored. CSV fields are escaped and formula-leading text is neutralised.

## Data storage
Data is stored in this browser's localStorage. It is not synchronised between devices or browsers. Clearing browser site data may remove saved expenses.
