// WorkRadar prototype — plain JavaScript, no build step.
(function () {
  const DATA = window.WR_DATA;
  const D = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    alert: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4M12 16h.01',
    activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    flag: 'M4 22V4M4 4h13l-2 4 2 4H4',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
    check: 'M20 6 9 17l-5-5',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5',
    refresh: 'M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6',
    sparkle: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z',
    arrow: 'M7 17 17 7M8 7h9v9',
    filter: 'M3 6h18M7 12h10M10 18h4',
    chevron: 'm6 9 6 6 6-6',
    message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    send: 'M5 12h14M13 6l6 6-6 6',
    close: 'M18 6 6 18M6 6l12 12',
    trend: 'M3 3v18h18M7 15l4-4 3 3 6-7',
    doc: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
    expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
    shrink: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
    history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
    newchat: 'M3 12a9 9 0 0 1 15.4-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.4 6.4L3 16M3 21v-5h5',
    sprint: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'
  };
  const SRC = {
    Slack: { c: '#7C3AED', d: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18' },
    Jira: { c: '#2563EB', d: 'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z' },
    GitHub: { c: '#27272A', d: 'm16 18 6-6-6-6M8 6l-6 6 6 6' },
    Email: { c: '#EA8A00', d: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l9 6 9-6' }
  };
  const K = { red: ['#FEE4E2', '#B42318'], amber: ['#FDEBC8', '#8A4B00'], purple: ['#FFF1DC', '#B45309'], green: ['#DCFAE6', '#067647'], gray: ['#F4F4F5', '#3F3F46'] };
  const pm = {}; DATA.people.forEach((p) => { pm[p.name] = p; });

  const WR_N8N_URL = 'https://akashbisht81.app.n8n.cloud/webhook/workradar-refresh';
  function nextShiftRun(from) {
    for (let d = 0; d < 8; d++) {
      const day = new Date(from); day.setDate(from.getDate() + d);
      const wd = day.getDay(); if (wd === 0 || wd === 6) continue;
      for (const [h, m] of [[9, 30], [17, 30]]) { const t = new Date(day); t.setHours(h, m, 0, 0); if (t > from) return t; }
    }
    return from;
  }
  const state = { view: 'dashboard', q: '', handled: {}, sel: null, updated: '9:42 AM', next: (function(){ return nextShiftRun(new Date()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); })(), busy: false, toast: '', picked: null, teamMenu: false, sprint: 'S24', sprintMenu: false,
    chatOpen: false, chatFull: false, chat: [], chatDraft: '', thinking: false, chatView: 'chat',
    // Past conversations. Sample ones keep only their questions; answers are rebuilt from current data when reopened.
    history: [
      { id: 'h2', title: 'What happened today?', when: 'Yesterday · 6:10 PM', qs: ['What happened today?', "What's Arjun working on?"] },
      { id: 'h1', title: "Who's blocked right now?", when: 'Tue · 10:05 AM', qs: ["Who's blocked right now?", 'What needs my attention first?'] }
    ] };
  let toastTimer;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (d, color = '#52525B', size = 16, sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const srcBadge = (src, lg) => `<span class="src${lg ? ' lg' : ''}" style="background:${SRC[src].c}">${icon(SRC[src].d, '#fff', lg ? 14 : 12, 2.2)}</span>`;
  const pill = (label, k) => `<span class="pill" style="background:${K[k][0]};color:${K[k][1]}">${esc(label)}</span>`;
  const avatar = (p, size) => `<span class="avatar" style="width:${size}px;height:${size}px;background:${p.bg};color:${p.fg};font-size:${size > 40 ? 16 : size > 32 ? 14 : 12}px">${p.ini}</span>`;

  function set(patch) { Object.assign(state, patch); render(); }
  function flash(msg) { clearTimeout(toastTimer); set({ toast: msg }); toastTimer = setTimeout(() => set({ toast: '' }), 2600); }

  function derive() {
    const q = state.q.trim().toLowerCase();
    const hit = (...xs) => !q || xs.join(' ').toLowerCase().includes(q);
    const inTeam = (name) => !state.picked || state.picked.includes(name);
    const all = DATA.items.filter((i) => !state.handled[i.id]);
    const inSprint = (i) => state.sprint === 'all' || !i.sprint || i.sprint === state.sprint;
    const live = all.filter((i) => inTeam(i.owner) && inSprint(i));
    return {
      all, live, hit,
      att: live.filter((i) => i.g === 'att' && hit(i.title, i.owner, i.src)),
      top: live.filter((i) => i.g === 'top' && hit(i.title, i.meta)),
      blk: live.filter((i) => i.g === 'blk' && hit(i.title, i.owner)),
      blkAll: live.filter((i) => i.g === 'blk'),
      team: DATA.people.filter((p) => inTeam(p.name) && hit(p.name, p.focus, p.role)),
      acts: DATA.activity.filter((a) => inTeam(a.who) && hit(a.who, a.what)),
      handledCount: Object.keys(state.handled).length
    };
  }

  function renderSidebar(v) {
    const nav = [['dashboard', 'Dashboard', D.home], ['performance', 'Performance', D.trend], ['messages', 'Messages', D.message], ['team', 'Team', D.users]];
    return `<nav class="sidebar" aria-label="Main">
      <div class="logo"><svg class="logo-mark" width="34" height="20" viewBox="-1 -1 55 32" fill="none" aria-hidden="true"><defs><linearGradient id="wr-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB800"/><stop offset="1" stop-color="#FF7A00"/></linearGradient><linearGradient id="wr-g2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FF5A00"/><stop offset="1" stop-color="#FF4D00"/></linearGradient><linearGradient id="wr-g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A00"/><stop offset="1" stop-color="#FF6A00"/></linearGradient><linearGradient id="wr-g4" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FF6200"/><stop offset="1" stop-color="#FF3D12"/></linearGradient></defs><g stroke-width="10" stroke-linecap="round"><path d="M5 5 16 24.5" stroke="url(#wr-g1)"/><path d="M28.5 7.5 37.5 24.5" stroke="url(#wr-g3)"/><path d="M16 24.5 28.5 7.5" stroke="url(#wr-g2)" opacity="0.95"/><path d="M37.5 24.5 48.5 5" stroke="url(#wr-g4)" opacity="0.95"/></g></svg><span class="logo-word">WorkRadar</span></div>
      <button class="workspace" data-action="soon"><span class="avatar" style="width:32px;height:32px;background:#FFEFD6;color:#9A4A00;font-size:12px">MR</span><span class="ws-text"><b>Payments team</b><span>Maya Rao</span></span>${icon('M9 18l6-6-6-6', '#71717A', 16)}</button>
      <button class="create-btn" data-action="ask-open"><span class="ai-orb sm" ${window.WR_ORB ? 'data-orb="1"' : ''} aria-hidden="true">${window.WR_ORB ? WR_ORB() : ''}</span>Ask WorkRadar</button>
      <span class="section-label">WORKSPACE</span>
      ${nav.map(([id, label, d]) => `<button class="nav-btn${state.view === id ? ' active' : ''}" data-action="view" data-arg="${id}" ${state.view === id ? 'aria-current="page"' : ''}>${icon(d)}<span class="grow">${label}</span>${id === 'messages' && window.WR && WR.unreadTotal && WR.unreadTotal() ? `<span class="count unread-count">${WR.unreadTotal()}</span>` : ''}</button>`).join('')}
      <div class="divider"></div>
      <span class="section-label">CONNECTORS</span>
      ${Object.keys(SRC).map((s) => `<div class="source-row">${srcBadge(s)}<span class="name">${s}</span><span class="synced">Synced</span></div>`).join('')}
      <div class="spacer"></div>
      <button class="nav-btn" data-action="soon">Invite team</button>
      <button class="nav-btn" data-action="soon">Settings</button>
    </nav>`;
  }

  function renderStats(v) {
    const stats = [
      ["Who's blocked", v.blkAll.length, 'People blocked', '▲ 1 vs yesterday', '#DC2626', '#EF4444', D.alert, 'blockers'],
      ['Needs attention', v.live.filter((i) => i.g === 'att').length, 'Items to review', '▲ 2 vs yesterday', '#DC2626', '#F59E0B', D.flag, 'blockers'],
      ['Top work today', v.live.filter((i) => i.g === 'top').length, 'Ranked by priority', '2 due this week', '#71717A', '#FF9A1F', D.target, 'dashboard'],
      ['Done today', 5 + v.handledCount, 'Updates shipped', `▲ ${2 + v.handledCount} vs yesterday`, '#15803D', '#22C55E', D.check, 'activity']
    ];
    return `<section class="stats" aria-label="Summary">${stats.map(([label, value, cap, delta, dc, c, d, go]) => `
      <button class="card stat clickable" data-action="view" data-arg="${go}">
        <div class="stat-head"><span class="icon-box" style="background:${c}">${icon(d, '#fff', 16, 2.2)}</span>${label}</div>
        <div class="stat-body"><span class="stat-value">${value}</span><div class="stat-meta"><span class="muted">${cap}</span><span style="font-weight:500;color:${dc}">${delta}</span></div></div>
      </button>`).join('')}</section>`;
  }

  function renderAttention(v) {
    return `<section aria-labelledby="att-h">
      <div class="section-head"><h2 id="att-h">Needs attention</h2><span class="muted" style="font-size:13px">Ranked by urgency score · click a card for details</span></div>
      ${v.att.length ? '' : '<p class="card empty" style="margin-top:12px">Nothing needs your attention right now.</p>'}
      <div class="att-grid">${v.att.map((a) => `
        <button class="card att clickable" data-action="item" data-arg="${a.id}">
          <div class="att-head"><div class="att-title">${srcBadge(a.src)}${esc(a.title)}</div><span class="muted" style="line-height:18px">Why flagged: ${esc(a.short)}</span></div>
          <div class="kv">
            <div><span class="k">Severity:</span><span style="font-weight:600;color:${K[a.k][1]}">${a.sev}</span></div>
            <div><span class="k">Owner:</span><span>${esc(a.owner)}</span></div>
            <div><span class="k">Source:</span><span>${esc(a.where)}</span></div>
            <div><span class="k">Score:</span><span>${a.score}</span></div>
          </div>
        </button>`).join('')}</div>
    </section>`;
  }

  function renderTop(v) {
    return `<section class="card panel wide" aria-labelledby="top-h">
      <div class="panel-head"><span class="icon-box" style="background:#FF9A1F">${icon(D.target, '#fff', 16, 2.2)}</span><div><h2 id="top-h">Top work today</h2><span class="muted small">Ranked by priority score: urgency, impact, staleness, AI</span></div></div>
      <div class="list">${v.top.map((t, i) => {
        const on = Math.round(parseFloat(t.score) * 10);
        return `<button class="list-row clickable" data-action="item" data-arg="${t.id}">
          <span class="rank">${i + 1}</span>
          <span class="grow-col"><span style="font-weight:600">${esc(t.title)}</span><span class="muted small">${esc(t.meta)}</span></span>
          ${pill(t.sev, t.k)}
          <span class="segs" aria-hidden="true">${Array.from({ length: 10 }, (_, j) => `<span class="seg" style="background:${j < on ? '#FF9A1F' : '#E4E4E7'}"></span>`).join('')}</span>
          <span style="font-size:13px;font-weight:600;width:32px">${t.score}</span>
        </button>`;
      }).join('') || '<p class="empty">No matching work items.</p>'}</div>
    </section>`;
  }

  function renderBlocked(v) {
    const insight = v.live.find((i) => i.id === 'b1') && v.live.find((i) => i.id === 'b2');
    return `<section class="card panel narrow" aria-labelledby="blk-h">
      <div class="panel-head"><span class="icon-box" style="background:#EF4444">${icon(D.alert, '#fff', 16, 2.2)}</span><div><h2 id="blk-h">Who's blocked</h2><span class="muted small">${v.blkAll.length} ${v.blkAll.length === 1 ? 'person' : 'people'} · click a name for their view</span></div></div>
      ${v.blk.map((b) => { const p = pm[b.owner]; return `<div class="blk-row">
        <button class="avatar" style="width:40px;height:40px;background:${p.bg};color:${p.fg};font-size:14px" data-action="person" data-arg="${esc(b.owner)}" aria-label="Open ${esc(b.owner)}">${p.ini}</button>
        <div class="grow-col"><span style="font-weight:600">${esc(b.owner)}</span><span class="muted" style="font-size:13px">${b.since} • <span style="font-weight:500;color:#B42318">${esc(b.title)}</span></span></div>
        <button class="icon-btn" data-action="item" data-arg="${b.id}" aria-label="Details for ${esc(b.owner)}'s blocker">${icon(D.arrow)}</button>
      </div>`; }).join('')}
      ${v.blk.length ? '' : '<p class="empty" style="color:#15803D;font-weight:500">Nobody is blocked. Nice.</p>'}
      ${insight ? '<p class="insight">2 of 3 blockers trace back to the Infra API keys. Unblocking Priya also unblocks Leo.</p>' : ''}
    </section>`;
  }

  function renderTeam(v) {
    return `<section class="card panel wide" aria-labelledby="team-h">
      <div class="panel-head"><div><h2 id="team-h">Team</h2><span class="muted small">Select a person for their full view</span></div></div>
      <div class="table-scroll"><div class="table">
        <div class="thead"><span class="c-person">Person</span><span style="flex:1">Working on</span><span class="c-status">Status</span><span class="c-open">Open</span><span class="c-last">Last active</span></div>
        ${v.team.map((p) => `<button class="trow clickable" data-action="person" data-arg="${esc(p.name)}">
          <span class="c-person">${avatar(p, 32)}<span style="display:flex;flex-direction:column"><span style="font-size:14px;font-weight:600">${p.name}</span><span class="muted small">${p.role}</span></span></span>
          <span style="flex:1;color:#3F3F46">${esc(p.focus)}</span>
          <span class="c-status">${pill(p.status, p.k)}</span>
          <span class="c-open" style="color:#3F3F46">${p.openItems}</span>
          <span class="c-last muted">${p.last}</span>
        </button>`).join('')}
      </div></div>
    </section>`;
  }

  function renderActivity(v) {
    return `<section class="card panel narrow" aria-labelledby="act-h">
      <div class="panel-head"><div><h2 id="act-h">What happened today</h2><span class="muted small">Merged, closed, decided and escalated</span></div></div>
      <div style="padding:0 20px 8px">${v.acts.map((a) => `<div class="act"><span class="act-time">${a.time}</span>${srcBadge(a.src)}<span style="flex:1;display:flex;flex-direction:column;gap:2px"><span><b style="font-weight:600">${esc(a.who)}</b> ${esc(a.what)}</span><span class="muted small">${esc(a.where)}</span></span></div>`).join('')}</div>
    </section>`;
  }

  function renderDrawer(v) {
    const sel = state.sel;
    if (!sel) return '';
    let body = '', kind = '';
    if (sel.t === 'i') {
      const d = v.all.find((i) => i.id === sel.id);
      if (!d) return '';
      kind = d.g === 'blk' ? 'Blocker' : d.g === 'top' ? 'Top work item' : 'Needs attention';
      body = `<div style="display:flex;gap:10px;align-items:center">${srcBadge(d.src, true)}<span style="font-weight:500;color:#3F3F46">${esc(d.where)}</span></div>
        <h2>${esc(d.title)}</h2>
        <span>${pill(d.sev, d.k)}</span>
        <div class="why"><span class="label">Why WorkRadar flagged this</span><span>${esc(d.why)}</span><span class="small" style="color:#52525B">Detected by: ${esc(d.detected)}</span></div>
        <div style="display:flex;flex-direction:column;gap:6px"><span class="small muted" style="font-weight:600">Original source</span><blockquote>${esc(d.excerpt)}</blockquote></div>
        <div class="kv" style="padding:0;font-size:13px"><div><span class="k">Owner</span>${pm[d.owner] ? `<button class="cite" style="font-size:13px" data-action="person" data-arg="${esc(d.owner)}">${esc(d.owner)}</button>` : `<span>${esc(d.owner)}</span>`}</div><div><span class="k">Priority score</span><span>${d.score}</span></div></div>
        <div class="row" style="gap:8px"><button class="btn-primary lg" data-action="handle" data-arg="${d.id}">Mark as handled</button><button class="btn-secondary lg" data-action="message-item" data-arg="${d.id}">Message owner</button><a href="#" data-action="soon" style="padding:0 8px;font-weight:500">Open in ${d.src} ↗</a></div>`;
    } else if (sel.t === 'r') {
      kind = 'Quarter review';
      body = window.WR && WR.renderReview ? WR.renderReview(sel.name) : '';
      if (!body) return '';
    } else {
      const p = pm[sel.name];
      if (!p) return '';
      kind = 'Person';
      const items = v.all.filter((i) => i.owner === p.name && i.g !== 'top');
      const acts = DATA.activity.filter((a) => a.who === p.name);
      body = `<div style="display:flex;gap:12px;align-items:center">${avatar(p, 48)}<div style="display:flex;flex-direction:column;gap:2px"><h2>${p.name}</h2><span class="muted">${p.role} · last active ${p.last}</span></div></div>
        <span>${pill(p.status, p.k)}</span>
        <div style="display:flex;flex-direction:column;gap:4px"><span class="small muted" style="font-weight:600">Working on</span><span>${esc(p.focus)} · ${p.openItems}</span></div>
        <div style="display:flex;flex-direction:column;gap:8px"><span class="small muted" style="font-weight:600">Flagged items</span>
          ${items.map((i) => `<button class="mini-item clickable" data-action="item" data-arg="${i.id}">${srcBadge(i.src)}<span style="flex:1;font-weight:500">${esc(i.title)}</span><span class="small" style="font-weight:600;color:${K[i.k][1]}">${i.sev}</span></button>`).join('') || '<span style="color:#15803D;font-weight:500">Nothing flagged. On track.</span>'}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px"><span class="small muted" style="font-weight:600">Today</span>
          ${acts.map((a) => `<span style="font-size:13px"><span class="muted">${a.time}</span> · ${esc(a.what)}</span>`).join('') || '<span class="muted" style="font-size:13px">No recorded activity yet today.</span>'}
        </div>
        <button class="btn-secondary lg" style="align-self:flex-start" data-action="message" data-arg="${esc(p.name)}">Message ${p.name.split(' ')[0]}</button>`;
    }
    return `<div class="overlay" data-action="close"></div>
      <aside class="drawer${sel.t === 'r' ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${kind} details">
        <div style="display:flex;justify-content:space-between;align-items:center"><span class="kind">${kind}</span><button class="icon-btn" data-action="close" aria-label="Close">✕</button></div>
        ${body}
      </aside>`;
  }

  // ---- Status board: 3 columns ----
  function renderBoard(v) {
    const flagged = [...v.blk, ...v.att].sort((a, b) => parseFloat(b.score) - parseFloat(a.score));
    const prog = v.top.filter((t) => !t.merged);
    const handledItems = DATA.items.filter((i) => state.handled[i.id] && (!state.picked || state.picked.includes(i.owner)));
    const done = [...handledItems.map((i) => ({ time: 'Just now', who: 'You', what: 'handled “' + i.title + '”', where: i.where, src: i.src, id: i.id })), ...v.acts];
    const exp = state.expand || {};
    const first = (name) => (name === 'Maya Rao' ? 'You' : name.split(' ')[0]);
    const who = (name) => { const p = pm[name] || { ini: 'MR', bg: '#FFEFD6', fg: '#9A4A00' }; return avatar(p, 22); };
    const rowsOf = (list, key, max) => (exp[key] ? list : list.slice(0, max));
    const more = (list, key, max) => list.length > max ? `<button class="w-foot" data-action="expand" data-arg="${key}">${exp[key] ? 'Show less' : 'View all ' + list.length}${icon(exp[key] ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6', '#52525B', 14)}</button>` : '';
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    const status = (label, k) => `<span class="st" style="color:${K[k][1]}"><i style="background:${K[k][1]}"></i>${esc(label)}</span>`;
    const srcTxt = (src) => `<span class="src-ico">${icon(SRC[src].d, '#A1A1AA', 12, 2)}</span>`;
    const flagRows = rowsOf(flagged, 'flag', 6).map((i) => `<button class="m-row" data-action="item" data-arg="${i.id}">
        <span class="m-title">${esc(i.g === 'blk' ? first(i.owner) + ': ' + i.title : i.title)}</span>
        <span class="m-meta">${esc(i.owner === 'Maya Rao' ? 'You' : i.owner)} · ${esc(i.where)}</span>
        ${status(i.g === 'blk' ? i.since : i.sev, i.k)}
      </button>`).join('');
    const progRows = rowsOf(prog, 'prog', 6).map((t) => `<button class="m-row" data-action="item" data-arg="${t.id}">
        <span class="m-title">${esc(t.title)}</span>
        <span class="m-meta">${esc(t.meta)}</span>
      </button>`).join('');
    const doneRows = rowsOf(done, 'done', 6).map((a) => `<div class="m-row static">
        <span class="m-title">${esc(a.what.charAt(0).toUpperCase() + a.what.slice(1))}</span>
        <span class="m-meta">${esc(a.who === 'Maya Rao' ? 'You' : a.who)} · ${esc(a.time)}</span>
      </div>`).join('');
    const col = (id, title, n, sub, rows, list, key) => `<section class="m-col" aria-labelledby="${id}">
        <header class="m-head"><h2 id="${id}">${title}</h2><span class="m-count">${n}</span></header>
        <p class="m-desc">${sub}</p>
        <div class="m-list">${rows}</div>
        ${list.length > 6 ? `<button class="m-more" data-action="expand" data-arg="${key}">${exp[key] ? 'Show less' : 'View all ' + list.length}</button>` : ''}
      </section>`;

    return `<div class="home">
      <header class="home-head">
        <div><h1 class="greet">${greet}, Maya</h1><p class="muted">${flagged.length ? flagged.length + ' things need you today' : 'All clear today'} · ${state.sprint === 'all' ? 'All sprints' : 'Sprint ' + state.sprint.slice(1)}</p></div>
      </header>
      <div class="m-grid">
        ${col('m-flag', 'Needs attention', flagged.length, v.blk.length + ' blocked · ' + v.att.length + ' to review', flagRows || '<p class="empty">Nothing blocked or urgent.</p>', flagged, 'flag')}
        ${col('m-prog', 'In progress', prog.length, 'Top work by priority', progRows || '<p class="empty">No work in progress.</p>', prog, 'prog')}
        ${col('m-done', 'Done today', done.length, 'Merged, closed, decided', doneRows || '<p class="empty">Nothing finished yet.</p>', done, 'done')}
      </div>
    </div>`;
  }

  // ---- Team filter (person picker) ----
  function renderTeamFilter() {
    const total = DATA.people.length;
    const picked = state.picked;
    const isOn = (n) => !picked || picked.includes(n);
    const label = !picked ? `Payments team (${total})` : picked.length === 0 ? 'No one selected' : picked.length === 1 ? picked[0] : `${picked.length} of ${total} people`;
    const active = !!picked;
    const menu = state.teamMenu ? `<div class="team-menu" role="menu" aria-label="Choose team members">
        <div class="team-menu-head"><span>Payments team</span><span class="muted small">${picked ? picked.length : total} of ${total} selected</span></div>
        <button class="team-row all" role="menuitemcheckbox" aria-checked="${!picked}" data-action="team-all">
          <span class="check${!picked ? ' on' : ''}">${!picked ? icon(D.check, '#fff', 12, 3) : ''}</span>
          <span class="icon-box" style="width:24px;height:24px;border-radius:99px;background:#F1F1F4">${icon(D.users, '#3F3F46', 14)}</span>
          <span style="flex:1;font-weight:600">All team members</span>
        </button>
        <div class="team-sep"></div>
        ${DATA.people.map((p) => `<div class="team-line">
          <button class="team-row" role="menuitemcheckbox" aria-checked="${isOn(p.name)}" data-action="team-toggle" data-arg="${esc(p.name)}">
            <span class="check${isOn(p.name) ? ' on' : ''}">${isOn(p.name) ? icon(D.check, '#fff', 12, 3) : ''}</span>
            ${avatar(p, 24)}
            <span style="flex:1;display:flex;flex-direction:column;line-height:16px"><span style="font-weight:500">${p.name}</span><span class="muted small">${p.role}</span></span>
            ${pill(p.status, p.k)}
          </button>
          <button class="only" data-action="team-only" data-arg="${esc(p.name)}" aria-label="Show only ${esc(p.name)}">Only</button>
        </div>`).join('')}
        <div class="team-foot"><button class="link-btn" data-action="team-all">Reset</button><button class="btn-primary" style="height:32px" data-action="team-done">Done</button></div>
      </div>` : '';
    return `<div class="team-filter">
      <button class="chip${active ? ' chip-on' : ''}" data-action="team-menu" aria-haspopup="menu" aria-expanded="${state.teamMenu}">${icon(D.users, active ? '#B45309' : '#52525B')}${esc(label)}${icon(D.chevron, active ? '#B45309' : '#71717A', 14)}</button>
      ${menu}
    </div>`;
  }

  // ---- Sprint filter ----
  function renderSprintFilter() {
    const cur = DATA.sprints.find((x) => x.id === state.sprint);
    const label = cur ? cur.name + (cur.status === 'Current' ? ' (current)' : '') : 'All sprints';
    const active = state.sprint !== 'S24';
    const opt = (id, name, sub, badge) => `<button class="team-row" role="menuitemradio" aria-checked="${state.sprint === id}" data-action="sprint-pick" data-arg="${id}">
        <span class="radio${state.sprint === id ? ' on' : ''}"></span>
        <span style="flex:1;display:flex;flex-direction:column;line-height:16px"><span style="font-weight:500">${name}</span><span class="muted small">${sub}</span></span>${badge}</button>`;
    const menu = state.sprintMenu ? `<div class="team-menu" role="menu" aria-label="Choose a sprint">
        <div class="team-menu-head"><span>Sprints</span><span class="muted small">PAY board</span></div>
        ${opt('all', 'All sprints', 'Every open item, any sprint', '')}
        <div class="team-sep"></div>
        ${DATA.sprints.map((x) => opt(x.id, x.name, `${x.dates} · ${x.progress}`, pill(x.status, x.k))).join('')}
        <p class="menu-note">Slack and email items that aren't linked to a ticket always show.</p>
      </div>` : '';
    return `<div class="team-filter">
      <button class="chip${active ? ' chip-on' : ''}" data-action="sprint-menu" aria-haspopup="menu" aria-expanded="${state.sprintMenu}">${icon(D.sprint, active ? '#B45309' : '#52525B')}${esc(label)}${icon(D.chevron, active ? '#B45309' : '#71717A', 14)}</button>
      ${menu}
    </div>`;
  }

  // ---- Ask WorkRadar (AI chat) ----
  // Prototype: answers are composed from the dashboard data. In the product this calls the LLM backend.
  const SUGGESTIONS = ["Who's blocked right now?", 'Give me my morning briefing', 'What needs my attention first?', "What's Priya working on?", 'What happened today?'];
  const cite = (i) => `<button class="cite-chip" data-action="item" data-arg="${i.id}">${srcBadge(i.src)}${esc(i.title)}</button>`;
  function answer(q, v) {
    const t = q.toLowerCase();
    const person = DATA.people.find((p) => t.includes(p.name.split(' ')[0].toLowerCase()) || t.includes(p.name.toLowerCase()));
    if (person) {
      const items = v.live.filter((i) => i.owner === person.name && i.g !== 'top');
      const acts = DATA.activity.filter((a) => a.who === person.name);
      return `<p><b>${person.name}</b> (${person.role}) is working on ${esc(person.focus)} and is <b>${person.status.toLowerCase()}</b>, with ${person.openItems} items.</p>`
        + (items.length ? `<p>Flagged for them:</p><div class="cites">${items.map(cite).join('')}</div>` : '<p>Nothing is flagged for them right now.</p>')
        + (acts.length ? `<p>Today: ${acts.map((a) => esc(a.what)).join('; ')}.</p>` : '')
        + `<button class="link-btn" data-action="person" data-arg="${esc(person.name)}">Open ${person.name.split(' ')[0]}'s view →</button>`;
    }
    if (/brief|summar|standup|overview|morning/.test(t)) {
      const b1 = v.live.find((i) => i.id === 'b1'), a1 = v.live.find((i) => i.id === 'a1'), a2 = v.live.find((i) => i.id === 'a2');
      return `<p>${v.blkAll.length} ${v.blkAll.length === 1 ? 'person is' : 'people are'} blocked${b1 ? ', and two of the blockers trace back to Priya waiting on Infra for API keys' : ''}.${a1 ? ' Acme Corp escalated an EU checkout failure at 8:14 AM; Nina picked it up as PAY-231.' : ''}${a2 ? ' CI on main has been red since 7:50 AM, so nothing can merge until it is fixed.' : ''}</p><p>Sources:</p><div class="cites">${[b1, a1, a2].filter(Boolean).map(cite).join('')}</div>`;
    }
    if (/block|stuck|wait/.test(t)) {
      if (!v.blkAll.length) return '<p>Nobody is blocked right now.</p>';
      return `<p>${v.blkAll.length} ${v.blkAll.length === 1 ? 'person is' : 'people are'} blocked:</p><ul>${v.blkAll.map((b) => `<li><b>${b.owner}</b>: ${esc(b.title)} (${b.since.toLowerCase()})</li>`).join('')}</ul>`
        + (v.live.find((i) => i.id === 'b1') && v.live.find((i) => i.id === 'b2') ? '<p>Unblocking Priya (Infra API keys) also unblocks Leo.</p>' : '')
        + `<div class="cites">${v.blkAll.map(cite).join('')}</div>`;
    }
    if (/attention|urgent|first|priorit|important|escalat/.test(t)) {
      const att = v.live.filter((i) => i.g === 'att');
      if (!att.length) return '<p>Nothing needs your attention right now.</p>';
      const first = att[0];
      return `<p>Start with <b>${esc(first.title)}</b> (score ${first.score}). ${esc(first.why)}</p><p>Then, by urgency:</p><div class="cites">${att.slice(1).map(cite).join('')}</div>`;
    }
    if (/top|work|focus|plan/.test(t)) {
      const top = v.live.filter((i) => i.g === 'top').slice(0, 3);
      return `<p>Top work today, by priority score:</p><ol>${top.map((i) => `<li><b>${esc(i.title)}</b>: ${esc(i.meta)} (${i.score})</li>`).join('')}</ol><div class="cites">${top.map(cite).join('')}</div>`;
    }
    if (/happen|today|done|ship|merge|closed|activity/.test(t)) {
      return `<p>So far today:</p><ul>${DATA.activity.map((a) => `<li><span class="muted">${a.time}</span> <b>${esc(a.who)}</b> ${esc(a.what)}</li>`).join('')}</ul>`;
    }
    return `<p>I can answer questions about blockers, urgent items, today's top work, what happened today, or any teammate. Try one of these:</p><div class="cites">${SUGGESTIONS.slice(0, 3).map((s) => `<button class="sugg" data-action="ask" data-arg="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  }
  function ask(q) {
    q = q.trim(); if (!q || state.thinking) return;
    state.chat.push({ role: 'user', q, html: esc(q) }); state.chatView = 'chat';
    state.chatDraft = ''; state.chatOpen = true; state.thinking = true; render();
    setTimeout(() => { state.thinking = false; state.chat.push({ role: 'ai', html: answer(q, derive()) }); render(); const log = document.getElementById('chat-log'); if (log) log.scrollTop = log.scrollHeight; }, 1800);
  }
  function saveCurrentChat() {
    const first = state.chat.find((m) => m.role === 'user');
    if (!first) return;
    const t = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    state.history = [{ id: 'c' + Date.now(), title: first.q.charAt(0).toUpperCase() + first.q.slice(1), when: 'Today · ' + t, chat: state.chat }, ...state.history.filter((h) => h.id !== state.chatId)];
  }
  function openHistory(id) {
    const h = state.history.find((x) => x.id === id);
    if (!h) return;
    saveCurrentChat();
    const v = derive();
    state.chat = h.chat || h.qs.flatMap((q) => [{ role: 'user', q, html: esc(q) }, { role: 'ai', html: answer(q, v) }]);
    state.chatId = h.id; state.chatView = 'chat';
    render();
  }
  function renderHistory() {
    const items = state.history;
    return `<div class="hist-head"><span style="font-weight:600">Chat history</span><button class="link-btn" style="margin:0" data-action="chat-back">Back to chat</button></div>
      ${items.length ? items.map((h) => `<button class="hist-item${state.chatId === h.id ? ' on' : ''}" data-action="chat-open-history" data-arg="${h.id}">
          <span class="hist-icon">${icon(D.message, '#FF8A00', 14)}</span>
          <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="hist-title">${esc(h.title)}</span><span class="muted small">${h.when} · ${((n) => n + (n === 1 ? ' question' : ' questions'))(h.chat ? h.chat.filter((m) => m.role === 'user').length : h.qs.length)}</span></span>
          ${icon(D.arrow, '#A1A1AA', 14)}
        </button>`).join('') : '<p class="muted">No past chats yet. Your conversations are saved here when you start a new chat.</p>'}`;
  }
  function renderChat() {
    if (state.view === 'messages') return '';
    const panel = state.chatOpen ? `<section class="chat-panel${state.chatFull ? ' full' : ''}" aria-label="Ask WorkRadar">
        <div class="chat-head"><span class="ai-orb sm" ${window.WR_ORB ? 'data-orb="1"' : ''} aria-hidden="true">${window.WR_ORB ? WR_ORB() : ''}</span><span style="font-weight:600;flex:1">Ask WorkRadar</span><span class="muted small">Answers link to their sources</span><div class="chat-tools"><button class="icon-btn${state.chatView === 'history' ? ' on' : ''}" data-action="chat-history" aria-label="Chat history" aria-pressed="${state.chatView === 'history'}" title="History">${icon(D.history)}</button><button class="icon-btn" data-action="chat-new" aria-label="Start a new chat" title="New chat">${icon(D.newchat)}</button><button class="icon-btn" data-action="chat-full" aria-label="${state.chatFull ? 'Exit full screen' : 'Open chat full screen'}" title="${state.chatFull ? 'Exit full screen' : 'Full screen'}">${icon(state.chatFull ? D.shrink : D.expand)}</button></div></div>
        <div class="chat-log" id="chat-log">
          ${state.chatView === 'history' ? renderHistory() : `<div class="msg ai brief"><div class="brief-head">${icon(D.sparkle, '#FF8A00', 14)}<span>Morning brief</span><span class="muted small">as of ${state.updated}</span></div>${answer('morning briefing', derive())}</div>
          ${state.chat.length ? state.chat.map((m) => `<div class="msg ${m.role}">${m.html}</div>`).join('') : `<p class="muted" style="margin:4px 0 0">Ask a follow-up:</p><div class="cites">${SUGGESTIONS.filter((x) => !/brief/i.test(x)).map((x) => `<button class="sugg" data-action="ask" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
          ${state.thinking ? '<div class="msg ai thinking"><span></span><span></span><span></span></div>' : ''}`}
        </div>
      </section>` : '';
    return `${panel}<form class="ask-bar${state.chatFull ? ' full' : ''}${state.chatOpen || state.chatDraft ? ' active' : ''}" id="ask-form" autocomplete="off">
        <span class="ai-orb" ${window.WR_ORB ? 'data-orb="1"' : ''} aria-hidden="true">${window.WR_ORB ? WR_ORB() : ''}</span>
        <div class="ask-field">
          <input id="chat-input" aria-label="Ask WorkRadar about your team" placeholder=" " value="${esc(state.chatDraft)}">
          <div class="ph" aria-hidden="true"><div class="ph-track">${[...SUGGESTIONS, SUGGESTIONS[0]].map((s) => `<span>${esc(s)}</span>`).join('')}</div></div>
        </div>
        <button type="submit" class="send" aria-label="Send">${icon(D.send, '#fff', 16)}</button>
      </form>`;
  }

  function render() {
    const v = derive();
    const show = {
      dashboard: { board: ['flag', 'prog', 'done'] },
      performance: { perf: 1 },
      messages: { msg: 1 },
      team: { team: 1 }
    }[state.view];
    const titles = { dashboard: 'Dashboard', performance: 'Performance', messages: 'Messages', team: 'Team' };
    const focusedId = document.activeElement && ['search', 'chat-input', 'msg-input'].includes(document.activeElement.id) ? document.activeElement.id : null;
    const caret = focusedId ? document.activeElement.selectionStart : null;

    document.getElementById('app').innerHTML = `<div class="layout">
      ${renderSidebar(v)}
      <main>
        <div class="topbar"><div class="row" style="gap:12px"><h1>${titles[state.view]}</h1><span class="update-note" style="height:auto;padding:0"><span class="dot"></span>${state.busy ? 'Analyzing…' : 'Updated ' + state.updated + ' · next ' + state.next}</span><button class="refresh-btn${state.busy ? ' spinning' : ''}" data-action="refresh" aria-label="Refresh analysis" title="Refresh analysis"${state.busy ? ' disabled' : ''}>${icon(D.refresh, '#52525B', 14)}</button></div>
          <div class="row">
            <button class="icon-btn lg" data-action="feedback" aria-label="Give feedback" title="Give feedback">${icon(D.message)}</button>
          </div>
        </div>
        <div class="filterbar">
          <div class="row" style="gap:8px">
            ${renderTeamFilter()}
            ${state.view === 'performance' || state.view === 'messages' ? '' : renderSprintFilter()}
            <label class="search">${icon(D.search, '#71717A')}<input id="search" aria-label="Search people, tickets, PRs" placeholder="Search people, tickets, PRs…" value="${esc(state.q)}"></label>
          </div>
        </div>
        <div class="content">
          ${show.perf && window.WR && WR.renderPerformance ? WR.renderPerformance(v) : ''}
          ${show.msg && window.WR && WR.renderMessages ? WR.renderMessages(v) : ''}
          ${show.board ? renderBoard(v) : ''}
          ${show.team ? `<div class="split">${renderTeam(v)}</div>` : ''}
        </div>
      </main>
      ${renderChat()}
      ${renderDrawer(v)}
      ${window.WR && WR.renderReport ? WR.renderReport() : ''}
      ${state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : ''}
    </div>`;

    if (focusedId) { const s = document.getElementById(focusedId); if (s) { s.focus(); s.setSelectionRange(caret, caret); } }
    const log = document.getElementById('chat-log'); if (log) log.scrollTop = log.scrollHeight;
    const th = document.getElementById('thread'); if (th) th.scrollTop = th.scrollHeight;
  }

  document.addEventListener('click', (e) => {
    if ((state.teamMenu || state.sprintMenu) && !e.target.closest('.team-filter')) { set({ teamMenu: false, sprintMenu: false }); return; }
    let closedChat = false;
    if (state.chatOpen && !e.target.closest('.chat-panel, .ask-bar, .drawer, .overlay')) { state.chatOpen = false; state.chatFull = false; closedChat = true; } // click outside closes chat; the click still does its own action

    const el = e.target.closest('[data-action]');
    if (!el) { if (closedChat) render(); return; }
    const a = el.dataset.action, arg = el.dataset.arg;
    if (el.tagName === 'A') e.preventDefault();
    if (window.WR && WR.onAction && WR.onAction(a, arg)) return;
    if (a === 'view') set({ view: arg, sel: null });
    else if (a === 'item') set({ sel: { t: 'i', id: arg } });
    else if (a === 'person') set({ sel: { t: 'p', name: arg } });
    else if (a === 'close') set({ sel: null });
    else if (a === 'handle') { state.handled[arg] = true; state.sel = null; flash('Marked as handled · counted in Done today'); }
    else if (a === 'message') { state.msgCount = (state.msgCount || 0) + 1; flash('Draft message to ' + arg + ' (prototype)'); }
    else if (a === 'feedback') flash('Thanks! The feedback form opens here in the full product');
    else if (a === 'soon') flash('This opens in the full product (prototype)');
    else if (a === 'team-menu') set({ teamMenu: !state.teamMenu, sprintMenu: false });
    else if (a === 'sprint-menu') set({ sprintMenu: !state.sprintMenu, teamMenu: false });
    else if (a === 'sprint-pick') { const x = DATA.sprints.find((y) => y.id === arg); set({ sprint: arg, sprintMenu: false }); flash('Showing ' + (x ? x.name + ' · ' + x.dates : 'all sprints')); }
    else if (a === 'team-all') set({ picked: null });
    else if (a === 'team-toggle') {
      const cur = state.picked ? [...state.picked] : DATA.people.map((p) => p.name);
      const next = cur.includes(arg) ? cur.filter((n) => n !== arg) : [...cur, arg];
      set({ picked: next.length === 0 || next.length === DATA.people.length ? (next.length ? null : []) : next });
    }
    else if (a === 'team-only') set({ picked: [arg] });
    else if (a === 'team-done') set({ teamMenu: false });
    else if (a === 'ask') ask(arg);
    else if (a === 'chat-close') set({ chatOpen: false, chatFull: false });
    else if (a === 'chat-new') { const had = state.chat.length > 0; saveCurrentChat(); state.chat = []; state.chatId = null; state.chatDraft = ''; state.chatView = 'chat'; state.chatOpen = true; render(); flash(had ? 'New chat started · previous one saved to History' : 'New chat started'); }
    else if (a === 'chat-history') set({ chatView: state.chatView === 'history' ? 'chat' : 'history', chatOpen: true });
    else if (a === 'chat-back') set({ chatView: 'chat' });
    else if (a === 'chat-open-history') openHistory(arg);
    else if (a === 'chat-full') set({ chatFull: !state.chatFull, chatOpen: true });
    else if (a === 'expand') set({ expand: Object.assign({}, state.expand, { [arg]: !(state.expand || {})[arg] }) });
    else if (a === 'ask-open') { set({ chatOpen: true }); setTimeout(() => { const el = document.getElementById('chat-input'); if (el) el.focus(); }, 0); }
    else if (a === 'refresh' && !state.busy) {
      set({ busy: true });
      const fmt = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 20000);
      fetch(WR_N8N_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestedBy: 'dashboard' }), signal: ctrl.signal })
        .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then((res) => {
          const m = res.meta || {};
          state.busy = false; state.updated = fmt(m.lastUpdated ? new Date(m.lastUpdated) : new Date());
          state.next = fmt(m.nextRun ? new Date(m.nextRun) : nextShiftRun(new Date()));
          state.live = res.items || [];
          flash('Synced from n8n · ' + (m.itemCount || 0) + ' items, ' + (m.flaggedCount || 0) + ' need attention');
        })
        .catch(() => {
          const now = new Date(); state.busy = false; state.updated = fmt(now); state.next = fmt(nextShiftRun(now));
          flash('n8n sync not reachable yet, showing sample data');
        })
        .finally(() => clearTimeout(timer));
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'search') set({ q: e.target.value });
    else if (e.target.id === 'chat-input') state.chatDraft = e.target.value;
  });
  document.addEventListener('submit', (e) => { if (e.target.id === 'ask-form') { e.preventDefault(); ask(state.chatDraft); } });
  document.addEventListener('focusin', (e) => { if (e.target.id === 'chat-input' && !state.chatOpen) set({ chatOpen: true }); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.reportOpen) { set({ reportOpen: false }); return; }
    if (state.sel) set({ sel: null }); else if (state.chatFull) set({ chatFull: false }); else if (state.chatOpen) set({ chatOpen: false });
  });

  window.WR = { state, esc, icon, D, srcBadge, avatar, pill, pm, render, flash };
  render();
})();
