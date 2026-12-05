# WorkRadar — clickable prototype (MVP v1)

A manager dashboard that pulls Slack, Jira, GitHub and email signals into one view:
top work, what happened today, what needs attention, and who is blocked.
All data is sample data for a 6-person Payments team (`data.js`).

## Run on localhost

You need Node.js (any recent version). No install step, no dependencies.

```bash
cd workradar-prototype
npm start            # or: node server.js
```

It opens **http://localhost:5173** in your browser. Press `Ctrl+C` to stop.
Use another port with `PORT=3000 npm start`.

No Node? Python works too: `python3 -m http.server 5173`, then open http://localhost:5173.

## Things to try

- Switch views in the sidebar: Dashboard, Blockers, Activity, Team.
- Click any card or row to see why it was flagged, the original message, and actions.
- Mark an item as handled: counts update and "Done today" goes up.
- Click a person to see their status, flagged items and today's activity.
- Search filters people, tickets and activity.
- Refresh analysis updates the "Last update" time. Esc closes the side panel.

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell |
| `styles.css` | Visual styles |
| `data.js` | Sample data (replace with `GET /api/dashboard` later) |
| `app.js` | Rendering and interactions, plain JavaScript |
| `server.js` | Tiny static server for localhost |
