(() => {
  'use strict';

  const LENSES = {
    general: {
      eyebrow: 'ONE DAY IN THE STUDIO',
      headline: 'Software built with care, from dawn to ship.',
      sub: '4th-year CSE student & full-stack developer building web apps, data tools, and intelligent software.',
      accent: '#ff6a1a',
      glow: 'rgba(255, 106, 26, 0.28)',
      ctaLabel: 'Explore Work',
      ctaHref: '#work',
      workSub: 'Selected full-stack, data, and AI-enabled builds from verified data.',
      order: ['NovaSift', 'CineMatch', 'DevBoard', 'NeonTalk', 'VisualDSA', 'RetroScrape', 'Litera', 'SiftShield'],
      title: 'Dev Patel — One Day in the Studio',
      desc: 'Portfolio of Dev Patel: full-stack developer and aspiring AI engineer.'
    },
    workshop: {
      eyebrow: 'CH 03.1 // THE WORKSHOP',
      headline: 'Full-stack & web systems, crafted end to end.',
      sub: 'Real-time backends, componentized React interfaces, and vanilla JavaScript platforms built from scratch.',
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.28)',
      ctaLabel: 'Inspect Web Builds',
      ctaHref: '#work',
      workSub: 'Ordered for web and full-stack engineering: real-time apps, React dashboards, and Canvas UIs.',
      order: ['NeonTalk', 'DevBoard', 'Litera', 'VisualDSA', 'NovaSift', 'CineMatch', 'RetroScrape', 'SiftShield'],
      title: 'The Workshop — Dev Patel | Full-Stack & Web',
      desc: 'Full-stack and web projects by Dev Patel: NeonTalk, DevBoard, Litera, and VisualDSA.'
    },
    'engine-room': {
      eyebrow: 'CH 03.2 // THE ENGINE ROOM',
      headline: 'Data pipelines, algorithms & automation.',
      sub: 'CLI scrapers, cosine-similarity recommenders, algorithm visualizers, and evaluation harnesses.',
      accent: '#2ee6d6',
      glow: 'rgba(46, 230, 214, 0.28)',
      ctaLabel: 'Inspect Data & Algos',
      ctaHref: '#work',
      workSub: 'Ordered for data, automation, and algorithms.',
      order: ['RetroScrape', 'CineMatch', 'VisualDSA', 'SiftShield', 'NovaSift', 'DevBoard', 'NeonTalk', 'Litera'],
      title: 'The Engine Room — Dev Patel | Data & Automation',
      desc: 'Data, automation, and algorithm projects by Dev Patel: RetroScrape, CineMatch, VisualDSA.'
    },
    launchpad: {
      eyebrow: 'CH 03.3 // LAUNCHPAD',
      headline: 'Shipping whole products, not just demos.',
      sub: 'Independent products built end-to-end with no tutorials and no starter templates.',
      accent: '#a78bfa',
      glow: 'rgba(167, 139, 250, 0.28)',
      ctaLabel: 'Explore Products',
      ctaHref: '#work',
      workSub: 'Leading with NovaSift and shipped standalone products.',
      order: ['NovaSift', 'DevBoard', 'CineMatch', 'Litera', 'NeonTalk', 'RetroScrape', 'VisualDSA', 'SiftShield'],
      title: 'Launchpad — Dev Patel | Products & Builds',
      desc: 'Product-focused portfolio of Dev Patel, leading with NovaSift.'
    },
    studio: {
      eyebrow: 'CH 03.4 // THE STUDIO',
      headline: 'From initial brief through deployment.',
      sub: 'Freelance web developer delivering landing pages, portfolio sites, and simple tools with a five-gate workflow.',
      accent: '#ff6a1a',
      glow: 'rgba(255, 106, 26, 0.3)',
      ctaLabel: 'Start a project',
      ctaHref: 'mailto:pateldev2317@gmail.com?subject=Project%20Inquiry%20%E2%80%94%20Dev%20Patel',
      workSub: 'Client-ready interfaces, dashboards, and focused tools.',
      order: ['DevBoard', 'NeonTalk', 'Litera', 'NovaSift', 'CineMatch', 'VisualDSA', 'RetroScrape', 'SiftShield'],
      title: 'The Studio — Hire Dev Patel for a Project',
      desc: 'Freelance web development and five-gate engineering workflow by Dev Patel.'
    }
  };

  const state = {
    data: null,
    lensKey: 'general'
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

  function getActiveLensKey() {
    const hash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    return LENSES[hash] ? hash : 'general';
  }

  function renderSplitHeadline(el, text) {
    if (!el) return;
    const words = text.split(/\s+/);
    el.innerHTML = words
      .map((w, i) => `<span class="split-word" style="transition-delay:${i * 45}ms">${escapeHtml(w)}</span>`)
      .join(' ');
    window.requestAnimationFrame(() => {
      el.querySelectorAll('.split-word').forEach((s) => s.classList.add('in'));
    });
  }

  function applyLens() {
    const key = getActiveLensKey();
    state.lensKey = key;
    const lens = LENSES[key];

    document.documentElement.style.setProperty('--lens-accent', lens.accent);
    document.documentElement.style.setProperty('--lens-glow', lens.glow);

    document.title = lens.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', lens.desc);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', lens.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', lens.desc);

    const eyebrow = document.getElementById('lens-eyebrow');
    const headline = document.getElementById('hero-headline');
    const sub = document.getElementById('hero-subheading');
    const cta = document.getElementById('hero-primary-cta');
    const workSub = document.getElementById('work-subtitle');

    if (eyebrow) eyebrow.textContent = lens.eyebrow;
    renderSplitHeadline(headline, lens.headline);
    if (sub) sub.textContent = lens.sub;
    if (cta) {
      cta.textContent = lens.ctaLabel;
      cta.href = lens.ctaHref;
    }
    if (workSub) workSub.textContent = lens.workSub;

    document.querySelectorAll('.lens-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.lens === key);
    });

    if (state.data && typeof window.__renderMoreSections === 'function') {
      window.__renderMoreSections(state.data, lens);
    }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sortProjectsByLens(projects, lens) {
    const order = lens.order || [];
    return [...projects].sort((a, b) => {
      const ia = order.indexOf(a.name);
      const ib = order.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }

  function openProjectModal(project, triggerEl) {
    const modal = document.getElementById('project-modal');
    const tagEl = document.getElementById('modal-tag');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!modal || !titleEl || !bodyEl) return;

    state.lastFocus = triggerEl || document.activeElement;
    if (tagEl) {
      tagEl.textContent = project.status === 'IN PROGRESS' ? 'IN PROGRESS // PROTOTYPE' : `${project.channel || 'PROJECT'} // SPEC`;
    }
    titleEl.textContent = project.name;

    const btns = [];
    if (project.github) {
      btns.push(`<a class="btn btn-accent" href="${escapeHtml(project.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`);
    }
    if (project.live) {
      btns.push(`<a class="btn btn-glass" href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`);
    }

    bodyEl.innerHTML = `
      ${project.status === 'IN PROGRESS' ? '<div class="work-badge work-badge--wip" style="justify-self:start;">IN PROGRESS — no evaluation results claimed</div>' : ''}
      <p class="modal-desc">${escapeHtml(project.description)}</p>
      <div>
        <div class="mono-label" style="margin-bottom:8px;">TECH STACK</div>
        <div class="chip-row">${(project.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}</div>
      </div>
      ${btns.length ? `<div class="modal-actions">${btns.join('')}</div>` : ''}
    `;

    modal.hidden = false;
    document.getElementById('modal-close')?.focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
      state.lastFocus.focus();
    }
  }

  function setupCardTilt(card) {
    if (reducedMotion || window.innerWidth <= 760) return;
    const glare = card.querySelector('.card-glare');

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width);
      const py = (e.clientY - r.top) / Math.max(1, r.height);
      const rx = (0.5 - py) * 8;
      const ry = (px - 0.5) * 10;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.18), transparent 62%)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }

  function updatePinnedWorkLayout() {
    const track = document.getElementById('work-pin-track');
    const rail = document.getElementById('work-rail');
    if (!track || !rail) return;

    const canPin = !reducedMotion && window.innerWidth > 900;
    if (!canPin) {
      track.classList.remove('pinned');
      track.style.height = '';
      rail.style.transform = '';
      return;
    }

    const maxShift = Math.max(0, rail.scrollWidth - window.innerWidth + 120);
    if (maxShift <= 40) {
      track.classList.remove('pinned');
      track.style.height = '';
      rail.style.transform = '';
      return;
    }

    track.classList.add('pinned');
    track.style.height = `${window.innerHeight + maxShift}px`;
    const rect = track.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, maxShift)));
    rail.style.transform = `translate3d(${(-progress * maxShift).toFixed(1)}px, 0, 0)`;
  }

  function renderWorkGallery(data, lens) {
    const rail = document.getElementById('work-rail');
    if (!rail) return;

    const projects = sortProjectsByLens(data.projects || [], lens);
    rail.innerHTML = projects
      .map((p, idx) => {
        const isWip = p.status === 'IN PROGRESS';
        return `
          <button type="button" class="work-card glass-panel ${isWip ? 'work-card--wip' : ''}" data-proj-idx="${idx}">
            <div class="card-glare" aria-hidden="true"></div>
            <div>
              <div class="work-card-top">
                <span class="mono-label">${String(idx + 1).padStart(2, '0')}</span>
                <span class="work-badge ${isWip ? 'work-badge--wip' : ''}">${isWip ? 'IN PROGRESS' : escapeHtml(p.channel || 'BUILD')}</span>
              </div>
              <h3 class="work-card-title">${escapeHtml(p.name)}</h3>
              <p class="work-card-desc">${escapeHtml(p.description)}</p>
            </div>
            <div>
              <div class="chip-row" style="margin-bottom:12px;">
                ${(p.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
              </div>
              <span class="work-card-foot">Inspect details →</span>
            </div>
          </button>
        `;
      })
      .join('');

    rail.querySelectorAll('.work-card').forEach((card) => {
      const idx = Number(card.dataset.projIdx);
      const proj = projects[idx];
      if (!proj) return;
      setupCardTilt(card);
      card.addEventListener('click', () => openProjectModal(proj, card));
    });

    window.requestAnimationFrame(updatePinnedWorkLayout);
  }

  const FIVE_GATES = [
    { step: 1, name: 'Frame', detail: 'Turn a vague request into a clear user, constraint and success condition.' },
    { step: 2, name: 'Prototype', detail: 'Build the smallest honest version that proves the risky part.' },
    { step: 3, name: 'Engineer', detail: 'Connect interface, data and backend with maintainable boundaries.' },
    { step: 4, name: 'Evaluate', detail: 'Test behavior, edge cases and the quality of AI output.' },
    { step: 5, name: 'Ship', detail: 'Polish, deploy and learn from real use.' }
  ];

  function renderProcess() {
    const stage = document.getElementById('process-stage');
    if (!stage) return;

    stage.innerHTML = `
      <svg class="process-svg" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 40 40 C 200 10, 320 70, 500 40 C 680 10, 800 70, 960 40" fill="none" stroke="rgba(244,242,237,0.16)" stroke-width="4" stroke-linecap="round"/>
        <path id="process-glow-path" d="M 40 40 C 200 10, 320 70, 500 40 C 680 10, 800 70, 960 40" fill="none" stroke="var(--lens-accent)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="40" cy="40" r="6" fill="var(--lens-accent)"/>
        <circle cx="270" cy="40" r="6" fill="var(--lens-accent)"/>
        <circle cx="500" cy="40" r="6" fill="var(--lens-accent)"/>
        <circle cx="730" cy="40" r="6" fill="var(--lens-accent)"/>
        <circle cx="960" cy="40" r="6" fill="var(--lens-accent)"/>
      </svg>
      <div class="process-gates-grid">
        ${FIVE_GATES.map(
          (g) => `
          <article class="gate-card" data-gate="${g.step}">
            <div class="gate-num">GATE 0${g.step}</div>
            <h3 class="gate-title">${g.name}</h3>
            <p class="gate-desc">${g.detail}</p>
          </article>
        `
        ).join('')}
      </div>
    `;

    const path = document.getElementById('process-glow-path');
    if (path && typeof path.getTotalLength === 'function') {
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = reducedMotion ? '0' : `${len}`;
    }
  }

  function renderSkills(data) {
    const legend = document.getElementById('skills-legend');
    const field = document.getElementById('skills-field');
    if (!legend || !field) return;

    const levels = [
      { key: 'Most days', desc: 'Daily languages & tools', depth: 1.0 },
      { key: 'In projects', desc: 'Used in shipped builds', depth: 0.7 },
      { key: 'Coursework', desc: 'Academic foundations', depth: 0.5 },
      { key: 'Training', desc: 'Active AI focus', depth: 0.9 }
    ];

    legend.innerHTML = levels
      .map((l) => `<span class="legend-item"><span class="legend-dot" style="opacity:${l.depth};"></span><strong>${escapeHtml(l.key)}</strong> — ${escapeHtml(l.desc)}</span>`)
      .join('');

    const skills = data.skills || {};
    field.innerHTML = levels
      .filter((l) => Array.isArray(skills[l.key]))
      .map(
        (l, idx) => `
        <div class="skill-group-card glass-panel" data-parallax-depth="${idx % 2 === 0 ? 12 : -12}">
          <h3 class="skill-group-title">${escapeHtml(l.key)}</h3>
          <div class="chip-row">
            ${skills[l.key]
              .map((item, j) => `<span class="floating-chip" data-chip-depth="${(j % 3) - 1}">${escapeHtml(item)}</span>`)
              .join('')}
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderCertificates(data) {
    const fan = document.getElementById('certs-fan');
    if (!fan) return;

    const cards = (data.certificates || []).map(
      (c, i) => `
      <article class="cert-card glass-panel" data-fan-idx="${i}">
        <span class="mono-label">CERTIFICATE 0${i + 1}</span>
        <h3 class="cert-title">${escapeHtml(c.title)}</h3>
        <p class="cert-meta">${escapeHtml(c.issuer)} · ${escapeHtml(c.date)}</p>
      </article>
    `
    );

    if ((data.inProgressCoursework || []).length) {
      cards.push(`
        <article class="cert-card cert-card--wip glass-panel" data-fan-idx="${cards.length}">
          <span class="work-badge work-badge--wip">IN PROGRESS</span>
          <h3 class="cert-title">AI/ML Coursework</h3>
          <p class="cert-meta">${escapeHtml(data.inProgressCoursework.join(', '))}</p>
        </article>
      `);
    }

    fan.innerHTML = cards.join('');
  }

  function renderAbout(data) {
    const container = document.getElementById('about-timeline');
    if (!container) return;

    const eduHtml = (data.education || [])
      .map(
        (e) => `
        <div class="timeline-item">
          <div class="mono-label">${escapeHtml(e.dates)} · ${escapeHtml(e.yearOfStudy)}</div>
          <h3 class="timeline-title">${escapeHtml(e.degree)}</h3>
          <p class="timeline-sub">${escapeHtml(e.institution)}, ${escapeHtml(e.location)}</p>
          <p class="timeline-sub" style="margin-top:4px;">Coursework: ${escapeHtml((e.relevantCoursework || []).join(', '))}</p>
        </div>
      `
      )
      .join('');

    const expHtml = (data.experience || [])
      .map(
        (x) => `
        <div class="timeline-item">
          <div class="mono-label">${escapeHtml(x.dates)} · EXPERIENCE</div>
          <h3 class="timeline-title">${escapeHtml(x.role)}</h3>
          <ul class="notes-stack">
            ${(x.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>
      `
      )
      .join('');

    const notesHtml = (data.additionalNotes || []).map((n) => `<li>${escapeHtml(n)}</li>`).join('');

    container.innerHTML = `
      <div class="timeline-card glass-panel">
        <span class="mono-eyebrow" style="display:block;margin-bottom:14px;">EDUCATION &amp; FREELANCE</span>
        ${eduHtml}
        ${expHtml}
      </div>
      <div class="timeline-card glass-panel">
        <span class="mono-eyebrow" style="display:block;margin-bottom:8px;">INDEPENDENT BUILDS</span>
        <ul class="notes-stack">${notesHtml}</ul>
      </div>
    `;
  }

  function updateScrollDrivenSections() {
    if (reducedMotion) return;

    // 1. Process glowing path draw
    const stage = document.getElementById('process-stage');
    const path = document.getElementById('process-glow-path');
    if (stage && path && typeof path.getTotalLength === 'function') {
      const len = path.getTotalLength();
      const r = stage.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - r.top) / Math.max(1, r.height + window.innerHeight * 0.35)));
      path.style.strokeDashoffset = `${(len * (1 - p)).toFixed(1)}`;
      stage.querySelectorAll('.gate-card').forEach((g, idx) => {
        g.classList.toggle('lit', p >= idx / 5);
      });
    }

    // 2. Skills depth parallax (desktop only)
    if (window.innerWidth > 760) {
      document.querySelectorAll('.skill-group-card').forEach((card) => {
        const r = card.getBoundingClientRect();
        const centerDist = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const depth = Number(card.dataset.parallaxDepth || 0);
        card.style.transform = `translate3d(0, ${(centerDist * depth).toFixed(1)}px, 0)`;
      });
    }

    // 3. Certificates fan-out on scroll
    const fan = document.getElementById('certs-fan');
    if (fan && window.innerWidth > 760) {
      const r = fan.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.9 - r.top) / Math.max(1, window.innerHeight * 0.55)));
      const cards = Array.from(fan.querySelectorAll('.cert-card'));
      const mid = (cards.length - 1) / 2;
      cards.forEach((c, i) => {
        const offset = i - mid;
        const rot = offset * 3.5 * p;
        const ty = Math.abs(offset) * 5 * p;
        c.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });
    }
  }

  function renderContact(data, lens) {
    const card = document.getElementById('contact-card');
    if (!card) return;

    const links = data.links || {};
    const resumeHref = links.resume ? resolveRelativePath(links.resume) : '';
    const isStudio = state.lensKey === 'studio';
    const mailHref = links.email
      ? `mailto:${escapeHtml(links.email)}${isStudio ? '?subject=Project%20Inquiry%20%E2%80%94%20Dev%20Patel' : ''}`
      : '';

    const ctaHeading = isStudio
      ? 'Ready to start a project together?'
      : 'Send a note before the lights go out.';
    const ctaText = isStudio
      ? `Freelance Web Developer (${escapeHtml(data.experience?.[0]?.dates || '2024 – Present')}) — ${escapeHtml(data.location)}.`
      : `${escapeHtml(data.name)} — ${escapeHtml(data.role)}. ${escapeHtml(data.location)}.`;

    const buttons = [
      mailHref ? `<a class="btn btn-accent magnetic" href="${mailHref}">${isStudio ? 'Start a project' : `Email: ${escapeHtml(links.email)}`}</a>` : '',
      links.email ? `<button id="more-copy-email" class="btn btn-glass magnetic" type="button">Copy Email</button>` : '',
      resumeHref ? `<a class="btn btn-glass magnetic" href="${escapeHtml(resumeHref)}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>` : '',
      links.github ? `<a class="btn btn-glass magnetic" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '',
      links.linkedin ? `<a class="btn btn-glass magnetic" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>` : ''
    ]
      .filter(Boolean)
      .join('');

    card.innerHTML = `
      <span class="mono-eyebrow">06 // NIGHTFALL CONTACT</span>
      <h2 id="contact-heading" class="contact-title">${ctaHeading}</h2>
      <p class="contact-sub">${ctaText}</p>
      <div class="contact-actions">${buttons}</div>
      <p id="more-copy-status" class="copy-status" role="status" aria-live="polite"></p>
    `;

    card.querySelector('#more-copy-email')?.addEventListener('click', async () => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(links.email);
      } catch {}
      const status = card.querySelector('#more-copy-status');
      if (status) status.textContent = `Copied: ${links.email}`;
    });

    setupMagneticButtons();
  }

  function setupMagneticButtons() {
    if (reducedMotion || window.innerWidth <= 760) return;
    document.querySelectorAll('.magnetic').forEach((btn) => {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = '1';
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  window.__renderMoreSections = (data, lens) => {
    renderWorkGallery(data, lens);
    renderProcess();
    renderSkills(data);
    renderCertificates(data);
    renderAbout(data);
    renderContact(data, lens);
    setupMagneticButtons();
    window.requestAnimationFrame(updateScrollDrivenSections);
  };

  async function init() {
    applyLens();
    window.addEventListener('hashchange', applyLens);
    window.addEventListener('scroll', () => {
      updatePinnedWorkLayout();
      updateScrollDrivenSections();
    }, { passive: true });
    window.addEventListener('resize', () => {
      updatePinnedWorkLayout();
      updateScrollDrivenSections();
    }, { passive: true });

    document.getElementById('modal-close')?.addEventListener('click', closeProjectModal);
    document.getElementById('project-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeProjectModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });

    try {
      const resp = await fetch('../shared/content.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();

      const summaryEl = document.getElementById('hero-summary');
      const resumeEl = document.getElementById('hero-resume-cta');
      const footerEl = document.getElementById('footer-identity');

      if (summaryEl) summaryEl.textContent = state.data.summary;
      if (resumeEl && state.data.links?.resume) {
        resumeEl.href = resolveRelativePath(state.data.links.resume);
      }
      if (footerEl) footerEl.textContent = `${state.data.name} // ONE DAY IN THE STUDIO`;

      applyLens();
    } catch (err) {
      console.error('Failed to load ../shared/content.json:', err);
    }
  }

  window.__moreState = state;
  window.__moreLenses = LENSES;
  window.__moreHelpers = { escapeHtml, resolveRelativePath };
  document.addEventListener('DOMContentLoaded', init);
})();
