// WorkRadar — Performance page: quarter trends, insights with actions, member reviews and the management report.
// Loaded after app.js; uses the helpers app.js exposes on window.WR.
(function () {
  const WR = window.WR;
  const { esc, icon, D, srcBadge, avatar, pill, pm } = WR;
  const H = window.WR_DATA.history;

  // Reference palette (dataviz skill, light mode). Categorical in fixed order; sequential for magnitude.
  const C = { s1: '#257de0', s2: '#f47230', s3: '#00b894', s4: '#f2a600', grid: '#ECECF0', axis: '#A1A1AA', text: '#3F3F46', muted: '#71717A' };
  const SEQ = ['#F1EEFF', '#D9D1FF', '#B5A5FF', '#8A72F5', '#6247D6', '#43309E'];

  // ---- Insights the manager can act on (input metric: Insight action rate) ----
  const INSIGHTS = [
    { id: 'i1', tone: 'warn', title: 'Code review wait doubled this sprint', body: 'Median time to first review went from 13h in S23 to 26h in S24. 3 of the 5 longest blockers this sprint were PRs waiting for review, mostly Arjun’s.', evidence: 'GitHub · 23 PRs', actions: ['Set a 24h review reminder', 'Nudge reviewers in Slack'] },
    { id: 'i2', tone: 'warn', title: 'Other teams cause 43% of blocked time', body: 'Dependencies on Infra and the API team account for 365 of 856 blocked hours this quarter. Priya waited on Infra credentials in 3 of 5 sprints.', evidence: 'Slack + Jira · 18 blockers', actions: ['Draft a note to the Infra lead', 'Add to retro agenda'] },
    { id: 'i3', tone: 'warn', title: 'Leo has been blocked in every sprint', body: 'Leo was blocked in 5 of 5 sprints (246h), mostly waiting on backend API contracts. Agreeing contracts before frontend work starts would remove most of it.', evidence: 'Jira · 9 blockers', actions: ['Add to 1:1 with Leo', 'Pair Leo with Priya on contracts'] },
    { id: 'i4', tone: 'good', title: 'Blockers are resolved 35% faster than at the start of the quarter', body: 'Median time to resolve fell from 34h in S21 to 22h in S24, and first replies to blockers now come in about 5h instead of 7h.', evidence: 'Slack + Jira · 40 blockers', actions: ['Share the win with the team'] }
  ];
  const BASE = { shown: 23, acted: 9 }; // earlier this week, before this session

  const S = WR.state;
  S.acted = S.acted || {};
  S.msgCount = S.msgCount || 0;
  S.range = S.range || 'q';
  S.reportOpen = false;

  function actionRate() {
    const acted = BASE.acted + Object.keys(S.acted).length + Object.keys(S.handled).length + S.msgCount;
    const shown = BASE.shown + INSIGHTS.length;
    return { acted, shown, pct: Math.round((acted / shown) * 100) };
  }
  WR.actionRate = actionRate;

  const sprintsInRange = () => (S.range === '3' ? H.sprints.slice(-3) : H.sprints);
  const idx = () => sprintsInRange().map((s) => H.sprints.indexOf(s));

  // ---- Small chart builders (SVG strings) ----
  const fmtH = (h) => (h >= 10 ? Math.round(h) : Math.round(h * 10) / 10) + 'h';
  const niceMax = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p) * p; };

  function axes(W, H0, m, max, ticks, unit) {
    let g = '';
    for (let i = 0; i <= ticks; i++) {
      const v = (max / ticks) * i, y = H0 - m.b - ((H0 - m.t - m.b) * i) / ticks;
      g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${C.grid}" stroke-width="1"/>`;
      g += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${Math.round(v)}${unit}</text>`;
    }
    return g;
  }
  function xLabels(W, H0, m, sprints, xOf) {
    return sprints.map((s, i) => `<text x="${xOf(i)}" y="${H0 - m.b + 18}" text-anchor="middle" font-size="12" fill="${C.text}" font-weight="${s.current ? 600 : 400}">${s.label}${s.current ? ' (so far)' : ''}</text>`).join('');
  }
  function legend(items) {
    return `<div class="legend">${items.map((it) => `<span><i style="background:${it.c}${it.dash ? ';opacity:.45' : ''}"></i>${esc(it.n)}</span>`).join('')}</div>`;
  }

  function stackedBars(sprints, I, series, unit) {
    const W = 1100, H0 = 240, m = { l: 48, r: 16, t: 20, b: 30 };
    const totals = I.map((k) => series.reduce((a, s) => a + s.values[k], 0));
    const max = niceMax(Math.max(...totals) * 1.05);
    const band = (W - m.l - m.r) / sprints.length, bw = Math.min(64, band * 0.4);
    const xOf = (i) => m.l + band * i + band / 2;
    const yOf = (v) => (H0 - m.b) - ((H0 - m.t - m.b) * v) / max;
    let bars = '';
    I.forEach((k, i) => {
      let acc = 0;
      series.forEach((s, j) => {
        const v = s.values[k]; if (!v) return;
        const y1 = yOf(acc + v), y0 = yOf(acc); acc += v;
        bars += `<rect x="${xOf(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" fill="${s.c}" stroke="#fff" stroke-width="2" ${sprints[i].current ? 'fill-opacity="0.55"' : ''}><title>${sprints[i].label} · ${s.name}: ${v}${unit}</title></rect>`;
      });
      bars += `<text x="${xOf(i)}" y="${yOf(totals[i]) - 6}" text-anchor="middle" font-size="12" font-weight="600" fill="${C.text}">${totals[i]}${unit}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H0}" class="chart" role="img" aria-label="Blocked hours per sprint by cause">${axes(W, H0, m, max, 4, unit)}${bars}${xLabels(W, H0, m, sprints, xOf)}</svg>`;
  }

  function lineChart(sprints, I, series, unit, label) {
    const W = 560, H0 = 230, m = { l: 40, r: 86, t: 14, b: 30 };
    const max = niceMax(Math.max(...series.flatMap((s) => I.map((k) => s.values[k]))) * 1.1);
    const step = (W - m.l - m.r) / Math.max(1, sprints.length - 1);
    const xOf = (i) => m.l + step * i;
    const yOf = (v) => (H0 - m.b) - ((H0 - m.t - m.b) * v) / max;
    let g = '';
    series.forEach((s) => {
      const pts = I.map((k, i) => [xOf(i), yOf(s.values[k])]);
      g += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round"/>`;
      g += pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${s.c}" stroke="#fff" stroke-width="2"><title>${sprints[i].label} · ${s.name}: ${fmtH(s.values[I[i]])}</title></circle>`).join('');
      const last = pts[pts.length - 1];
      g += `<text x="${last[0] + 10}" y="${last[1] + 4}" font-size="12" font-weight="600" fill="${C.text}">${fmtH(s.values[I[I.length - 1]])}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H0}" class="chart" role="img" aria-label="${label}">${axes(W, H0, m, max, 4, unit)}${g}${xLabels(W, H0, m, sprints, xOf)}</svg>`;
  }

  function groupedBars(sprints, I) {
    const W = 560, H0 = 230, m = { l: 40, r: 12, t: 12, b: 30 };
    const max = niceMax(Math.max(...I.map((k) => H.sprints[k].committed)) * 1.1);
    const band = (W - m.l - m.r) / sprints.length, bw = Math.min(24, band * 0.28);
    const xOf = (i) => m.l + band * i + band / 2;
    const yOf = (v) => (H0 - m.b) - ((H0 - m.t - m.b) * v) / max;
    let g = '';
    I.forEach((k, i) => {
      const sp = H.sprints[k];
      const c = sp.committed, d = sp.delivered, pct = Math.round((d / c) * 100);
      g += `<rect x="${xOf(i) - bw - 1}" y="${yOf(c)}" width="${bw}" height="${(H0 - m.b) - yOf(c)}" rx="3" fill="#D4D4D8"><title>${sp.label} · committed ${c} pts</title></rect>`;
      g += `<rect x="${xOf(i) + 1}" y="${yOf(d)}" width="${bw}" height="${(H0 - m.b) - yOf(d)}" rx="3" fill="${C.s1}" ${sp.current ? 'fill-opacity="0.55"' : ''}><title>${sp.label} · delivered ${d} pts (${pct}%)</title></rect>`;
      g += `<text x="${xOf(i)}" y="${yOf(c) - 6}" text-anchor="middle" font-size="12" font-weight="600" fill="${C.text}">${sp.current ? 'in progress' : pct + '%'}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H0}" class="chart" role="img" aria-label="Committed versus delivered story points per sprint">${axes(W, H0, m, max, 4, '')}${g}${xLabels(W, H0, m, sprints, xOf)}</svg>`;
  }

  function spark(values, color) {
    const W = 84, H0 = 26, max = Math.max(...values), min = Math.min(...values);
    const pts = values.map((v, i) => [(W - 4) * (i / (values.length - 1)) + 2, H0 - 3 - ((H0 - 6) * (v - min)) / Math.max(1, max - min)]);
    return `<svg width="${W}" height="${H0}" viewBox="0 0 ${W} ${H0}" aria-hidden="true"><polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="3" fill="${color}"/></svg>`;
  }

  // ---- Page ----
  WR.renderPerformance = function (v) {
    const sp = sprintsInRange(), I = idx();
    const cur = H.sprints[H.sprints.length - 1], prev = H.sprints[H.sprints.length - 2];
    const rate = actionRate();
    const people = window.WR_DATA.people.filter((p) => (!S.picked || S.picked.includes(p.name)) && v.hit(p.name, p.role));

    const kpi = (label, val, values, delta, good, note) => `<div class="card kpi">
        <span class="kpi-label">${label}</span>
        <div class="kpi-row"><span class="kpi-value">${val}</span>${spark(values, good === null ? '#257de0' : good ? '#15803D' : '#DC2626')}</div>
        <span class="kpi-delta" style="color:${good === null ? '#52525B' : good ? '#15803D' : '#B42318'}">${good === null ? '' : good ? '▼ ' : '▲ '}${delta}</span><span class="muted small"> ${note}</span>
      </div>`;
    const by = (key) => H.sprints.map((s) => s[key]);

    const insights = INSIGHTS.map((n) => {
      const done = S.acted[n.id];
      return `<article class="insight ${n.tone}${done ? ' acted' : ''}">
        <div class="insight-top"><span class="dotc" style="background:${n.tone === 'good' ? '#22C55E' : '#F59E0B'}"></span><h3>${esc(n.title)}</h3>${done ? `<span class="acted-chip">${icon(D.check, '#067647', 12, 3)} ${esc(done)}</span>` : ''}</div>
        <p>${esc(n.body)}</p>
        <div class="insight-foot"><span class="muted small">${esc(n.evidence)}</span>
          ${done ? `<button class="link-btn" data-action="perf-undo" data-arg="${n.id}" style="margin:0">Undo</button>` : n.actions.map((a, j) => `<button class="${j === 0 ? 'btn-primary sm' : 'btn-secondary sm'}" data-action="perf-act" data-arg="${n.id}|${esc(a)}">${esc(a)}</button>`).join('')}
        </div>
      </article>`;
    }).join('');

    const heat = `<div class="heat" style="--n:${sp.length}" role="table" aria-label="Blocked hours per person per sprint">
        <div class="heat-row head" role="row"><span role="columnheader">Team member</span>${sp.map((s) => `<span role="columnheader">${s.label}${s.current ? '*' : ''}</span>`).join('')}<span role="columnheader">Quarter</span><span></span></div>
        ${people.map((p) => { const vals = H.blockedByPerson[p.name]; const tot = I.reduce((a, k) => a + vals[k], 0); return `<div class="heat-row" role="row">
          <span class="heat-name">${avatar(p, 24)}${p.name}</span>
          ${I.map((k) => { const val = vals[k]; const lvl = Math.min(5, Math.floor(val / 15)); return `<span class="heat-cell" style="background:${val ? SEQ[lvl] : '#FAFAFA'};color:${lvl >= 3 ? '#fff' : '#27272A'}" title="${p.name} · ${H.sprints[k].label}: ${val}h blocked">${val ? val + 'h' : '—'}</span>`; }).join('')}
          <span class="heat-total">${tot}h</span>
          <button class="link-btn" style="margin:0" data-action="perf-review" data-arg="${esc(p.name)}">Review →</button>
        </div>`; }).join('')}
      </div>
      <div class="heat-legend"><span class="muted small">Hours blocked</span>${SEQ.map((c, i) => `<i style="background:${c}"></i><span class="muted small">${i === 0 ? '0' : i === 5 ? '75+' : ''}</span>`).join('')}<span class="muted small" style="margin-left:auto">* sprint in progress</span></div>`;

    const causeSeries = H.causes.map((c, j) => ({ ...c, c: [C.s1, C.s2, C.s3, C.s4][j] }));
    const lineSeries = [
      { name: 'Time to resolve a blocker', values: by('resolveH'), c: C.s1 },
      { name: 'PR wait for first review', values: by('reviewWaitH'), c: C.s2 },
      { name: 'First reply to a blocker', values: by('firstReplyH'), c: C.s3 }
    ];

    return `<div class="perf">
      <div class="perf-head">
        <div><h2 class="perf-title">${H.quarter} · Payments team</h2><span class="muted">Trends from Jira, GitHub and Slack · ${sp[0].label}–${sp[sp.length - 1].label} (${sp[0].dates.split(' – ')[0]} – today)</span></div>
        <div class="row" style="gap:8px">
          <div class="seg-ctl" role="group" aria-label="Range"><button class="${S.range === 'q' ? 'on' : ''}" data-action="perf-range" data-arg="q">This quarter</button><button class="${S.range === '3' ? 'on' : ''}" data-action="perf-range" data-arg="3">Last 3 sprints</button></div>
          <button class="btn-primary" data-action="perf-report">${icon(D.doc, '#fff')}Generate report</button>
        </div>
      </div>

      <section class="card rate">
        <div class="rate-main"><span class="kpi-label">Insight action rate · this week</span><div class="kpi-row"><span class="kpi-value">${rate.pct}%</span><span class="muted">${rate.acted} of ${rate.shown} insights acted on · target 40%+</span></div>
          <div class="rate-bar"><span style="width:${Math.min(100, rate.pct)}%"></span><i style="left:40%"></i></div></div>
        <p class="muted small" style="margin:0;max-width:340px">Counts every flag you act on, such as marking it handled or messaging the owner. It shows whether WorkRadar's insights are useful.</p>
      </section>



      <section class="kpis" aria-label="Sprint over sprint">
        ${kpi('Blocked hours', cur.blockedHrs + 'h', by('blockedHrs'), `${Math.round((1 - cur.blockedHrs / prev.blockedHrs) * 100)}% vs S23`, true, '(S24 so far)')}
        ${kpi('Median time to resolve a blocker', cur.resolveH + 'h', by('resolveH'), `${cur.resolveH - prev.resolveH}h vs S23`, false, `· ${H.sprints[1].resolveH}h at S21 peak`)}
        ${kpi('PR wait for first review', cur.reviewWaitH + 'h', by('reviewWaitH'), `doubled vs S23 (${prev.reviewWaitH}h)`, false, '')}
        ${kpi('Delivered vs committed', Math.round((prev.delivered / prev.committed) * 100) + '%', H.sprints.slice(0, 4).map((s) => s.delivered / s.committed), 'last full sprint (S23)', null, '· S22 was 100%')}
      </section>

      <section class="card chart-card"><h3>Blocked hours by cause</h3><span class="muted small">Total hours the team was blocked each sprint, and why. Lower is better.</span>${stackedBars(sp, I, causeSeries, 'h')}${legend(causeSeries.map((s) => ({ n: s.name, c: s.c })))}</section>
      <section class="card chart-card"><h3>Who keeps getting stuck</h3><span class="muted small">Hours each person was blocked per sprint. Click Review for their quarter.</span>${heat}</section>
    </div>`;
  };

  // ---- Member quarter review (drawer) ----
  WR.renderReview = function (name) {
    const p = pm[name], q = H.people[name];
    if (!p || !q) return '';
    const vals = H.blockedByPerson[name], max = Math.max(60, ...vals);
    const pct = Math.round((q.done / q.committed) * 100);
    return `<div style="display:flex;gap:12px;align-items:center">${avatar(p, 48)}<div style="display:flex;flex-direction:column;gap:2px"><h2>${p.name}</h2><span class="muted">${p.role} · ${H.quarter} review</span></div></div>
      <div class="review-stats">
        <div><span class="kpi-label">Delivered vs own commitments</span><span class="kpi-value sm">${q.done} of ${q.committed}</span><div class="rate-bar"><span style="width:${pct}%"></span></div><span class="muted small">${pct}%</span></div>
        <div><span class="kpi-label">Blocked this quarter</span><span class="kpi-value sm">${vals.reduce((a, b) => a + b, 0)}h</span>
          <div class="mini-bars">${vals.map((x, i) => `<span title="${H.sprints[i].label}: ${x}h" style="height:${Math.max(2, (x / max) * 36)}px;background:${H.sprints[i].current ? '#B5A5FF' : '#6247D6'}"></span>`).join('')}</div><span class="muted small">S20 → S24</span></div>
        <div><span class="kpi-label">PRs merged</span><span class="kpi-value sm">${q.prs}</span><span class="muted small">GitHub</span></div>
        <div><span class="kpi-label">Reviews given</span><span class="kpi-value sm">${q.reviewsGiven}</span><span class="muted small">${q.reviewTurnH}h median turnaround</span></div>
      </div>
      <div class="review-list"><span class="small muted" style="font-weight:600">Highlights</span>${q.wins.map(([s, t]) => `<div>${srcBadge(s)}<span>${esc(t)}</span></div>`).join('')}</div>
      <div class="review-list"><span class="small muted" style="font-weight:600">Where they got stuck</span>${q.friction.map(([s, t]) => `<div>${srcBadge(s)}<span>${esc(t)}</span></div>`).join('')}</div>
      <div class="why"><span class="label">Suggested 1:1 talking points (AI draft)</span>${q.talking.map((t) => `<span>• ${esc(t)}</span>`).join('')}<span class="small" style="color:#52525B">Generated from Jira, GitHub and Slack. Check it and add your own judgement before any review discussion.</span></div>
      <div class="row" style="gap:8px"><button class="btn-primary lg" data-action="perf-report-person" data-arg="${esc(name)}">Add to quarterly report</button><button class="btn-secondary lg" data-action="message" data-arg="${esc(name)}">Message ${p.name.split(' ')[0]}</button></div>`;
  };

  // ---- Management review report ----
  function reportText() {
    const s = H.sprints, cur = s[s.length - 1], prev = s[s.length - 2];
    const full = s.filter((x) => !x.current);
    const delivered = full.reduce((a, x) => a + x.delivered, 0), committed = full.reduce((a, x) => a + x.committed, 0);
    const totalBlocked = s.reduce((a, x) => a + x.blockedHrs, 0);
    const causeTotals = H.causes.map((c) => ({ n: c.name, h: c.values.reduce((a, b) => a + b, 0) })).sort((a, b) => b.h - a.h);
    const acted = INSIGHTS.filter((n) => S.acted[n.id]).map((n) => `- ${n.title}: ${S.acted[n.id]}`);
    const ppl = (S.reportPeople && S.reportPeople.length ? S.reportPeople : Object.keys(H.people));
    const rate = actionRate();
    return `# Payments team — ${H.quarter} management review
_Prepared with WorkRadar from Jira, GitHub and Slack · Sprints S20–S24 (S24 in progress)_

## Summary
- **Delivery:** ${delivered} of ${committed} committed story points delivered across S20–S23 (${Math.round((delivered / committed) * 100)}%). S22 hit 100%.
- **Blockers:** ${totalBlocked} blocked hours this quarter, down from a peak of ${s[1].blockedHrs}h in S21 to ${prev.blockedHrs}h in S23 (${cur.blockedHrs}h so far in S24).
- **Speed:** median time to resolve a blocker fell from ${s[1].resolveH}h (S21) to ${cur.resolveH}h; first reply to a blocker from ${s[1].firstReplyH}h to ${cur.firstReplyH}h.
- **Watch:** PR wait for first review doubled in S24 (${prev.reviewWaitH}h → ${cur.reviewWaitH}h).

## Where time was lost
${causeTotals.map((c) => `- ${c.n}: ${c.h}h (${Math.round((c.h / totalBlocked) * 100)}%)`).join('\n')}

## Actions taken
${acted.length ? acted.join('\n') : '- None recorded yet in WorkRadar this quarter.'}
- Insight action rate this week: ${rate.pct}% (${rate.acted} of ${rate.shown}; target 40%+).

## Team members
${ppl.map((n) => { const q = H.people[n], b = H.blockedByPerson[n].reduce((a, x) => a + x, 0); return `### ${n}
- Delivered ${q.done} of ${q.committed} committed items (${Math.round((q.done / q.committed) * 100)}%) · ${q.prs} PRs merged · ${q.reviewsGiven} reviews given
- Highlights: ${q.wins.map((w) => w[1]).join('; ')}
- Blocked ${b}h this quarter: ${q.friction.map((w) => w[1]).join('; ')}`; }).join('\n\n')}

## Next quarter focus
- Agree a 24h code review expectation and track it weekly.
- Agree an escalation path with Infra for credentials and environment requests.
- Lock API contracts before frontend work starts.

_Individual sections are drafts generated from tool data. Review them before sharing; they don't capture everything a person contributes._`;
  }
  WR.renderReport = function () {
    if (!S.reportOpen) return '';
    const text = reportText();
    const html = esc(text).replace(/^### (.*)$/gm, '<h4>$1</h4>').replace(/^## (.*)$/gm, '<h3>$1</h3>').replace(/^# (.*)$/gm, '<h2>$1</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/^_(.*)_$/gm, '<p class="muted small">$1</p>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/\n\n/g, '\n');
    return `<div class="overlay" data-action="perf-report-close"></div>
      <section class="report" role="dialog" aria-modal="true" aria-label="Quarterly report">
        <div class="report-head"><span style="font-weight:600;flex:1">Quarterly report · draft</span>
          <button class="btn-secondary sm" data-action="perf-copy">Copy</button><button class="btn-secondary sm" data-action="perf-download">Download .md</button><button class="icon-btn" data-action="perf-report-close" aria-label="Close report">${icon(D.close)}</button></div>
        <div class="report-body">${html.split('\n').map((l) => (/^<(h\d|li|p)/.test(l) ? l : l ? `<p>${l}</p>` : '')).join('')}</div>
      </section>`;
  };

  // ---- Events ----
  WR.onAction = function (a, arg) {
    if (a === 'perf-act') { const [id, label] = arg.split('|'); S.acted[id] = label; WR.render(); WR.flash(`Done: ${label}. Insight action rate is now ${actionRate().pct}%`); return true; }
    if (a === 'perf-undo') { delete S.acted[arg]; WR.render(); return true; }
    if (a === 'perf-range') { S.range = arg; WR.render(); return true; }
    if (a === 'perf-review') { S.sel = { t: 'r', name: arg }; WR.render(); return true; }
    if (a === 'perf-report') { S.reportPeople = null; S.reportOpen = true; WR.render(); return true; }
    if (a === 'perf-report-person') { S.reportPeople = [arg]; S.sel = null; S.reportOpen = true; WR.render(); return true; }
    if (a === 'perf-report-close') { S.reportOpen = false; WR.render(); return true; }
    if (a === 'perf-copy') { navigator.clipboard.writeText(reportText()).then(() => WR.flash('Report copied. Paste it into your doc or email'), () => WR.flash('Copy failed; use Download instead')); return true; }
    if (a === 'perf-download') { const blob = new Blob([reportText()], { type: 'text/markdown' }); const u = URL.createObjectURL(blob); const el = document.createElement('a'); el.href = u; el.download = `payments-team-${H.quarter.replace(' ', '-').toLowerCase()}-review.md`; el.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); WR.flash('Report downloaded'); return true; }
    return false;
  };

  WR.render();
})();
