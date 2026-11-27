# Job Cost Dashboard (demo)

A demo of the kind of single-view job-cost and job-status dashboard a construction PM can build on top of
Procore and project email. **Every project, firm, person and number in it is fictional.** It does not
contain, and was not built from, any real project data.

## What it shows

- **Summary KPIs:** original budget, committed, forecast at completion, contingency remaining
- **Cost:** budget vs committed vs forecast by cost division, general-conditions burn curve against a budget cap, and a spend-pace gauge
- **Change order pipeline:** pending, approved and rejected potential change orders with amounts and days open
- **Open RFIs and submittals:** ball in court, age, and overdue flags
- **Procore and email sync feed:** recent activity, flagging items that arrived by email but are not in Procore yet
- **AI draft panel:** a sample AI-drafted RFI and PCO, clearly marked as a draft that needs PM review

## Run it

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # outputs dist/
npm run preview  # serves the production build on :5174
```

Stack: Vite, React, Recharts. Light and dark themes (follows system, with a toggle). All data lives in
`src/data.js`.
