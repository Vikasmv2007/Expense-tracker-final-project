# Smart Expense Tracker

**[Launch the live demo ↗](https://vikas-expense-final.vercel.app/)** · [Mobile preview](docs/mobile.png) · [Run locally](#run-locally)

Smart Expense Tracker is a personal finance dashboard built for a hackathon. Track what you earn, see where it goes, and plan next month’s spending from your phone or desktop.

[![Demo dashboard showing six months of income and expenses, spending by category and recent transactions](docs/dashboard.png)](https://vikas-expense-final.vercel.app/)

## Try it in one minute

1. Open the demo. It includes six months of sample transactions and requires no account.
2. Select **Shopping** in the category list to see the purchases behind that total.
3. Add a ₹1,000 shopping expense. Open **Budgets** to see how it affects the monthly limit.
4. Refresh to reset the demo, or select **Create profile** to start your own empty INR ledger.

## Features

| View | What you can do |
| --- | --- |
| Overview | Compare six months of income and spending. Select a bar to explore a month or the month label to return to today. |
| Transactions | Add, edit and delete entries. Search notes and filter by category, payment method or transaction type. |
| Budgets | Set recurring monthly limits and spot overspending. Use the exact category name from your transactions. |
| Goals | Track savings against a target. Updating a goal leaves the cash flow calculation unchanged. |
| Bills | Track monthly due dates. **Mark paid** adds a Bank expense on the due date. Delete the entry to undo it. |

## How profiles work

**Your records stay in this browser.** The app stores each profile locally using AES-GCM encryption and a key derived from your password with PBKDF2. Your email is visible in the local storage key. Refreshing the page locks your profile.

Clearing site data removes your records. There is no password recovery, cloud backup or cross-device sync. Payment methods are labels. The app never connects to a bank or sends money.

## Import and export

In **Transactions**, choose **Export CSV** to download the filtered transactions for the selected month. Exports are plain text and exclude budgets, goals and bills. Keep them private.

Choose **Import** and select a CSV file up to 1 MB. Use positive amounts in your profile currency. The importer skips existing IDs and compares transaction details for rows without IDs. Review the counts before confirming.

```csv
Date,Category,Amount,Notes,Type,Payment
2026-03-01,Food,250,Lunch,Expense,UPI
2026-03-02,Salary,45000,March,Income,Bank
```

## Run locally

Use Node.js 22 and npm. No API keys or database setup are required.

```bash
git clone https://github.com/Vikasmv2007/Expense-tracker-final-project.git
cd Expense-tracker-final-project
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, stop the development server and run the following commands.

```bash
npm run check
npm run build
npm start
```

## Implementation and testing

The [Next.js dashboard](src/app/page.tsx) uses React and TypeScript. The [ledger](src/lib/ledger.ts) handles transaction totals and CSV processing with Papa Parse. The [profile provider](src/contexts/AuthContext.tsx) handles encryption through the Web Crypto API. Vercel hosts the public deployment.

The [browser tests](tests/review.py) cover desktop and mobile layouts, profile persistence, transaction edits, budgets, goals, bill payments and CSV round trips. With Python Playwright installed and Chromium available at `/usr/bin/chromium`, run this in a second terminal.

```bash
python tests/review.py http://localhost:3000
```

## Product research

| Reference | Design decision |
| --- | --- |
| [YNAB](https://www.ynab.com/features) | Track savings targets separately from spending reports. |
| [Goodbudget](https://goodbudget.com/) | Show category allowances and how much has been used. |
| [Monarch](https://www.monarch.com/) | Connect cash flow and category charts to a searchable ledger. |
| [Rocket Money](https://www.rocketmoney.com/) | Surface recurring subscriptions and overdue bills for review. |
| [Actual Budget](https://actualbudget.org/docs/transactions/importing/) | Preview counts and check duplicates before importing CSV files. |

Built by [Vikas M.V](https://github.com/Vikasmv2007).
