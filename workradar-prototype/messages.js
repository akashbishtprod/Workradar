// WorkRadar — Messages: chat with team members, with their blockers one click away.
// In the product messages go out as Slack DMs; here replies are simulated.
(function () {
  const WR = window.WR;
  const { esc, icon, D, srcBadge, avatar, pill, pm } = WR;
  const S = WR.state;
  const DATA = window.WR_DATA;
  const first = (n) => n.split(' ')[0];

  S.threads = S.threads || {
    'Priya Shah': [
      { from: 'them', text: 'Morning! Payouts end-to-end tests are ready, just need the prod keys.', time: 'Yesterday 6:02 PM' },
      { from: 'me', text: 'Thanks Priya. I will chase Infra if it drags.', time: 'Yesterday 6:10 PM' },
      { from: 'them', text: 'Still nothing from Infra on the keys this morning 😕', time: '9:12 AM', unread: true }
    ],
    'Nina Kapoor': [{ from: 'them', text: 'Picked up the Acme escalation as PAY-231, on it now.', time: '9:05 AM' }],
    'Arjun Mehta': [{ from: 'me', text: 'Nice work on the idempotency PR!', time: 'Mon 4:40 PM' }, { from: 'them', text: 'Thanks! Retry logic PR is up next.', time: 'Mon 4:52 PM' }],
    'Leo Park': [{ from: 'them', text: 'Heads up: refund UI is waiting on the PAY-204 contract.', time: 'Yesterday 11:20 AM' }],
    'Rohan Das': [{ from: 'me', text: 'Can you look at CI on main when you get a sec?', time: '8:05 AM' }],
    'Sara Iyer': []
  };
  S.msgWith = S.msgWith || 'Priya Shah';
  S.msgDraft = S.msgDraft || '';
  S.msgRef = S.msgRef || null;
  S.typing = null;

  // Simulated replies, per blocker or flag (the product would show the real Slack reply).
  const REPLIES = {
    b1: 'Still waiting on Infra. They said end of day, but no update since yesterday. Could you ping their lead?',
    b2: 'Still blocked. I need the PAY-204 contract from Priya. Can we agree it in a quick call today?',
    b3: 'PR #482 still has no reviewer. Could you assign someone? Rohan offered earlier.',
    a1: 'Fix is in review, should ship by 3 PM. I have updated Acme.',
    a2: 'Found the flaky test, fix PR going up in 30 min.',
    a3: 'Tax export will slip to Monday because of the Acme fix. Is that OK?',
    t2: 'On track, aiming to merge before 3 PM.',
    t6: '14 of 20 cases done, should finish tomorrow.',
    t7: 'Waiting for CI to go green, then I will cut the staging build.'
  };
  const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const flagsFor = (name) => DATA.items.filter((i) => i.owner === name && !S.handled[i.id] && !i.merged && (i.g === 'blk' || i.g === 'att' || i.g === 'top'))
    .sort((a, b) => (a.g === 'blk' ? 0 : a.g === 'att' ? 1 : 2) - (b.g === 'blk' ? 0 : b.g === 'att' ? 1 : 2));
  const unread = (name) => (S.threads[name] || []).filter((m) => m.unread).length;
  WR.unreadTotal = () => Object.keys(S.threads).reduce((a, n) => a + unread(n), 0);

  const draftFor = (item, kind) => {
    const f = first(item.owner);
    if (kind === 'help') return item.g === 'blk' ? `Hi ${f}, I saw you are blocked on “${item.title}”. Want me to escalate it or pull someone in?` : `Hi ${f}, need any help with “${item.title}”?`;
    return item.g === 'blk' ? `Hi ${f}, any update on “${item.title}”? What do you need from me to get unblocked?` : `Hi ${f}, how is “${item.title}” going? Anything I can help with?`;
  };

  function refCard(item, small) {
    if (!item) return '';
    return `<span class="ref-card${small ? ' sm' : ''}">${srcBadge(item.src)}<span class="ref-text"><b>${esc(item.title)}</b><span class="muted small">${esc(item.where)}${item.since ? ' · ' + item.since : ''}</span></span>${pill(item.g === 'blk' ? 'Blocker' : item.sev, item.k)}</span>`;
  }

  WR.renderMessages = function (v) {
    const people = DATA.people.filter((p) => (!S.picked || S.picked.includes(p.name)) && v.hit(p.name, p.role, p.focus));
    if (!pm[S.msgWith]) S.msgWith = DATA.people[0].name;
    const p = pm[S.msgWith], thread = S.threads[p.name] || [], flags = flagsFor(p.name);
    const ref = S.msgRef ? DATA.items.find((i) => i.id === S.msgRef) : null;
    const blockedPeople = DATA.people.filter((x) => flagsFor(x.name).some((i) => i.g === 'blk'));

    const list = people.map((x) => {
      const t = S.threads[x.name] || [], last = t[t.length - 1], n = unread(x.name);
      const blk = flagsFor(x.name).filter((i) => i.g === 'blk').length;
      return `<button class="conv${x.name === p.name ? ' on' : ''}" data-action="msg-open" data-arg="${esc(x.name)}">
        <span class="conv-av">${avatar(x, 36)}${blk ? '<span class="conv-flag" title="Has a blocker"></span>' : ''}</span>
        <span class="conv-mid"><span class="conv-top"><b>${x.name}</b><span class="muted small">${last ? last.time.replace('Yesterday ', 'Yest. ') : ''}</span></span>
          <span class="conv-prev${n ? ' strong' : ''}">${last ? (last.from === 'me' ? 'You: ' : '') + esc(last.text) : 'No messages yet'}</span>
          ${blk ? `<span class="conv-blk">${icon(D.alert, '#B42318', 12)} ${blk} blocker${blk > 1 ? 's' : ''}</span>` : ''}</span>
        ${n ? `<span class="unread">${n}</span>` : ''}
      </button>`;
    }).join('') || '<p class="empty">No one matches.</p>';

    const msgs = thread.map((m) => {
      const r = m.ref ? DATA.items.find((i) => i.id === m.ref) : null;
      return `<div class="bubble-row ${m.from}">${m.from === 'them' ? avatar(p, 28) : ''}<div class="bubble-wrap"><div class="bubble ${m.from}">${r ? refCard(r, true) : ''}<span>${esc(m.text)}</span></div><span class="muted small">${m.time}</span></div></div>`;
    }).join('') || `<p class="muted" style="text-align:center;margin:40px 0">No messages with ${first(p.name)} yet.</p>`;

    const context = flags.length ? `<div class="ctx">
        <span class="ctx-label">${icon(D.alert, flags.some((i) => i.g === 'blk') ? '#B42318' : '#8A4B00', 14)} ${first(p.name)}’s open items · pick one to ask about</span>
        <div class="ctx-list">${flags.map((i) => `<div class="ctx-item${S.msgRef === i.id ? ' on' : ''}">
            ${refCard(i)}
            <span class="ctx-actions"><button class="btn-primary sm" data-action="msg-draft" data-arg="${i.id}|status">Ask for status</button><button class="btn-secondary sm" data-action="msg-draft" data-arg="${i.id}|help">Offer help</button></span>
          </div>`).join('')}</div>
      </div>` : `<div class="ctx ok">${icon(D.check, '#067647', 14)} Nothing blocked or flagged for ${first(p.name)} right now.</div>`;

    return `<div class="msgs card">
      <aside class="conv-list" aria-label="Team members">
        <div class="conv-head"><b>Team</b><span class="muted small">${blockedPeople.length} with blockers</span></div>
        ${blockedPeople.length ? `<button class="bulk" data-action="msg-bulk">${icon(D.message, '#B45309', 14)} Ask everyone who is blocked for a status update</button>` : ''}
        ${list}
      </aside>
      <section class="chat-pane" aria-label="Chat with ${esc(p.name)}">
        <header class="chat-pane-head">${avatar(p, 36)}<div style="flex:1;display:flex;flex-direction:column"><b>${p.name}</b><span class="muted small">${p.role} · ${esc(p.focus)}</span></div>${pill(p.status, p.k)}<button class="btn-secondary sm" data-action="person" data-arg="${esc(p.name)}">Profile</button></header>
        <div class="thread" id="thread">${msgs}${S.typing === p.name ? `<div class="bubble-row them">${avatar(p, 28)}<div class="bubble them thinking"><span></span><span></span><span></span></div></div>` : ''}</div>
        ${context}
        <form class="composer" id="msg-form" autocomplete="off">
          ${ref ? `<div class="attach">${refCard(ref, true)}<button type="button" class="icon-btn" data-action="msg-unref" aria-label="Remove attached item">${icon(D.close, '#52525B', 14)}</button></div>` : ''}
          <div class="composer-row"><textarea id="msg-input" rows="1" placeholder="Message ${first(p.name)}…" aria-label="Message ${esc(p.name)}">${esc(S.msgDraft)}</textarea><button type="submit" class="send" aria-label="Send">${icon(D.send, '#fff', 16)}</button></div>
          <span class="muted small">Sends as a Slack DM · Enter to send, Shift+Enter for a new line</span>
        </form>
      </section>
    </div>`;
  };

  function send() {
    const text = S.msgDraft.trim(); if (!text) return;
    const name = S.msgWith, ref = S.msgRef;
    (S.threads[name] = S.threads[name] || []).push({ from: 'me', text, time: now(), ref });
    S.msgDraft = ''; S.msgRef = null; S.typing = name;
    if (ref) S.msgCount = (S.msgCount || 0) + 1; // acting on a flagged item counts toward Insight action rate
    WR.render();
    setTimeout(() => {
      S.typing = null;
      S.threads[name].push({ from: 'them', text: (ref && REPLIES[ref]) || 'Got it, will update you shortly.', time: now(), unread: S.msgWith !== name || S.view !== 'messages' });
      WR.render();
    }, 1600);
  }

  const prev = WR.onAction;
  WR.onAction = function (a, arg) {
    if (a === 'view' && arg === 'messages') (S.threads[S.msgWith] || []).forEach((m) => { delete m.unread; }); // opening the page reads the open chat; falls through to the normal view switch
    if (a === 'msg-open') { S.msgWith = arg; S.msgRef = null; S.msgDraft = ''; (S.threads[arg] || []).forEach((m) => { delete m.unread; }); WR.render(); focusComposer(); return true; }
    if (a === 'msg-draft') { const [id, kind] = arg.split('|'); const it = DATA.items.find((i) => i.id === id); if (!it) return true; S.msgRef = id; S.msgDraft = draftFor(it, kind); WR.render(); focusComposer(true); return true; }
    if (a === 'msg-unref') { S.msgRef = null; WR.render(); return true; }
    if (a === 'msg-bulk') {
      const list = DATA.people.filter((x) => flagsFor(x.name).some((i) => i.g === 'blk'));
      list.forEach((x) => { const it = flagsFor(x.name).find((i) => i.g === 'blk'); (S.threads[x.name] = S.threads[x.name] || []).push({ from: 'me', text: draftFor(it, 'status'), time: now(), ref: it.id }); S.msgCount = (S.msgCount || 0) + 1; });
      WR.render(); WR.flash(`Status check sent to ${list.map((x) => first(x.name)).join(', ')}`);
      list.forEach((x, k) => setTimeout(() => { const it = flagsFor(x.name).find((i) => i.g === 'blk'); S.threads[x.name].push({ from: 'them', text: REPLIES[it.id] || 'Will update shortly.', time: now(), unread: S.msgWith !== x.name }); WR.render(); }, 1400 + k * 900));
      return true;
    }
    // "Message owner" anywhere in the app opens the chat, with the item attached when there is one
    if (a === 'message' || a === 'message-item') {
      let name = arg, ref = null;
      if (a === 'message-item') { const it = DATA.items.find((i) => i.id === arg); if (!it) return true; name = it.owner; ref = it.id; }
      if (!pm[name]) { WR.flash('This item is yours, so there is no one to message'); return true; }
      S.view = 'messages'; S.sel = null; S.chatOpen = false; S.msgWith = name; S.msgRef = ref;
      S.msgDraft = ref ? draftFor(DATA.items.find((i) => i.id === ref), 'status') : '';
      (S.threads[name] || []).forEach((m) => { delete m.unread; });
      WR.render(); focusComposer(true); return true;
    }
    return prev ? prev(a, arg) : false;
  };

  function focusComposer(end) {
    setTimeout(() => { const t = document.getElementById('msg-input'); if (t) { t.focus(); if (end) t.setSelectionRange(t.value.length, t.value.length); } }, 0);
  }
  document.addEventListener('input', (e) => { if (e.target.id === 'msg-input') S.msgDraft = e.target.value; });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'msg-input' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  document.addEventListener('submit', (e) => { if (e.target.id === 'msg-form') { e.preventDefault(); send(); } });

  WR.render();
})();
