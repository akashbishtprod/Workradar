// Sample data for the WorkRadar prototype (mock: 6-person Payments team).
// In the real product this comes from the backend: GET /api/dashboard
window.WR_DATA = {
  people: [
    { name: 'Priya Shah', ini: 'PS', bg: '#FDE2E2', fg: '#B42318', role: 'Backend', focus: 'Payouts service launch', status: 'Blocked', k: 'red', openItems: '4 open', last: '18 min ago' },
    { name: 'Nina Kapoor', ini: 'NK', bg: '#FCE7F3', fg: '#9D174D', role: 'Full-stack', focus: 'EU checkout fix, tax export', status: 'At risk', k: 'amber', openItems: '5 open', last: '12 min ago' },
    { name: 'Arjun Mehta', ini: 'AM', bg: '#FFEFD6', fg: '#9A4A00', role: 'Backend', focus: 'Webhook retry logic', status: 'Needs review', k: 'purple', openItems: '3 open', last: '5 min ago' },
    { name: 'Leo Park', ini: 'LP', bg: '#E0F2FE', fg: '#075985', role: 'Frontend', focus: 'Refund flow UI', status: 'Blocked', k: 'red', openItems: '2 open', last: '1h ago' },
    { name: 'Rohan Das', ini: 'RD', bg: '#DCFCE7', fg: '#166534', role: 'DevOps', focus: 'Staging deploys, CI fix', status: 'On track', k: 'green', openItems: '2 open', last: '40 min ago' },
    { name: 'Sara Iyer', ini: 'SI', bg: '#F1F5F9', fg: '#334155', role: 'QA', focus: 'Refund regression tests', status: 'On track', k: 'green', openItems: '3 open', last: '25 min ago' }
  ],
  sprints: [
    { id: 'S25', name: 'Sprint 25', dates: '9 – 22 Dec', status: 'Upcoming', k: 'gray', progress: 'Planning · 0 of 21 points' },
    { id: 'S24', name: 'Sprint 24', dates: '25 Nov – 8 Dec', status: 'Current', k: 'purple', progress: '18 of 34 points done' },
    { id: 'S23', name: 'Sprint 23', dates: '11 – 24 Nov', status: 'Completed', k: 'green', progress: '29 of 32 points done · 1 carried over' },
    { id: 'S22', name: 'Sprint 22', dates: '28 Oct – 10 Nov', status: 'Completed', k: 'green', progress: '31 of 31 points done' }
  ],
  items: [
    { id: 'a1', sprint: 'S24', g: 'att', src: 'Email', where: 'Email · 8:14 AM', title: 'Acme: EU card checkout failing', sev: 'Urgent', k: 'red', owner: 'Nina Kapoor', score: '0.94', short: 'customer escalation marked urgent', why: 'A customer escalation marked urgent that mentions lost orders. It is linked to PAY-231, which Nina picked up at 9:05 AM.', detected: 'AI · urgency and revenue impact in email text', excerpt: '“Since this morning every EU card payment fails at checkout. This is costing us orders, please treat as urgent.” (Acme Corp support lead)' },
    { id: 'a2', sprint: 'S24', g: 'att', src: 'GitHub', where: 'GitHub · since 7:50 AM', title: 'CI failing on main, 3 runs', sev: 'High', k: 'amber', owner: 'Rohan Das', score: '0.88', short: 'main is red, so merges are blocked', why: 'The main branch has failed CI three times in a row, so no pull request can merge until it is fixed.', detected: 'Rule · 3 consecutive failed CI runs on main', excerpt: 'payments-api › main › test:integration failed on runs #1182, #1183 and #1184' },
    { id: 'a3', sprint: 'S23', g: 'att', src: 'Jira', where: 'Jira · PAY board', title: 'PAY-198 tax export overdue', sev: 'High', k: 'amber', owner: 'Nina Kapoor', score: '0.76', short: '2 days past its due date', why: 'The ticket passed its due date 2 days ago and is still In Progress.', detected: 'Rule · due date passed', excerpt: 'PAY-198 Tax export for Q4 · Due 29 Nov · Status: In Progress' },
    { id: 'a4', g: 'att', src: 'Slack', where: 'Slack · #design-review', title: "Sam's question on pricing copy", sev: 'Medium', k: 'gray', owner: 'Maya Rao', score: '0.61', short: 'your @mention is unanswered for 5h', why: 'You were @mentioned with a direct question 5 hours ago and have not replied.', detected: 'AI · unanswered question addressed to you', excerpt: '“@Maya can you confirm the Q1 pricing copy before I hand off to marketing?” (Sam, Design)' },
    { id: 'b1', sprint: 'S24', g: 'blk', src: 'Slack', where: 'Slack · #payments-dev', title: 'API keys from Infra', since: 'Blocked 26h', sev: 'Blocked', k: 'red', owner: 'Priya Shah', score: '0.91', why: 'Priya said she is waiting on production API keys from Infra, and nobody from Infra has replied in 18 hours. Leo is blocked on the same work.', detected: 'AI · blocker language in Slack, no reply in 18h', excerpt: '“Still waiting on the prod API keys from Infra. Can’t test payouts end to end until then.”' },
    { id: 'b2', sprint: 'S24', g: 'blk', src: 'Jira', where: 'Jira · PAY-219', title: 'Depends on PAY-204', since: 'Blocked 2d', sev: 'Blocked', k: 'red', owner: 'Leo Park', score: '0.83', why: 'PAY-219 is marked Blocked in Jira. It depends on the PAY-204 API contract, which Priya owns.', detected: 'Rule · Jira status = Blocked', excerpt: 'PAY-219 Refund flow UI · Status: Blocked · Blocked by PAY-204 API contract' },
    { id: 'b3', sprint: 'S24', g: 'blk', src: 'GitHub', where: 'GitHub · PR #482', title: 'PR #482 needs review', since: 'Waiting 31h', sev: 'Waiting on review', k: 'purple', owner: 'Arjun Mehta', score: '0.79', why: 'The pull request has been open for 31 hours with no reviewer activity.', detected: 'Rule · PR waiting for review > 24h', excerpt: 'PR #482 Webhook retry logic · opened 30 Nov 4:10 AM · 0 reviews' },
    { id: 't1', merged: true, sprint: 'S24', g: 'top', src: 'Jira', where: 'Jira · PAY-210', title: 'Payouts service launch prep', meta: 'PAY-210 · Priya Shah · due Friday, 2 people depend on it', sev: 'Blocked', k: 'red', owner: 'Priya Shah', score: '0.92', why: 'Due Friday, and two teammates depend on it. It is currently blocked on Infra API keys.', detected: 'Score · urgency 0.9 · impact 0.95 · staleness 0.7 · AI 0.9', excerpt: 'PAY-210 Payouts service launch prep · Due 4 Dec · 3 linked tickets' },
    { id: 't2', sprint: 'S24', g: 'top', src: 'Jira', where: 'Jira · PAY-231', title: 'Fix EU card checkout', meta: 'PAY-231 · Nina Kapoor · linked to the Acme escalation', sev: 'New today', k: 'amber', owner: 'Nina Kapoor', score: '0.90', why: 'Created today from the Acme Corp escalation; a customer is losing orders.', detected: 'Score · urgency 0.95 · impact 0.9 · staleness 0.2 · AI 0.95', excerpt: 'PAY-231 Fix EU card checkout · Created 9:05 AM · Priority: Highest' },
    { id: 't3', merged: true, sprint: 'S24', g: 'top', src: 'GitHub', where: 'GitHub · PR #482', title: 'Webhook retry logic', meta: 'PR #482 · Arjun Mehta · waiting 31h for review', sev: 'In review', k: 'purple', owner: 'Arjun Mehta', score: '0.81', why: 'Ready to merge once reviewed; it has waited 31 hours.', detected: 'Score · urgency 0.7 · impact 0.8 · staleness 0.9 · AI 0.8', excerpt: 'PR #482 Webhook retry logic · +412 −88 · 0 reviews' },
    { id: 't4', merged: true, sprint: 'S24', g: 'top', src: 'Jira', where: 'Jira · PAY-219', title: 'Refund flow UI', meta: 'PAY-219 · Leo Park · sprint goal item', sev: 'Blocked', k: 'red', owner: 'Leo Park', score: '0.74', why: 'A sprint goal item that is blocked by PAY-204.', detected: 'Score · urgency 0.6 · impact 0.8 · staleness 0.8 · AI 0.7', excerpt: 'PAY-219 Refund flow UI · Sprint 24 goal · Status: Blocked' },
    { id: 't5', merged: true, sprint: 'S23', g: 'top', src: 'Jira', where: 'Jira · PAY-198', title: 'Tax export', meta: 'PAY-198 · Nina Kapoor · 2 days past due', sev: 'Overdue', k: 'amber', owner: 'Nina Kapoor', score: '0.70', why: 'Two days past its due date.', detected: 'Score · urgency 0.8 · impact 0.6 · staleness 0.7 · AI 0.6', excerpt: 'PAY-198 Tax export for Q4 · Due 29 Nov' },
    { id: 't6', sprint: 'S24', g: 'top', src: 'Jira', where: 'Jira · PAY-222', title: 'Refund regression tests', meta: 'PAY-222 · Sara Iyer · 14 of 20 cases written', sev: 'On track', k: 'green', owner: 'Sara Iyer', score: '0.66', why: 'Needed before refunds can ship behind the feature flag decided today.', detected: 'Score · urgency 0.6 · impact 0.7 · staleness 0.4 · AI 0.7', excerpt: 'PAY-222 Refund regression tests · In Progress · 14/20 test cases' },
    { id: 't7', sprint: 'S24', g: 'top', src: 'GitHub', where: 'GitHub · deploys', title: 'Staging pipeline for v2.15', meta: 'PAY-226 · Rohan Das · after CI is green', sev: 'In progress', k: 'purple', owner: 'Rohan Das', score: '0.58', why: 'Next release candidate; waits on the CI fix on main.', detected: 'Score · urgency 0.5 · impact 0.6 · staleness 0.5 · AI 0.6', excerpt: 'PAY-226 Staging pipeline for v2.15 · In Progress' }
  ],
  // Quarter history (Q4 2026). In the product: Jira sprint reports + status history, GitHub PR timestamps,
  // Slack blocker messages and first-reply times (classified by the AI).
  history: {
    quarter: 'Q4 2026',
    sprints: [
      { id: 'S20', label: 'S20', dates: '30 Sep – 13 Oct', committed: 30, delivered: 26, blockers: 9, blockedHrs: 210, resolveH: 30, firstReplyH: 6.0, reviewWaitH: 14, carry: 4 },
      { id: 'S21', label: 'S21', dates: '14 – 27 Oct', committed: 32, delivered: 27, blockers: 11, blockedHrs: 260, resolveH: 34, firstReplyH: 7.0, reviewWaitH: 16, carry: 5 },
      { id: 'S22', label: 'S22', dates: '28 Oct – 10 Nov', committed: 31, delivered: 31, blockers: 7, blockedHrs: 150, resolveH: 20, firstReplyH: 4.0, reviewWaitH: 12, carry: 0 },
      { id: 'S23', label: 'S23', dates: '11 – 24 Nov', committed: 32, delivered: 29, blockers: 8, blockedHrs: 140, resolveH: 18, firstReplyH: 3.5, reviewWaitH: 13, carry: 1 },
      { id: 'S24', label: 'S24', dates: '25 Nov – 8 Dec', committed: 34, delivered: 18, blockers: 5, blockedHrs: 96, resolveH: 22, firstReplyH: 5.0, reviewWaitH: 26, carry: 0, current: true }
    ],
    // blocked hours by cause, per sprint (same order as sprints)
    causes: [
      { name: 'Other team / dependency', values: [90, 120, 60, 55, 40] },
      { name: 'Waiting on code review', values: [40, 50, 35, 40, 38] },
      { name: 'Unclear requirements', values: [50, 60, 30, 25, 8] },
      { name: 'CI / environment', values: [30, 30, 25, 20, 10] }
    ],
    // blocked hours per person, per sprint
    blockedByPerson: {
      'Priya Shah': [40, 60, 20, 25, 26], 'Nina Kapoor': [30, 40, 25, 20, 8], 'Arjun Mehta': [35, 45, 30, 35, 31],
      'Leo Park': [60, 70, 45, 40, 31], 'Rohan Das': [25, 25, 20, 12, 0], 'Sara Iyer': [20, 20, 10, 8, 0]
    },
    // quarter summary per person: delivery against their OWN commitments + friction. Never ranked against each other.
    people: {
      'Priya Shah': { done: 21, committed: 24, prs: 18, reviewsGiven: 22, reviewTurnH: 9, unblockedOthers: 3,
        wins: [['GitHub', 'Shipped idempotency keys for payouts (PR #476)'], ['Slack', 'Unblocked Leo twice on API contract questions'], ['Jira', 'Delivered 5 of 5 sprint goals she owned']],
        friction: [['Slack', 'Waited on Infra for credentials in 3 of 5 sprints (avg 22h)']],
        talking: ['Escalation path to Infra so she is not waiting a day for keys', 'Recognise her support to Leo in the team update'] },
      'Nina Kapoor': { done: 26, committed: 28, prs: 15, reviewsGiven: 12, reviewTurnH: 11, unblockedOthers: 1,
        wins: [['Email', 'Picked up the Acme EU checkout escalation within an hour'], ['Jira', 'Closed PAY-205 currency rounding bug'], ['Jira', 'Delivered 93% of the work she committed to']],
        friction: [['Jira', 'PAY-198 tax export slipped 2 days in S23 while on escalation duty']],
        talking: ['Protect focus time when she is on escalation duty', 'Decide who owns tax export follow-ups'] },
      'Arjun Mehta': { done: 17, committed: 21, prs: 20, reviewsGiven: 8, reviewTurnH: 20, unblockedOthers: 0,
        wins: [['GitHub', 'Built webhook retry logic (PR #482)'], ['GitHub', 'Merged 20 PRs this quarter']],
        friction: [['GitHub', 'His PRs wait longest for a first review (26h median in S24)'], ['GitHub', 'Gives fewer reviews than he receives (8 vs 19)']],
        talking: ['Smaller PRs to cut review wait', 'Pair him with Rohan on reviews to balance load'] },
      'Leo Park': { done: 12, committed: 17, prs: 11, reviewsGiven: 6, reviewTurnH: 14, unblockedOthers: 0,
        wins: [['Jira', 'Refund flow UI on track for the sprint goal'], ['Slack', 'Raised the PAY-204 dependency early in S24']],
        friction: [['Jira', 'Blocked in 5 of 5 sprints, mostly on backend API contracts'], ['Jira', '5 items carried over this quarter']],
        talking: ['Agree API contracts before frontend work starts', 'Is the blocked time hiding a need for support or clearer specs?'] },
      'Rohan Das': { done: 19, committed: 20, prs: 9, reviewsGiven: 25, reviewTurnH: 6, unblockedOthers: 4,
        wins: [['GitHub', 'Reviews in 6h median (team median 11h)'], ['GitHub', 'Deployed v2.14 to staging'], ['Slack', 'Unblocked 4 teammates on CI and environment issues']],
        friction: [['GitHub', 'CI on main red for 3 runs in S24']],
        talking: ['Recognise review and unblocking work, which is invisible in ticket counts', 'Root cause for flaky CI on main'] },
      'Sara Iyer': { done: 22, committed: 23, prs: 4, reviewsGiven: 10, reviewTurnH: 8, unblockedOthers: 1,
        wins: [['Jira', 'Refund regression suite: 14 of 20 cases in S24'], ['Jira', 'Delivered 22 of 23 committed items']],
        friction: [['Slack', 'Test environment downtime cost about 20h early in the quarter']],
        talking: ['Plan for the remaining 6 regression cases before refunds ship'] }
    }
  },
  activity: [
    { time: '11:20', src: 'GitHub', who: 'Arjun Mehta', what: 'merged PR #476 “Idempotency keys for payouts”', where: 'GitHub · payments-api' },
    { time: '10:45', src: 'Slack', who: 'Team', what: 'decided to ship refunds behind a feature flag', where: 'Slack · #payments-dev' },
    { time: '10:05', src: 'Jira', who: 'Nina Kapoor', what: 'closed PAY-205 “Currency rounding bug”', where: 'Jira · PAY board' },
    { time: '9:30', src: 'GitHub', who: 'Rohan Das', what: 'deployed v2.14 to staging', where: 'GitHub · deploys' },
    { time: '8:14', src: 'Email', who: 'Acme Corp', what: 'escalated an EU checkout failure', where: 'Email · support inbox' }
  ]
};
