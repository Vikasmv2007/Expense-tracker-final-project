# Smart Expense Tracker

[Open the live app](https://vikas-expense-final.vercel.app)

Plan spending, track income and see which categories drive your monthly expenses. Explore the built-in demo or choose **Create profile** to start with an empty INR ledger.

## Using the tracker

- **Overview** compares six months of income and expenses. Select a bar to change months or a category to open matching transactions. The month label returns to today.
- **Transactions** supports manual income and expenses, custom categories, payment labels, search, filters, edits and deletion. Select a row to edit it.
- **Budgets** compares monthly category limits with recorded expenses. Match the category spelling exactly. Changes to limits apply across months.
- **Goals** tracks manually entered savings against targets. Update the saved amount separately to avoid double counting.
- **Bills** repeats reminders monthly. Marking a bill paid records a Bank expense on its due date. Short months use the last available day. Delete that transaction to undo the payment record. The app never initiates payments.

## Data and privacy

Demo changes disappear on refresh. Personal profiles stay in the current browser on this origin. The email serves as a local identifier and appears in the storage key. The profile uses Web Crypto AES-GCM with a PBKDF2-derived key. Reloading locks the profile. There is no cloud backup, password recovery, automatic bank sync or cross-device login. Clearing site data removes the records. Older USD profiles keep USD.

**Export CSV** downloads the current filtered month as plain text. Keep exports private. CSV covers transactions only. Import uses positive amounts in the profile currency. Rows with existing IDs are skipped. Rows without IDs are checked against transaction details. Review duplicates before importing repeated purchases.

```csv
Date,Category,Amount,Notes,Type,Payment
2026-03-01,Food,250,Lunch,Expense,UPI
2026-03-02,Salary,45000,March,Income,Bank
```

## Development

Use Node.js 22 and npm. Run `npm ci` followed by `npm run dev`. For production run `npm run check`, `npm run build`, then `npm start`. No environment variables are required.

The browser suite requires Python Playwright and Chromium at /usr/bin/chromium. Run `python tests/review.py http://localhost:3000` against a running build.

## Product research

| Reference | Design decision |
| --- | --- |
| [YNAB](https://www.ynab.com/features) | Track savings targets separately from spending reports. |
| [Goodbudget](https://goodbudget.com/) | Show category allowances and how much has been used. |
| [Monarch](https://www.monarch.com/) | Connect cash flow and category charts to a searchable ledger. |
| [Rocket Money](https://www.rocketmoney.com/) | Surface recurring subscriptions and overdue bills for review. |
| [Actual Budget](https://actualbudget.org/docs/transactions/importing/) | Preview counts and check duplicates before importing CSV files. |
