(() => {
  'use strict';

  const PROJECT_SLOT_MAP = {
    NovaSift: { slot: 'brain', label: 'BRAIN', ability: 'Neural core online — ready for cognitive routing.' },
    CineMatch: { slot: 'eyes', label: 'EYES', ability: 'Optical sensors active — eyes now track your cursor.' },
    SiftShield: { slot: 'shield', label: 'SHIELD ARM', ability: 'Prototype shield scaffolding mounted (IN PROGRESS).' },
    RetroScrape: { slot: 'hands', label: 'HANDS', ability: 'Manipulator hands attached and articulated.' },
    NeonTalk: { slot: 'voice', label: 'VOICE BOX', ability: 'Voice synthesizer module active.' },
    VisualDSA: { slot: 'legs', label: 'LEGS', ability: 'Hydraulic legs and hover thrusters mounted.' },
    DevBoard: { slot: 'backpack', label: 'BACKPACK', ability: 'Telemetry reactor pack attached.' },
    Litera: { slot: 'antenna', label: 'ANTENNA', ability: 'Long-range beacon antenna mounted.' }
  };

  const SKILL_CHARGE_LEVELS = {
    'Most days': 92,
    'In projects': 80,
    Training: 72,
    Coursework: 64
  };

  const state = {
    data: null,
    parts: [],
    installed: new Set(),
    selectedPartId: null,
    reduceEffects: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    muted: true,
    booted: false,
    finaleShown: false,
    beltOffset: 0,
    beltPaused: false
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

  function buildPartsFromData(data) {
    const parts = [];
    const projects = data.projects || [];

    for (const proj of projects) {
      const mapping = PROJECT_SLOT_MAP[proj.name] || {
        slot: `aux-${proj.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: 'AUX MODULE',
        ability: `${proj.name} module installed.`
      };
      parts.push({
        id: `part-${mapping.slot}`,
        slot: mapping.slot,
        slotLabel: mapping.label,
        title: proj.name,
        kind: 'project',
        status: proj.status || '',
        ability: mapping.ability,
        requiresBrainTraining: mapping.slot === 'brain',
        project: proj
      });
    }

    parts.push({
      id: 'part-power',
      slot: 'power',
      slotLabel: 'POWER CELLS',
      title: 'Skills',
      kind: 'skills',
      status: '',
      ability: 'Core power cells charged across 4 skill levels.',
      skills: data.skills || {}
    });

    parts.push({
      id: 'part-memory',
      slot: 'memory',
      slotLabel: 'MEMORY CHIPS',
      title: 'Certificates',
      kind: 'certificates',
      status: '',
      ability: 'Credential memory chips slotted into chassis.',
      certificates: data.certificates || [],
      inProgressCoursework: data.inProgressCoursework || []
    });

    return parts;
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
        return `
          <li>
            <h3>${escapeHtml(p.name)}${p.status ? ` (${escapeHtml(p.status)})` : ''}</h3>
            <p>${escapeHtml(p.description)}</p>
            <p>Tech: ${escapeHtml((p.tech || []).join(', '))}</p>
            ${links ? `<p>${links}</p>` : ''}
          </li>
        `;
      })
      .join('');

    const skillsHtml = Object.entries(data.skills || {})
      .map(([tier, list]) => `<li><strong>${escapeHtml(tier)}:</strong> ${escapeHtml(list.join(', '))}</li>`)
      .join('');

    const certsHtml = (data.certificates || [])
      .map((c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</li>`)
      .join('');

    const eduHtml = (data.education || [])
      .map(
        (e) =>
          `<li>${escapeHtml(e.degree)} — ${escapeHtml(e.institution)}, ${escapeHtml(e.location)} (${escapeHtml(e.dates)}, ${escapeHtml(e.yearOfStudy)}). Coursework: ${escapeHtml((e.relevantCoursework || []).join(', '))}</li>`
      )
      .join('');

    const expHtml = (data.experience || [])
      .map((x) => `<li>${escapeHtml(x.role)} (${escapeHtml(x.dates)}): ${escapeHtml((x.highlights || []).join(' '))}</li>`)
      .join('');

    const links = data.links || {};
    sr.innerHTML = `
      <h1>${escapeHtml(data.name)} — ${escapeHtml(data.role)}</h1>
      <p>${escapeHtml(data.summary)}</p>
      <p>${escapeHtml(data.location)}</p>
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

  function updatePowerMeter() {
    const total = state.parts.length || 10;
    const count = state.installed.size;
    const label = document.getElementById('power-label');
    const track = document.getElementById('power-track');
    const fill = document.getElementById('power-fill');

    if (label) label.textContent = `POWER ${count}/${total}`;
    if (track) {
      track.setAttribute('aria-valuemax', String(total));
      track.setAttribute('aria-valuenow', String(count));
    }
    if (fill) {
      fill.style.width = `${Math.round((count / total) * 100)}%`;
    }
  }

  function updateSelectionUI() {
    const statusEl = document.getElementById('selected-part-status');
    const dropzone = document.getElementById('robot-dropzone');
    const selected = state.parts.find((p) => p.id === state.selectedPartId);

    document.querySelectorAll('.part-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.partId === state.selectedPartId);
    });

    if (selected && !state.installed.has(selected.id)) {
      if (statusEl) statusEl.textContent = `Selected: ${selected.slotLabel} (${selected.title}) — Tap robot to install`;
      dropzone?.classList.add('drop-ready');
    } else {
      if (statusEl) statusEl.textContent = state.installed.size === state.parts.length ? 'All parts installed' : 'No part selected';
      dropzone?.classList.remove('drop-ready');
    }
  }

  function renderConveyor() {
    const belt = document.getElementById('conveyor-belt');
    if (!belt) return;

    belt.innerHTML = state.parts
      .map((part) => {
        const isInstalled = state.installed.has(part.id);
        const isWip = part.status === 'IN PROGRESS';
        const subText = isInstalled
          ? 'Installed (click to inspect)'
          : isWip
            ? 'IN PROGRESS prototype'
            : part.kind === 'project'
              ? (part.project.tech || []).slice(0, 2).join(' · ')
              : part.kind === 'skills'
                ? '4 skill levels'
                : `${part.certificates.length} verified`;

        return `
          <button
            type="button"
            class="part-card ${isInstalled ? 'installed' : ''}"
            data-part-id="${escapeHtml(part.id)}"
            draggable="${isInstalled ? 'false' : 'true'}"
            role="listitem"
            aria-label="${escapeHtml(part.slotLabel)}: ${escapeHtml(part.title)}${isInstalled ? ' (installed, press Enter to inspect)' : ' (press Enter to install)'}"
          >
            <span class="part-slot-tag ${isWip ? 'part-slot-tag--wip' : ''}">${escapeHtml(part.slotLabel)}${isWip ? ' · WIP' : ''}</span>
            <span class="part-name">${escapeHtml(part.title)}</span>
            <span class="part-sub">${escapeHtml(subText)}</span>
          </button>
        `;
      })
      .join('');

    belt.querySelectorAll('.part-card').forEach((card) => {
      const partId = card.dataset.partId;
      const part = state.parts.find((p) => p.id === partId);
      if (!part) return;

      card.addEventListener('dragstart', (e) => {
        if (state.installed.has(part.id)) {
          e.preventDefault();
          return;
        }
        state.selectedPartId = part.id;
        updateSelectionUI();
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', part.id);
          e.dataTransfer.effectAllowed = 'move';
        }
      });

      card.addEventListener('click', () => {
        window.FactoryAudio?.playClick();
        if (state.installed.has(part.id)) {
          openPartDrawer(part);
          return;
        }
        state.selectedPartId = state.selectedPartId === part.id ? null : part.id;
        updateSelectionUI();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (state.installed.has(part.id)) {
            openPartDrawer(part);
          } else {
            attemptInstallPart(part);
          }
        }
      });
    });

    updateSelectionUI();
  }

  function openPartDrawer(part) {
    const drawer = document.getElementById('part-drawer');
    const slotEl = document.getElementById('drawer-slot');
    const titleEl = document.getElementById('drawer-title');
    const bodyEl = document.getElementById('drawer-body');
    if (!drawer || !slotEl || !titleEl || !bodyEl) return;

    slotEl.textContent = `${part.slotLabel} // ${part.ability}`;
    titleEl.textContent = part.title;

    const resumeUrl = state.data?.links?.resume ? resolveRelativePath(state.data.links.resume) : '';

    if (part.kind === 'project') {
      const p = part.project;
      const isWip = p.status === 'IN PROGRESS';
      const actionLinks = [];
      if (p.github) {
        actionLinks.push(`<a class="btn btn-primary btn-small" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`);
      }
      if (p.live) {
        actionLinks.push(`<a class="btn btn-secondary btn-small" href="${escapeHtml(p.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`);
      }
      if (p.name === 'NovaSift' && resumeUrl) {
        actionLinks.push(`<a class="btn btn-ghost btn-small" href="${escapeHtml(resumeUrl)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>`);
      }

      bodyEl.innerHTML = `
        ${isWip ? '<div class="wip-banner">IN PROGRESS — Prototype scaffolding only; no evaluation results claimed.</div>' : ''}
        <p class="drawer-desc">${escapeHtml(p.description)}</p>
        <div>
          <div class="spec-label" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);margin-bottom:8px;">TECH STACK</div>
          <div class="chip-row">${(p.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}</div>
        </div>
        ${actionLinks.length ? `<div class="drawer-actions">${actionLinks.join('')}</div>` : ''}
      `;
    } else if (part.kind === 'skills') {
      const tierOrder = ['Training', 'Most days', 'In projects', 'Coursework'];
      const tiers = tierOrder.filter((t) => Array.isArray(part.skills[t]));
      bodyEl.innerHTML = tiers
        .map((tier) => {
          const pct = SKILL_CHARGE_LEVELS[tier] || 70;
          return `
            <div class="skill-tier-box">
              <div class="tier-charge-head">
                <span>${escapeHtml(tier)}</span>
                <span class="charge-bar" aria-label="Charge level ${pct}%"><span style="width:${pct}%"></span></span>
              </div>
              <div class="chip-row">${part.skills[tier].map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join('')}</div>
            </div>
          `;
        })
        .join('');
    } else if (part.kind === 'certificates') {
      const certsHtml = (part.certificates || [])
        .map(
          (c) => `
          <div class="skill-tier-box">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:2px;">${escapeHtml(c.title)}</div>
            <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--cyan);">${escapeHtml(c.issuer)} · ${escapeHtml(c.date)}</div>
          </div>
        `
        )
        .join('');
      const courseworkHtml = (part.inProgressCoursework || []).length
        ? `<div class="wip-banner">In-progress AI/ML coursework: ${escapeHtml(part.inProgressCoursework.join(', '))}</div>`
        : '';
      const resumeHtml = resumeUrl
        ? `<div class="drawer-actions"><a class="btn btn-primary btn-small" href="${escapeHtml(resumeUrl)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a></div>`
        : '';
      bodyEl.innerHTML = `${certsHtml}${courseworkHtml}${resumeHtml}`;
    }

    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.focus();
  }

  function closePartDrawer() {
    const drawer = document.getElementById('part-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function triggerInstallJuice(part) {
    const stage = document.getElementById('factory-stage');
    const dropzone = document.getElementById('robot-dropzone');
    if (dropzone && window.FactoryBg) {
      const r = dropzone.getBoundingClientRect();
      window.FactoryBg.spawnBurst(r.left + r.width / 2, r.top + r.height * 0.48, 22);
    }
    if (stage && !state.reduceEffects) {
      stage.classList.remove('shake');
      void stage.offsetWidth;
      stage.classList.add('shake');
    }
    if (part.slot === 'voice') {
      window.FactoryAudio?.playVoiceBeep();
    } else {
      window.FactoryAudio?.playInstall();
    }
  }

  function commitInstallPart(part) {
    state.installed.add(part.id);
    if (state.selectedPartId === part.id) state.selectedPartId = null;

    const svgGroup = document.querySelector(`.robot-part[data-part="${part.slot}"]`);
    svgGroup?.classList.add('installed');

    const hintEl = document.getElementById('unit-hint');
    if (hintEl) hintEl.textContent = part.ability;

    triggerInstallJuice(part);
    updatePowerMeter();
    renderConveyor();
    openPartDrawer(part);

    if (state.installed.size === state.parts.length && !state.finaleShown) {
      state.finaleShown = true;
      window.setTimeout(() => {
        if (typeof window.__triggerFoundryFinale === 'function') {
          window.__triggerFoundryFinale();
        }
      }, 450);
    }
  }

  function attemptInstallPart(part) {
    if (!part || state.installed.has(part.id)) return;
    if (part.requiresBrainTraining && typeof window.__openBrainTrainer === 'function') {
      window.__openBrainTrainer(() => commitInstallPart(part));
      return;
    }
    commitInstallPart(part);
  }

  function setupDropZone() {
    const dropzone = document.getElementById('robot-dropzone');
    if (!dropzone) return;

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      const id = e.dataTransfer?.getData('text/plain') || state.selectedPartId;
      const part = state.parts.find((p) => p.id === id);
      if (part) attemptInstallPart(part);
    });

    const installSelected = () => {
      if (!state.selectedPartId) return;
      const part = state.parts.find((p) => p.id === state.selectedPartId);
      if (part) attemptInstallPart(part);
    };

    dropzone.addEventListener('click', installSelected);
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        installSelected();
      }
    });
  }

  function setupConveyorAnimation() {
    const viewport = document.getElementById('conveyor-viewport');
    if (!viewport) return;

    viewport.addEventListener('pointerenter', () => { state.beltPaused = true; });
    viewport.addEventListener('pointerleave', () => { state.beltPaused = false; });
    viewport.addEventListener('focusin', () => { state.beltPaused = true; });
    viewport.addEventListener('focusout', () => { state.beltPaused = false; });

    let dir = 1;
    const step = () => {
      if (state.booted && !state.reduceEffects && !state.beltPaused && !state.selectedPartId && !document.hidden) {
        const maxScroll = viewport.scrollWidth - viewport.clientWidth;
        if (maxScroll > 12) {
          viewport.scrollLeft += 0.45 * dir;
          if (viewport.scrollLeft >= maxScroll - 1) dir = -1;
          else if (viewport.scrollLeft <= 1) dir = 1;
        }
      }
      window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  function runBootSequence() {
    const screen = document.getElementById('boot-screen');
    const line = document.getElementById('boot-terminal-text');
    const startBtn = document.getElementById('boot-start-btn');
    if (!screen || !line || !startBtn) return;

    const msg = 'FOUNDRY ONLINE. OPERATOR DETECTED.';
    if (state.reduceEffects) {
      line.textContent = msg;
    } else {
      let i = 0;
      const timer = window.setInterval(() => {
        i++;
        line.textContent = msg.slice(0, i);
        if (i >= msg.length) window.clearInterval(timer);
      }, 28);
    }

    const dismiss = () => {
      state.booted = true;
      screen.hidden = true;
      window.FactoryAudio?.playClick();
      document.querySelector('.part-card')?.focus();
    };

    startBtn.addEventListener('click', dismiss);
    screen.addEventListener('click', (e) => {
      if (e.target === screen) dismiss();
    });
  }

  function setupReduceEffectsControl() {
    const btn = document.getElementById('reduce-btn');
    if (!btn) return;
    const apply = () => {
      document.body.classList.toggle('reduce-effects', state.reduceEffects);
      btn.setAttribute('aria-pressed', String(state.reduceEffects));
      window.FactoryBg?.setReduceEffects(state.reduceEffects);
    };
    apply();
    btn.addEventListener('click', () => {
      state.reduceEffects = !state.reduceEffects;
      apply();
    });
  }

  function setupRobotEyes() {
    const svg = document.getElementById('unit-robot');
    const pupils = Array.from(document.querySelectorAll('.unit-pupil'));
    if (!svg || !pupils.length) return;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (state.reduceEffects) return;
        const r = svg.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.25;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const scale = Math.min(5.5, dist / 30) / dist;
        const tx = (dx * scale).toFixed(2);
        const ty = (dy * scale).toFixed(2);
        for (const p of pupils) {
          p.style.transform = `translate(${tx}px, ${ty}px)`;
        }
      },
      { passive: true }
    );
  }

  async function init() {
    setupReduceEffectsControl();
    runBootSequence();
    setupRobotEyes();
    setupDropZone();
    setupConveyorAnimation();

    document.getElementById('drawer-close')?.addEventListener('click', closePartDrawer);

    const muteBtn = document.getElementById('mute-btn');
    const muteIcon = document.getElementById('mute-icon');
    const muteText = document.getElementById('mute-text');
    muteBtn?.addEventListener('click', () => {
      const muted = window.FactoryAudio ? window.FactoryAudio.toggleMute() : true;
      state.muted = muted;
      muteBtn.setAttribute('aria-pressed', String(muted));
      if (muteIcon) muteIcon.textContent = muted ? '🔇' : '🔊';
      if (muteText) muteText.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    });

    const brainModal = document.getElementById('brain-modal');
    const brainMount = document.getElementById('brain-trainer-mount');
    const brainSkipBtn = document.getElementById('brain-skip-btn');
    let brainInstance = null;
    let pendingBrainDone = null;

    window.__openBrainTrainer = (onComplete) => {
      if (!brainModal || !brainMount || !window.BrainTrainer) {
        onComplete();
        return;
      }
      pendingBrainDone = onComplete;
      brainModal.hidden = false;
      brainInstance = window.BrainTrainer.mount(brainMount, () => {
        brainModal.hidden = true;
        brainInstance = null;
        const cb = pendingBrainDone;
        pendingBrainDone = null;
        if (cb) cb();
      });
    };

    const skipBrainTraining = () => {
      if (brainInstance?.destroy) brainInstance.destroy();
      brainInstance = null;
      if (brainModal) brainModal.hidden = true;
      const cb = pendingBrainDone;
      pendingBrainDone = null;
      if (cb) cb();
    };
    brainSkipBtn?.addEventListener('click', skipBrainTraining);

    const finaleModal = document.getElementById('finale-modal');
    const finaleBody = document.getElementById('finale-body');
    const finaleCloseBtn = document.getElementById('finale-close-btn');
    const openFinaleBtn = document.getElementById('open-finale-btn');

    function renderFinaleBody() {
      if (!finaleBody || !state.data) return;
      const d = state.data;
      const links = d.links || {};
      const resumeHref = links.resume ? resolveRelativePath(links.resume) : '';

      const eduHtml = (d.education || [])
        .map(
          (e) =>
            `<p class="drawer-desc"><strong>${escapeHtml(e.degree)}</strong> — ${escapeHtml(e.institution)}, ${escapeHtml(e.location)} (${escapeHtml(e.dates)}, ${escapeHtml(e.yearOfStudy)})</p>
             <p class="drawer-desc" style="margin-top:4px;font-size:12.5px;">Coursework: ${escapeHtml((e.relevantCoursework || []).join(', '))}</p>`
        )
        .join('');

      const expHtml = (d.experience || [])
        .map(
          (x) =>
            `<p class="drawer-desc"><strong>${escapeHtml(x.role)}</strong> (${escapeHtml(x.dates)})</p>
             <p class="drawer-desc" style="margin-top:4px;font-size:12.5px;">${escapeHtml((x.highlights || []).join(' '))}</p>`
        )
        .join('');

      const skillTiers = ['Training', 'Most days', 'In projects', 'Coursework']
        .filter((t) => Array.isArray(d.skills?.[t]))
        .map(
          (t) =>
            `<div style="margin-bottom:6px;"><strong style="font-size:12px;color:var(--cyan);font-family:var(--font-mono);">${escapeHtml(t)}:</strong> <span style="font-size:12.5px;color:var(--ink-soft);">${escapeHtml(d.skills[t].join(', '))}</span></div>`
        )
        .join('');

      const certsHtml = (d.certificates || [])
        .map((c) => `<div style="font-size:12.5px;color:var(--ink-soft);">• ${escapeHtml(c.title)} — ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</div>`)
        .join('');

      const contactBtns = [
        links.github ? `<a class="btn btn-primary btn-small" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '',
        links.linkedin ? `<a class="btn btn-secondary btn-small" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>` : '',
        links.email ? `<a class="btn btn-ghost btn-small" href="mailto:${escapeHtml(links.email)}">Email: ${escapeHtml(links.email)}</a>` : '',
        links.email ? `<button id="finale-copy-email" class="btn btn-ghost btn-small" type="button">Copy Email</button>` : '',
        resumeHref ? `<a class="btn btn-secondary btn-small" href="${escapeHtml(resumeHref)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>` : ''
      ]
        .filter(Boolean)
        .join('');

      const swatches = [
        { label: 'Lab Cyan', hex: '#2ee6d6' },
        { label: 'Foundry Orange', hex: '#ff6a1a' },
        { label: 'Violet Core', hex: '#9d7bff' },
        { label: 'Signal Emerald', hex: '#34d399' }
      ];

      finaleBody.innerHTML = `
        <div class="finale-block">
          <div class="finale-section-title">Summary</div>
          <p class="drawer-desc">${escapeHtml(d.summary)}</p>
        </div>
        <div class="finale-grid-2">
          <div class="finale-block">
            <div class="finale-section-title">Education</div>
            ${eduHtml}
          </div>
          <div class="finale-block">
            <div class="finale-section-title">Experience</div>
            ${expHtml}
          </div>
        </div>
        <div class="finale-grid-2">
          <div class="finale-block">
            <div class="finale-section-title">Skills</div>
            ${skillTiers}
          </div>
          <div class="finale-block">
            <div class="finale-section-title">Certificates</div>
            ${certsHtml}
          </div>
        </div>
        <div class="finale-block">
          <div class="finale-section-title">Contact &amp; Résumé</div>
          <div class="drawer-actions">${contactBtns}</div>
          <p id="finale-copy-note" aria-live="polite" style="font-family:var(--font-mono);font-size:11.5px;color:var(--cyan);margin-top:6px;"></p>
        </div>
        <div class="finale-footer-actions">
          <div class="swatch-row">
            <span class="finale-section-title" style="margin:0 6px 0 0;">Chassis Accent:</span>
            ${swatches
              .map(
                (sw, idx) =>
                  `<button type="button" class="color-swatch ${idx === 0 ? 'active' : ''}" data-hex="${sw.hex}" style="background:${sw.hex};" aria-label="Set robot color to ${sw.label}"></button>`
              )
              .join('')}
          </div>
          <button id="rebuild-robot-btn" class="btn btn-primary btn-small" type="button">Rebuild UNIT-DEV-01</button>
        </div>
      `;

      finaleBody.querySelector('#finale-copy-email')?.addEventListener('click', async () => {
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(links.email);
        } catch {}
        const note = finaleBody.querySelector('#finale-copy-note');
        if (note) note.textContent = `Copied: ${links.email}`;
      });

      finaleBody.querySelectorAll('.color-swatch').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.documentElement.style.setProperty('--robot-accent', btn.dataset.hex);
          finaleBody.querySelectorAll('.color-swatch').forEach((b) => b.classList.toggle('active', b === btn));
          window.FactoryAudio?.playClick();
        });
      });

      finaleBody.querySelector('#rebuild-robot-btn')?.addEventListener('click', () => {
        rebuildFactory();
      });
    }

    function openFinaleModal() {
      if (!finaleModal) return;
      renderFinaleBody();
      finaleModal.hidden = false;
    }

    function rebuildFactory() {
      state.installed.clear();
      state.selectedPartId = null;
      state.finaleShown = false;
      if (finaleModal) finaleModal.hidden = true;
      closePartDrawer();
      document.querySelectorAll('.robot-part').forEach((el) => el.classList.remove('installed'));
      document.getElementById('unit-robot')?.classList.remove('awakened');
      const speech = document.getElementById('speech-bubble');
      if (speech) speech.hidden = true;
      if (openFinaleBtn) openFinaleBtn.hidden = true;
      const hint = document.getElementById('unit-hint');
      if (hint) hint.textContent = 'Drag, tap, or Tab + Enter a part below to install.';
      document.documentElement.style.setProperty('--robot-accent', '#2ee6d6');
      updatePowerMeter();
      renderConveyor();
      window.FactoryAudio?.playClick();
    }

    window.__triggerFoundryFinale = () => {
      closePartDrawer();
      const robot = document.getElementById('unit-robot');
      const speech = document.getElementById('speech-bubble');
      const speechText = document.getElementById('speech-text');
      const dropzone = document.getElementById('robot-dropzone');

      robot?.classList.add('awakened');
      if (speech && speechText) {
        speechText.textContent = 'Useful software. Intelligence where it earns its place.';
        speech.hidden = false;
      }
      if (openFinaleBtn) openFinaleBtn.hidden = false;
      if (dropzone && window.FactoryBg) {
        const r = dropzone.getBoundingClientRect();
        window.FactoryBg.spawnBurst(r.left + r.width / 2, r.top + r.height * 0.35, 36);
      }
      window.FactoryAudio?.playBootFanfare();

      const delay = state.reduceEffects ? 120 : 900;
      window.setTimeout(openFinaleModal, delay);
    };

    openFinaleBtn?.addEventListener('click', openFinaleModal);
    finaleCloseBtn?.addEventListener('click', () => {
      if (finaleModal) finaleModal.hidden = true;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closePartDrawer();
        if (finaleModal && !finaleModal.hidden) finaleModal.hidden = true;
        if (brainModal && !brainModal.hidden) skipBrainTraining();
      }
    });

    try {
      const resp = await fetch('../shared/content.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
      state.parts = buildPartsFromData(state.data);
      populateSemanticSR(state.data);
      updatePowerMeter();
      renderConveyor();
    } catch (err) {
      console.error('Failed to load ../shared/content.json:', err);
    }
  }

  window.__foundryState = state;
  window.__foundryHelpers = { escapeHtml, resolveRelativePath, renderConveyor, updatePowerMeter, closePartDrawer };
  document.addEventListener('DOMContentLoaded', init);
})();
