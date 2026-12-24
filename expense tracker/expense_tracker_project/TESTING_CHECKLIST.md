# Manual Testing Checklist

Run these checks in your browser and record the actual result. Do not mark a test passed until you have performed it.

- [ ] Add a normal expense; confirm row and total.
- [ ] Reject blank and spaces-only descriptions.
- [ ] Test description lengths 50 and 51.
- [ ] Reject `abc`, `0`, `-5`, `12.345`, `1e3`, `1,000`.
- [ ] Accept `12.5` and `1000000`.
- [ ] Confirm ₹0.10 + ₹0.20 = ₹0.30.
- [ ] Reject date `2026-02-30`.
- [ ] Confirm HTML-looking description displays literally.
- [ ] Confirm newest date and same-date ordering.
- [ ] Confirm Cancel and OK behaviour for Delete.
- [ ] Refresh and confirm persistence.
- [ ] Test damaged localStorage data in browser developer tools.
- [ ] Add two months and verify filter affects list, summary and chart.
- [ ] Delete the last expense in selected month and verify filter reset.
- [ ] Export descriptions with commas, quotes and line breaks.
- [ ] Export a description starting with `=`.
- [ ] Confirm empty export message and no download.
- [ ] Resize browser to phone width and check for overflow.

## Chart calculation check
The chart-height calculation is `category total / largest category total × plot height`. The largest category should therefore have a bar equal to the available plot height. Compare the computed values in the browser console if needed.
