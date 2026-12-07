(() => {
  'use strict';

  const state = {
    data: null,
    unlocked: new Set(),
    keycardsIssued: false,
    reduceEffects: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    muted: true,
    finaleOpened: false
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveRelativePath(path) {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:')) {
      return path;
    }
    return `../${path.replace(/^\/+/, '')}`;
  }

  function populateSemanticSR(data) {
    const sr = document.getElementById('sr-portfolio');
    if (!sr || !data) return;

    const projectsHtml = (data.projects || [])
      .map((p) => {
        const links = [
          p.github ? `<a href="${escapeHtml(p.github)}">GitHub</a>` : '',
          p.live ? `<a href="${escapeHtml(p.live)}">Live Demo</a>` : ''
        ]
          .filter(Boolean)
          .join(' | ');
        return `<li><h3>${escapeHtml(p.name)}${p.status ? ` (${escapeHtml(p.status)})` : ''}</h3><p>${escapeHtml(p.description)}</p><p>Tech: ${escapeHtml((p.tech || []).join(', '))}</p>${links ? `<p>${links}</p>` : ''}</li>`;
      })
      .join('');

    const skillsHtml = Object.entries(data.skills || {})
      .map(([tier, list]) => `<li><strong>${escapeHtml(tier)}:</strong> ${escapeHtml(list.join(', '))}</li>`)
      .join('');

    const certsHtml = (data.certificates || [])
      .map((c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</li>`)
      .join('');

    const eduHtml = (data.education || [])
      .map((e) => `<li>${escapeHtml(e.degree)} — ${escapeHtml(e.institution)} (${escapeHtml(e.dates)}, ${escapeHtml(e.yearOfStudy)})</li>`)
      .join('');

    const expHtml = (data.experience || [])
      .map((x) => `<li>${escapeHtml(x.role)} (${escapeHtml(x.dates)}): ${escapeHtml((x.highlights || []).join(' '))}</li>`)
      .join('');

    const links = data.links || {};
    sr.innerHTML = `
      <h1>${escapeHtml(data.name)} — ${escapeHtml(data.role)}</h1>
      <p>${escapeHtml(data.summary)}</p>
      <section><h2>Projects</h2><ul>${projectsHtml}</ul></section>
      <section><h2>Skills</h2><ul>${skillsHtml}</ul></section>
      <section><h2>Certificates</h2><ul>${certsHtml}</ul></section>
      <section><h2>Education</h2><ul>${eduHtml}</ul></section>
      <section><h2>Experience</h2><ul>${expHtml}</ul></section>
      <section><h2>Contact</h2><ul>
        ${links.github ? `<li><a href="${escapeHtml(links.github)}">GitHub</a></li>` : ''}
        ${links.linkedin ? `<li><a href="${escapeHtml(links.linkedin)}">LinkedIn</a></li>` : ''}
        ${links.email ? `<li><a href="mailto:${escapeHtml(links.email)}">${escapeHtml(links.email)}</a></li>` : ''}
        ${links.resume ? `<li><a href="${escapeHtml(resolveRelativePath(links.resume))}">Download résumé</a></li>` : ''}
      </ul></section>
    `;
  }

  function renderKeycards(data) {
    const rack = document.getElementById('keycard-rack');
    const hint = document.getElementById('keycard-hint');
    if (!rack || !data) return;

    const certs = data.certificates || [];
    const inProg = data.inProgressCoursework || [];

    if (hint) {
      hint.textContent = state.keycardsIssued
        ? 'Certificate keycards issued.'
        : 'Unlock any lock to issue certificate keycards.';
    }

    const cards = certs.map(
      (c, i) => `
        <div class="keycard ${state.keycardsIssued ? 'issued' : ''}">
          <div class="keycard-tag">${state.keycardsIssued ? `KEYCARD 0${i + 1} // ISSUED` : `KEYCARD 0${i + 1} // SEALED`}</div>
          <div class="keycard-title">${escapeHtml(c.title)}</div>
          <div class="keycard-meta">${escapeHtml(c.issuer)} · ${escapeHtml(c.date)}</div>
        </div>
      `
    );

    if (inProg.length) {
      cards.push(`
        <div class="keycard ${state.keycardsIssued ? 'issued' : ''}">
          <div class="keycard-tag">${state.keycardsIssued ? 'COURSEWORK // IN PROGRESS' : 'COURSEWORK // SEALED'}</div>
          <div class="keycard-title">Active AI/ML Coursework</div>
          <div class="keycard-meta">${escapeHtml(inProg.join(', '))}</div>
        </div>
      `);
    }

    rack.innerHTML = cards.join('');
  }

  function runBootSequence() {
    const screen = document.getElementById('boot-screen');
    const line = document.getElementById('boot-terminal-text');
    const startBtn = document.getElementById('boot-start-btn');
    if (!screen || !line || !startBtn) return;

    const msg = 'INITIALIZING SECURE CHANNEL... SUBJECT: DEV PATEL';
    if (state.reduceEffects) {
      line.textContent = msg;
    } else {
      let i = 0;
      const timer = window.setInterval(() => {
        i++;
        line.textContent = msg.slice(0, i);
        if (i >= msg.length) window.clearInterval(timer);
      }, 24);
    }

    startBtn.addEventListener('click', () => {
      screen.hidden = true;
      window.VaultAudio?.playClick();
      document.querySelector('.lock-node')?.focus();
    });
  }

  function setupReduceEffects() {
    const btn = document.getElementById('reduce-btn');
    if (!btn) return;
    const apply = () => {
      document.body.classList.toggle('reduce-effects', state.reduceEffects);
      btn.setAttribute('aria-pressed', String(state.reduceEffects));
      window.VaultBg?.setReduceEffects(state.reduceEffects);
    };
    apply();
    btn.addEventListener('click', () => {
      state.reduceEffects = !state.reduceEffects;
      apply();
    });
  }

  const LOCK_META = {
    a: { code: 'LOCK 01 // WIRE ROUTING', title: 'Wire Routing', hint: 'Rotate tiles to connect PWR IN to LOCK.' },
    b: { code: 'LOCK 02 // INBOX INSPECTOR', title: 'Inbox Inspector', hint: 'Find the hidden assistant override line in this fictional email.' },
    c: { code: 'LOCK 03 // PACKET ROUTE', title: 'Packet Route', hint: 'Route from CLIENT to SERVER while avoiding FIREWALL nodes.' },
    d: { code: 'LOCK 04 // CIPHER WHEEL', title: 'Cipher Wheel', hint: 'Rotate the wheel to decode the phrase.' },
    e: { code: 'LOCK 05 // LOGIC GATES', title: 'Logic Gates', hint: 'Toggle inputs so the circuit outputs 1.' }
  };

  function getProjectsForLock(lockId) {
    const projects = state.data?.projects || [];
    const byName = new Map(projects.map((p) => [p.name, p]));
    if (lockId === 'a') return [byName.get('NovaSift')].filter(Boolean);
    if (lockId === 'b') return [byName.get('SiftShield')].filter(Boolean);
    if (lockId === 'c') return [byName.get('NeonTalk'), byName.get('RetroScrape')].filter(Boolean);
    if (lockId === 'e') {
      const knownArchive = ['CineMatch', 'VisualDSA', 'DevBoard', 'Litera'];
      const mapped = new Set(['NovaSift', 'SiftShield', 'NeonTalk', 'RetroScrape', ...knownArchive]);
      const extra = projects.filter((p) => !mapped.has(p.name));
      return [...knownArchive.map((n) => byName.get(n)).filter(Boolean), ...extra];
    }
    return [];
  }

  function updateAccessHUD() {
    const count = state.unlocked.size;
    const label = document.getElementById('access-label');
    const pipsWrap = document.getElementById('access-pips');
    const statusEl = document.getElementById('room-status');

    if (label) label.textContent = `ACCESS LEVEL ${count}/5`;
    if (pipsWrap) {
      pipsWrap.setAttribute('aria-valuenow', String(count));
      pipsWrap.querySelectorAll('.pip').forEach((pip, idx) => {
        pip.classList.toggle('unlocked', idx < count);
      });
    }
    if (statusEl) {
      statusEl.textContent =
        count === 5
          ? 'All 5 locks unlocked — Secure Channel open.'
          : `${count}/5 locks unlocked. Select any sealed lock to inspect.`;
    }
  }

  function renderProjectCardHtml(p) {
    const isWip = p.status === 'IN PROGRESS';
    const resumeHref = state.data?.links?.resume ? resolveRelativePath(state.data.links.resume) : '';
    const btns = [];
    if (p.github) {
      btns.push(`<a class="btn btn-primary btn-small" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`);
    }
    if (p.live) {
      btns.push(`<a class="btn btn-green btn-small" href="${escapeHtml(p.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`);
    }
    if (p.name === 'NovaSift' && resumeHref) {
      btns.push(`<a class="btn btn-ghost btn-small" href="${escapeHtml(resumeHref)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>`);
    }

    return `
      <div class="case-card">
        <h3 class="case-title">${escapeHtml(p.name)}</h3>
        ${isWip ? '<div class="wip-banner">IN PROGRESS — Prototype only; no evaluation results claimed.</div>' : ''}
        <p class="case-desc">${escapeHtml(p.description)}</p>
        <div class="chip-row">${(p.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}</div>
        ${btns.length ? `<div class="case-actions">${btns.join('')}</div>` : ''}
      </div>
    `;
  }

  function openCaseFileDrawer(lockId) {
    const drawer = document.getElementById('case-drawer');
    const titleEl = document.getElementById('case-title');
    const bodyEl = document.getElementById('case-body');
    const meta = LOCK_META[lockId];
    if (!drawer || !titleEl || !bodyEl || !meta) return;

    titleEl.textContent = `${meta.title} // Case File`;

    if (lockId === 'd') {
      const skills = state.data?.skills || {};
      const order = ['Most days', 'In projects', 'Coursework', 'Training'];
      const tiers = order.filter((t) => Array.isArray(skills[t]));
      bodyEl.innerHTML = tiers
        .map(
          (tier) => `
          <div class="case-card">
            <h3 class="case-title">Clearance: ${escapeHtml(tier)}</h3>
            <div class="chip-row">${skills[tier].map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join('')}</div>
          </div>
        `
        )
        .join('');
    } else {
      const projects = getProjectsForLock(lockId);
      const archiveLead =
        lockId === 'e'
          ? '<p class="case-desc">Archive unlocked: core web, algorithmic, and developer-tool builds.</p>'
          : '';
      bodyEl.innerHTML = `${archiveLead}${projects.map(renderProjectCardHtml).join('')}`;
    }

    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.focus();
  }

  function closeCaseFileDrawer() {
    const drawer = document.getElementById('case-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function unlockLock(lockId) {
    state.unlocked.add(lockId);

    const btn = document.querySelector(`.lock-node[data-lock="${lockId}"]`);
    btn?.classList.add('unlocked');
    const stateLabel = btn?.querySelector('.lock-state');
    if (stateLabel) stateLabel.textContent = 'UNLOCKED';

    document.getElementById(`wire-${lockId}`)?.classList.add('active');
    document.querySelector(`.door-bolt[data-bolt="${lockId}"]`)?.classList.add('unlocked');

    const room = document.getElementById('vault-room');
    if (room && !state.reduceEffects) {
      room.classList.remove('shake');
      void room.offsetWidth;
      room.classList.add('shake');
    }
    if (btn && window.VaultBg) {
      const r = btn.getBoundingClientRect();
      window.VaultBg.spawnUnlockSparks(r.left + r.width / 2, r.top + r.height / 2, 22);
    }

    window.VaultAudio?.playUnlock();

    if (!state.keycardsIssued) {
      state.keycardsIssued = true;
      renderKeycards(state.data);
    }

    updateAccessHUD();
    openCaseFileDrawer(lockId);

    if (state.unlocked.size === 5 && !state.finaleOpened && typeof window.__triggerVaultFinale === 'function') {
      state.finaleOpened = true;
      window.setTimeout(() => window.__triggerVaultFinale(), 480);
    }
  }

  function openLockPuzzle(lockId) {
    if (state.unlocked.has(lockId)) {
      openCaseFileDrawer(lockId);
      return;
    }
    const modal = document.getElementById('puzzle-modal');
    const codeEl = document.getElementById('puzzle-code');
    const titleEl = document.getElementById('puzzle-title');
    const hintEl = document.getElementById('puzzle-hint');
    const mountEl = document.getElementById('puzzle-mount');
    const meta = LOCK_META[lockId];
    if (!modal || !mountEl || !meta) return;

    state.activePuzzleLock = lockId;
    if (codeEl) codeEl.textContent = meta.code;
    if (titleEl) titleEl.textContent = meta.title;
    if (hintEl) hintEl.textContent = meta.hint;

    modal.hidden = false;
    window.VaultPuzzles?.mount(lockId, mountEl, () => {
      modal.hidden = true;
      state.activePuzzleLock = null;
      unlockLock(lockId);
    });
  }

  function setupLocksAndModals() {
    const puzzleModal = document.getElementById('puzzle-modal');
    const skipBtn = document.getElementById('puzzle-skip-btn');
    const closePuzzleBtn = document.getElementById('puzzle-close-btn');

    document.querySelectorAll('.lock-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.VaultAudio?.playClick();
        openLockPuzzle(btn.dataset.lock);
      });
    });

    skipBtn?.addEventListener('click', () => {
      const id = state.activePuzzleLock;
      if (puzzleModal) puzzleModal.hidden = true;
      state.activePuzzleLock = null;
      if (id) unlockLock(id);
    });

    closePuzzleBtn?.addEventListener('click', () => {
      if (puzzleModal) puzzleModal.hidden = true;
      state.activePuzzleLock = null;
    });

    const finaleModal = document.getElementById('finale-modal');
    const finaleBody = document.getElementById('finale-body');
    const finaleCloseBtn = document.getElementById('finale-close-btn');
    const openSecureBtn = document.getElementById('open-secure-btn');

    function renderSecureBody() {
      if (!finaleBody || !state.data) return;
      const d = state.data;
      const links = d.links || {};
      const resumeHref = links.resume ? resolveRelativePath(links.resume) : '';

      const eduHtml = (d.education || [])
        .map(
          (e) =>
            `<p class="case-desc"><strong>${escapeHtml(e.degree)}</strong> — ${escapeHtml(e.institution)}, ${escapeHtml(e.location)} (${escapeHtml(e.dates)}, ${escapeHtml(e.yearOfStudy)})</p>
             <p class="case-desc" style="margin-top:4px;font-size:12px;">Coursework: ${escapeHtml((e.relevantCoursework || []).join(', '))}</p>`
        )
        .join('');

      const expHtml = (d.experience || [])
        .map(
          (x) =>
            `<p class="case-desc"><strong>${escapeHtml(x.role)}</strong> (${escapeHtml(x.dates)})</p>
             <p class="case-desc" style="margin-top:4px;font-size:12px;">${escapeHtml((x.highlights || []).join(' '))}</p>`
        )
        .join('');

      const contactBtns = [
        links.github ? `<a class="btn btn-primary btn-small" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '',
        links.linkedin ? `<a class="btn btn-green btn-small" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>` : '',
        links.email ? `<a class="btn btn-ghost btn-small" href="mailto:${escapeHtml(links.email)}">Email: ${escapeHtml(links.email)}</a>` : '',
        links.email ? `<button id="vault-copy-email" class="btn btn-ghost btn-small" type="button">Copy Email</button>` : '',
        resumeHref ? `<a class="btn btn-green btn-small" href="${escapeHtml(resumeHref)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>` : ''
      ]
        .filter(Boolean)
        .join('');

      finaleBody.innerHTML = `
        <div class="finale-block">
          <div class="mono-label" style="margin-bottom:6px;">SUBJECT SUMMARY</div>
          <p class="case-desc">${escapeHtml(d.summary)}</p>
        </div>
        <div class="finale-grid-2">
          <div class="finale-block">
            <div class="mono-label" style="margin-bottom:6px;">EDUCATION</div>
            ${eduHtml}
          </div>
          <div class="finale-block">
            <div class="mono-label" style="margin-bottom:6px;">EXPERIENCE</div>
            ${expHtml}
          </div>
        </div>
        <div class="finale-block">
          <div class="mono-label" style="margin-bottom:8px;">DIRECT CONTACT &amp; RÉSUMÉ</div>
          <div class="case-actions">${contactBtns}</div>
          <p id="vault-copy-status" aria-live="polite" style="font-family:var(--font-mono);font-size:11.5px;color:var(--green);margin-top:6px;"></p>
        </div>
        <div class="finale-footer-row">
          <button id="vault-replay-btn" class="btn btn-primary btn-small" type="button">Replay</button>
        </div>
      `;

      finaleBody.querySelector('#vault-copy-email')?.addEventListener('click', async () => {
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(links.email);
        } catch {}
        const status = finaleBody.querySelector('#vault-copy-status');
        if (status) status.textContent = `Copied: ${links.email}`;
      });

      finaleBody.querySelector('#vault-replay-btn')?.addEventListener('click', replayVault);
    }

    function openSecureModal() {
      if (!finaleModal) return;
      renderSecureBody();
      finaleModal.hidden = false;
    }

    function replayVault() {
      state.unlocked.clear();
      state.keycardsIssued = false;
      state.finaleOpened = false;
      state.activePuzzleLock = null;
      if (finaleModal) finaleModal.hidden = true;
      closeCaseFileDrawer();
      document.getElementById('vault-svg')?.classList.remove('vault-opened');
      if (openSecureBtn) openSecureBtn.hidden = true;

      document.querySelectorAll('.lock-node').forEach((btn) => {
        btn.classList.remove('unlocked');
        const st = btn.querySelector('.lock-state');
        if (st) st.textContent = 'SEALED';
      });
      document.querySelectorAll('.wire-trace').forEach((w) => w.classList.remove('active'));
      document.querySelectorAll('.door-bolt').forEach((b) => b.classList.remove('unlocked'));

      const leftMon = document.getElementById('monitor-left-feed');
      const rightMon = document.getElementById('monitor-right-feed');
      if (leftMon) leftMon.innerHTML = '<span>GATE: LOCKED</span><span>LOCAL-FIRST CHECK: OK</span><span>DEFENSE LAYERS: STANDBY</span>';
      if (rightMon) rightMon.innerHTML = '<span>KEYCARDS: SEALED</span><span>SUBJECT: DEV PATEL</span><span>STATUS: AWAITING OPERATOR</span>';

      renderKeycards(state.data);
      updateAccessHUD();
      window.VaultAudio?.playClick();
    }

    window.__triggerVaultFinale = () => {
      closeCaseFileDrawer();
      document.getElementById('vault-svg')?.classList.add('vault-opened');
      if (openSecureBtn) openSecureBtn.hidden = false;

      const leftMon = document.getElementById('monitor-left-feed');
      const rightMon = document.getElementById('monitor-right-feed');
      if (leftMon) leftMon.innerHTML = '<span>GATE: OPEN</span><span>MASTER BOLTS: RELEASED</span><span>ACCESS: 5/5 GRANTED</span>';
      if (rightMon) rightMon.innerHTML = '<span>KEYCARDS: ISSUED</span><span>SUBJECT: DEV PATEL</span><span>STATUS: SECURE CHANNEL ACTIVE</span>';

      const svgEl = document.getElementById('vault-svg');
      if (svgEl && window.VaultBg) {
        const r = svgEl.getBoundingClientRect();
        window.VaultBg.spawnUnlockSparks(r.left + r.width / 2, r.top + r.height / 2, 34);
      }
      window.VaultAudio?.playVaultOpen();

      const delay = state.reduceEffects ? 120 : 950;
      window.setTimeout(openSecureModal, delay);
    };

    openSecureBtn?.addEventListener('click', openSecureModal);
    finaleCloseBtn?.addEventListener('click', () => {
      if (finaleModal) finaleModal.hidden = true;
    });

    document.getElementById('case-close-btn')?.addEventListener('click', closeCaseFileDrawer);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCaseFileDrawer();
        if (finaleModal && !finaleModal.hidden) finaleModal.hidden = true;
        if (puzzleModal && !puzzleModal.hidden) {
          puzzleModal.hidden = true;
          state.activePuzzleLock = null;
        }
      }
    });
  }

  async function init() {
    setupReduceEffects();
    runBootSequence();
    setupLocksAndModals();

    const muteBtn = document.getElementById('mute-btn');
    const muteIcon = document.getElementById('mute-icon');
    const muteText = document.getElementById('mute-text');
    muteBtn?.addEventListener('click', () => {
      const muted = window.VaultAudio ? window.VaultAudio.toggleMute() : true;
      state.muted = muted;
      muteBtn.setAttribute('aria-pressed', String(muted));
      if (muteIcon) muteIcon.textContent = muted ? '🔇' : '🔊';
      if (muteText) muteText.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    });

    try {
      const resp = await fetch('../shared/content.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
      populateSemanticSR(state.data);
      renderKeycards(state.data);
      updateAccessHUD();
    } catch (err) {
      console.error('Failed to load ../shared/content.json:', err);
    }
  }

  window.__vaultState = state;
  window.__vaultHelpers = { escapeHtml, resolveRelativePath, renderKeycards, updateAccessHUD, openCaseFileDrawer, closeCaseFileDrawer, unlockLock };
  document.addEventListener('DOMContentLoaded', init);
})();
