(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AI_PROJECT_ORDER = ['NovaSift', 'CineMatch', 'SiftShield'];
  const AI_SKILL_KEYWORDS = ['ai', 'prompt', 'recommender', 'pandas', 'numpy', 'matplotlib', 'scraping'];

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isAiSkill(skill) {
    const lower = skill.toLowerCase();
    return AI_SKILL_KEYWORDS.some((kw) => lower.includes(kw));
  }

  function sortProjectsForAiAudience(projects) {
    return [...projects].sort((a, b) => {
      const ia = AI_PROJECT_ORDER.indexOf(a.name);
      const ib = AI_PROJECT_ORDER.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }

  function resolveRelativePath(path) {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:')) {
      return path;
    }
    return `../../${path.replace(/^\/+/, '')}`;
  }

  function renderHero(data) {
    const idEl = document.getElementById('hero-identity');
    const summaryEl = document.getElementById('hero-summary');
    const metaEl = document.getElementById('hero-meta');
    const resumeLinkEl = document.getElementById('hero-resume-link');
    const footerEl = document.getElementById('footer-identity');

    if (idEl) idEl.textContent = `${data.name} // ${data.role}`;
    if (summaryEl) summaryEl.textContent = data.summary;
    if (footerEl) footerEl.textContent = `${data.name} // MIND FOUNDRY`;

    if (metaEl) {
      const edu = data.education?.[0];
      const pills = [
        data.location ? `<span class="meta-pill">${escapeHtml(data.location)}</span>` : '',
        edu ? `<span class="meta-pill meta-pill--accent">${escapeHtml(edu.yearOfStudy)} (${escapeHtml(edu.dates)})</span>` : '',
        edu ? `<span class="meta-pill">${escapeHtml(edu.institution)}</span>` : ''
      ].filter(Boolean);
      metaEl.innerHTML = pills.join('');
    }

    if (resumeLinkEl && data.links?.resume) {
      resumeLinkEl.href = resolveRelativePath(data.links.resume);
    }
  }

  function renderProjects(data) {
    const container = document.getElementById('projects-belt');
    if (!container) return;

    const ordered = sortProjectsForAiAudience(data.projects || []);
    container.innerHTML = ordered
      .map((project, index) => {
        const modNum = `MOD-${String(index + 1).padStart(2, '0')}`;
        const isWip = project.status === 'IN PROGRESS';
        const isAiPriority = AI_PROJECT_ORDER.includes(project.name);

        let cardClass = 'module-card';
        let badgeHtml = '<span class="module-badge module-badge--std">SYSTEM BUILD</span>';
        if (isWip) {
          cardClass += ' module-card--wip';
          badgeHtml = '<span class="module-badge module-badge--wip">IN PROGRESS</span>';
        } else if (isAiPriority) {
          cardClass += ' module-card--ai';
          badgeHtml = '<span class="module-badge module-badge--ai">AI MODULE</span>';
        }

        const links = [];
        if (project.github) {
          links.push(
            `<a class="module-link" href="${escapeHtml(project.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
          );
        }
        if (project.live) {
          links.push(
            `<a class="module-link" href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`
          );
        }

        const actionsHtml = links.length
          ? links.join('')
          : '<span class="module-no-link">Local lab module — no external URL</span>';

        return `
          <article class="${cardClass}">
            <div>
              <div class="module-top">
                <span class="module-id">${modNum}${project.channel && project.channel !== 'IN PROGRESS' ? ` // ${escapeHtml(project.channel)}` : ''}</span>
                ${badgeHtml}
              </div>
              <h3 class="module-title">${escapeHtml(project.name)}</h3>
              <p class="module-desc">${escapeHtml(project.description)}</p>
              <div class="spec-label">Spec Sheet // Stack</div>
              <div class="chip-row">
                ${(project.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <div class="module-actions">${actionsHtml}</div>
          </article>
        `;
      })
      .join('');
  }

  function drawNeuralEdges() {
    const svg = document.getElementById('neural-edges-svg');
    const grid = document.getElementById('neural-nodes-grid');
    if (!svg || !grid) return;

    const clusters = Array.from(grid.querySelectorAll('.skill-cluster'));
    if (clusters.length < 2) {
      svg.innerHTML = '';
      return;
    }

    const wrapRect = grid.getBoundingClientRect();
    const centers = clusters.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - wrapRect.left + r.width / 2,
        y: r.top - wrapRect.top + r.height / 2
      };
    });

    const lines = [];
    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        lines.push(
          `<line x1="${centers[i].x.toFixed(1)}" y1="${centers[i].y.toFixed(1)}" x2="${centers[j].x.toFixed(1)}" y2="${centers[j].y.toFixed(1)}" stroke="rgba(46, 230, 214, 0.22)" stroke-width="1.5" stroke-dasharray="5 5"/>`
        );
      }
    }
    svg.setAttribute('viewBox', `0 0 ${Math.max(1, wrapRect.width)} ${Math.max(1, wrapRect.height)}`);
    svg.innerHTML = lines.join('');
  }

  function renderSkills(data) {
    const filterBar = document.getElementById('neural-filter-bar');
    const grid = document.getElementById('neural-nodes-grid');
    if (!filterBar || !grid) return;

    const tierOrder = ['Training', 'In projects', 'Most days', 'Coursework'];
    const skillsObj = data.skills || {};
    const orderedTiers = tierOrder.filter((tier) => Array.isArray(skillsObj[tier]));

    const filterOptions = ['All', ...orderedTiers];
    let activeTier = 'All';

    function renderGrid() {
      grid.innerHTML = orderedTiers
        .map((tier) => {
          const items = skillsObj[tier] || [];
          const isFocused = activeTier === 'All' || activeTier === tier;
          const isAiTier = tier === 'Training';
          return `
            <div class="skill-cluster ${isAiTier ? 'skill-cluster--highlight' : ''} ${!isFocused ? 'skill-cluster--dimmed' : ''}" data-tier="${escapeHtml(tier)}">
              <div class="cluster-head">
                <h3 class="cluster-title">${escapeHtml(tier)}</h3>
                <span class="cluster-tag">${isAiTier ? 'AI FOCUS // ' : ''}${items.length} NODES</span>
              </div>
              <div class="node-cloud">
                ${items
                  .map(
                    (skill) =>
                      `<span class="skill-node ${isAiSkill(skill) || isAiTier ? 'skill-node--ai' : ''}">${escapeHtml(skill)}</span>`
                  )
                  .join('')}
              </div>
            </div>
          `;
        })
        .join('');

      window.requestAnimationFrame(drawNeuralEdges);
    }

    filterBar.innerHTML = filterOptions
      .map(
        (opt) =>
          `<button type="button" class="filter-btn" data-tier="${escapeHtml(opt)}" aria-pressed="${opt === activeTier ? 'true' : 'false'}">${escapeHtml(opt)}</button>`
      )
      .join('');

    filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTier = btn.dataset.tier || 'All';
        filterBar.querySelectorAll('.filter-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderGrid();
      });
    });

    renderGrid();
    window.addEventListener('resize', drawNeuralEdges, { passive: true });
  }

  function renderTrainingLog(data) {
    const list = document.getElementById('training-log-list');
    if (!list) return;

    const certs = (data.certificates || []).map((cert) => {
      const isAi = /ai|prompt|generative/i.test(cert.title);
      return `
        <li class="log-row ${isAi ? 'log-row--ai' : ''}">
          <span class="log-status log-status--pass">[PASS]</span>
          <div class="log-main">
            <strong>${escapeHtml(cert.title)}</strong>
            <span>${escapeHtml(cert.issuer)}</span>
          </div>
          <span class="log-date">${escapeHtml(cert.date)}</span>
        </li>
      `;
    });

    const coursework = (data.inProgressCoursework || []).map(
      (item) => `
        <li class="log-row log-row--ai">
          <span class="log-status log-status--active">[IN PROGRESS]</span>
          <div class="log-main">
            <strong>${escapeHtml(item)}</strong>
            <span>Additional AI/ML coursework</span>
          </div>
          <span class="log-date">Active</span>
        </li>
      `
    );

    list.innerHTML = [...certs, ...coursework].join('');
  }

  function renderBootSequence(data) {
    const timeline = document.getElementById('boot-timeline');
    const notesList = document.getElementById('additional-notes-list');

    if (timeline) {
      const entries = [];
      (data.education || []).forEach((edu) => {
        entries.push(`
          <div class="boot-entry">
            <div class="boot-date">${escapeHtml(edu.dates)} // ${escapeHtml(edu.yearOfStudy)}</div>
            <h3 class="boot-role">${escapeHtml(edu.degree)}</h3>
            <div class="boot-org">${escapeHtml(edu.institution)}, ${escapeHtml(edu.location)}</div>
            <ul class="boot-bullets">
              <li>Relevant coursework: ${escapeHtml((edu.relevantCoursework || []).join(', '))}</li>
            </ul>
          </div>
        `);
      });
      (data.experience || []).forEach((exp) => {
        entries.push(`
          <div class="boot-entry">
            <div class="boot-date">${escapeHtml(exp.dates)} // EXPERIENCE</div>
            <h3 class="boot-role">${escapeHtml(exp.role)}</h3>
            <ul class="boot-bullets">
              ${(exp.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>
        `);
      });
      timeline.innerHTML = entries.join('');
    }

    if (notesList) {
      notesList.innerHTML = (data.additionalNotes || [])
        .map((note) => `<li>${escapeHtml(note)}</li>`)
        .join('');
    }
  }

  function renderContact(data) {
    const noteEl = document.getElementById('contact-note');
    const actionsEl = document.getElementById('contact-actions');
    const statusEl = document.getElementById('copy-status');
    const links = data.links || {};

    if (noteEl) {
      noteEl.textContent = `${data.name} — ${data.role}. ${data.location}.`;
    }

    if (actionsEl) {
      const buttons = [];
      if (links.github) {
        buttons.push(
          `<a class="btn btn-primary" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
        );
      }
      if (links.linkedin) {
        buttons.push(
          `<a class="btn btn-secondary" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`
        );
      }
      if (links.email) {
        buttons.push(
          `<a class="btn btn-ghost" href="mailto:${escapeHtml(links.email)}">Email: ${escapeHtml(links.email)}</a>`
        );
        buttons.push(
          `<button id="copy-email-btn" class="btn btn-ghost" type="button">Copy Email</button>`
        );
      }
      if (links.resume) {
        buttons.push(
          `<a class="btn btn-secondary" href="${escapeHtml(resolveRelativePath(links.resume))}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>`
        );
      }
      actionsEl.innerHTML = buttons.join('');

      const copyBtn = document.getElementById('copy-email-btn');
      copyBtn?.addEventListener('click', async () => {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(links.email);
          }
        } catch {
          // Ignore restricted clipboard environments
        }
        if (statusEl) statusEl.textContent = `Copied: ${links.email}`;
      });
    }
  }

  function setupRobotAssistant(data) {
    const toggle = document.getElementById('assistant-toggle');
    const panel = document.getElementById('assistant-panel');
    const closeBtn = document.getElementById('assistant-close');
    const msgEl = document.getElementById('assistant-message');
    const promptsEl = document.getElementById('assistant-prompts');
    if (!toggle || !panel || !msgEl) return;

    const aiProjects = sortProjectsForAiAudience(data.projects || []).slice(0, 3).map((p) => p.name);
    const trainingSkills = data.skills?.Training || [];
    const certTitles = (data.certificates || []).slice(0, 2).map((c) => c.title);

    const replies = {
      ai: `Top AI builds: ${aiProjects.join(', ')}. SiftShield is currently IN PROGRESS.`,
      skills: `AI training focus: ${trainingSkills.join(', ')}, plus Python, Pandas, NumPy, and cosine-similarity recommenders.`,
      certs: `Recent AI certificates: ${certTitles.join(' & ')}.`,
      contact: `Reach ${data.name} at ${data.links?.email || 'GitHub/LinkedIn'} or download the résumé PDF.`
    };

    msgEl.textContent = `Hello! I'm MIND-BOT. Pick a topic below to inspect ${data.name}'s verified lab data.`;

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) closeBtn?.focus();
    }

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    closeBtn?.addEventListener('click', () => {
      setOpen(false);
      toggle.focus();
    });

    promptsEl?.querySelectorAll('.assistant-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const topic = chip.dataset.topic;
        if (topic && replies[topic]) {
          msgEl.textContent = replies[topic];
        }
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function setupRobotEyes() {
    if (reducedMotion) return;
    const svg = document.getElementById('hero-robot');
    const pupils = Array.from(document.querySelectorAll('.robot-pupil'));
    if (!svg || !pupils.length) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    function tick() {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      for (const p of pupils) {
        p.style.transform = `translate(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px)`;
      }
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    window.addEventListener(
      'pointermove',
      (e) => {
        const rect = svg.getBoundingClientRect();
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.3;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = 6.2;
        const scale = Math.min(maxOffset, dist / 28) / dist;
        targetX = dx * scale;
        targetY = dy * scale;
        if (!rafId) rafId = window.requestAnimationFrame(tick);
      },
      { passive: true }
    );
  }

  function setupNeuralCanvas() {
    const canvas = document.getElementById('neural-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };
    const nodes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(44, Math.max(20, Math.floor((width * height) / 36000)));
      nodes.length = 0;
      for (let i = 0; i < targetCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 1.5 + Math.random() * 1.4
        });
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 145;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        const nearPointer = pDist < 160;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * (nearPointer ? 0.32 : 0.14);
            ctx.strokeStyle = nearPointer
              ? `rgba(139, 92, 246, ${alpha.toFixed(3)})`
              : `rgba(46, 230, 214, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = nearPointer ? 'rgba(255, 106, 26, 0.78)' : 'rgba(46, 230, 214, 0.45)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, nearPointer ? a.r + 1.1 : a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    drawFrame();

    if (!reducedMotion) {
      window.addEventListener(
        'pointermove',
        (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        },
        { passive: true }
      );

      let raf = 0;
      const loop = () => {
        if (!document.hidden) drawFrame();
        raf = window.requestAnimationFrame(loop);
      };
      raf = window.requestAnimationFrame(loop);

      window.addEventListener('beforeunload', () => {
        if (raf) window.cancelAnimationFrame(raf);
      });
    }

    window.addEventListener(
      'resize',
      () => {
        resize();
        drawFrame();
      },
      { passive: true }
    );
  }

  function setupScrollReveals() {
    const els = Array.from(document.querySelectorAll('.reveal'));
    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
  }

  async function init() {
    setupNeuralCanvas();
    setupRobotEyes();
    setupScrollReveals();

    try {
      const response = await fetch('../../shared/content.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      renderHero(data);
      renderProjects(data);
      renderSkills(data);
      renderTrainingLog(data);
      renderBootSequence(data);
      renderContact(data);
      setupRobotAssistant(data);
    } catch (err) {
      const summaryEl = document.getElementById('hero-summary');
      if (summaryEl) {
        summaryEl.textContent = 'Unable to load ../shared/content.json. Serve the portfolio over HTTP to view live data.';
      }
      console.error('Failed to load shared/content.json:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
