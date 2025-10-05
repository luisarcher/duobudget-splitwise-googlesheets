# DuoBudget Splitwise Google Sheets Integration

Google Apps Script project to pull Splitwise expenses into a household finance Google Sheets template. It turns a plain spreadsheet into a lightweight personal/household finance control center with automated data ingestion, budgeting, analytics and visual insights.

Template (make a copy): https://docs.google.com/spreadsheets/d/1fkbxzx-Ly9v52pOAXFLcZdWBTIAX1y2pjgcsn98rO6g/edit?usp=sharing

> The template contains made‑up expense data so charts and gauges demonstrate behavior from day one.

## Quick Start Summary
1. Make a copy of the template
2. Add Splitwise API credentials
3. Authorize script (first run)
4. Run `Splitwise > Update`
5. Enter manual extras if needed
6. Fill monthly budgets
7. Review charts (`TOPS`, `BAR CHART`)
---

## Table of Contents
1. Intro
2. Configuration
3. Working With Expenses (Automatic & Manual)
4. Budgeting
5. Charting & Visualization
6. Customizing the Template (CellConfig)

---
## 1. Intro
I've come across plenty of personal finance templates online. Some are really good, but none quite fit what I need to manage a household.

To me, managing personal or household finances is just as important as managing a business.

Tracking expenses in a spreadsheet sounds easy, but the real challenge is **data input and consistency**. Remembering to log every expense later? Not happening. Opening Google Sheets every time? Also not happening.

When I pay for something (cash or card) it needs to be quick and simple to record, and that’s why I use Splitwise [Didn't this sound like a comercial?]. I just open the app, hit “Add expense,” enter the amount, and tick if it’s personal or not. The category usually fills itself in.

Since there are two income providers in my household, we always know who paid what and split expenses fairly based on income, while still keeping our own goals too.

This project bridges Splitwise and Google Sheets so the spreadsheet becomes the analysis & planning hub, while Splitwise remains **the capture tool**.

![Intro screenshot](docs/intro_1.png)

---
## 2. Configuration
Open the template and review the `Config` sheet.

Optional (recommended): Fill in participant names: they propagate across the workbook.

To enable automatic expense pulling:
1. Obtain your Splitwise API key from your Splitwise account settings.
2. Insert them into the `Config` sheet fields.
3. Use the custom menu: `Splitwise > Test conn`
4. You should see: `✅ Connection successful!` and detected user IDs.

![Config overview](docs/config_1.png)
![Connection success](docs/config_2.png)

Important:
- The first time you run a script Google will request authorization to access Splitwise. Approve the scopes.
- Do not manually edit the auto‑filled expense range (see section 3) if you intend to keep automation.

---
## 3. Working With Expenses
Each month sheet contains an `Expenses` table. When you choose `Splitwise > Update`, the script fetches expenses for the selected month and overwrites that table.

![Expenses auto population](docs/expenses_1.png)

Other calculated cells, summaries and charts update automatically after refresh.

### Manual Expenses
When not everything lives in Splitwise, use the `Extra expenses` table to enter those.

![Extra expenses table](docs/expenses_2.png)

**Manual entries are taken into account** for monthly and yearly calculations.

---
## 4. Budgeting
At the beginning of each month, record planned spend per category in the `Budgeting` table. This provides:
- Instant variance tracking (Think "it's just 20" or "it's just this time" often and you will be surprised!)
- Visual gauges: green when under budget, red when exceeding

![Budgeting table](docs/budgeting_1.png)

Budgeting encourages **proactive awareness** instead of reactive surprise.

---
## 5. Charting & Visualization
Monthly sheets include quick charts, but deeper insights live in the `TOPS` and `BAR CHART` sheets which aggregate categorized and classified data.
(These rely on data from `MONTHLY` sheet).

### TOPS
Displays:
- Highest spending categories
- Top expenses
- Spend by classification (e.g., Fixed vs Flexible)

![Top charts](docs/charts_1.png)

### BAR CHART
For each month:
- Left stacked bar: spend by category (color separated)
- Right stacked bar: spend by classification
- Blue line: amount sended to savings or investments (Savings table)
- Red line: expected (budget) for month
- Green line: household income
- Light purple line: linear regression trend of flexible expenses

![Bar chart insights](docs/charts_2.png)

---
## 6. Customizing the Template (CellConfig)
If you modify the layout (adding/removing rows/columns) the scripts may break because they rely on specific cell coordinates. To adapt:
1. Open the Apps Script project
2. Locate function `getCellConfig()` in `CellConfig.gs`
3. Adjust the returned mapping to match your new layout

---
Please share any bugs found or improvement ideas.

Original idea: https://github.com/bartoszkaminski/splitsheet