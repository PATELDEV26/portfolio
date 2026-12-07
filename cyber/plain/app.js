(() => {
  'use strict';

  const VAULT_PROJECT_ORDER = ['NovaSift', 'SiftShield', 'NeonTalk', 'RetroScrape'];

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
    return `../../${path.replace(/^\/+/, '')}`;
  }

  function sortProjects(projects) {
    return [...projects].sort((a, b) => {
      const ia = VAULT_PROJECT_ORDER.indexOf(a.name);
      const ib = VAULT_PROJECT_ORDER.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }

  function renderHero(data) {
    const idEl = document.getElementById('hero-identity');
    const summaryEl = document.getElementById('hero-summary');
    const metaEl = document.getElementById('hero-meta');
    const resumeEl = document.getElementById('hero-resume-link');
    const footerEl = document.getElementById('footer-identity');

    if (idEl) idEl.textContent = `${data.name} // ${data.role}`;
    if (summaryEl) summaryEl.textContent = data.summary;
    if (footerEl) footerEl.textContent = `${data.name} // THE VAULT`;

    if (metaEl) {
      const edu = data.education?.[0];
      metaEl.innerHTML = [
        data.location ? `<span class="meta-pill">${escapeHtml(data.location)}</span>` : '',
        edu ? `<span class="meta-pill">${escapeHtml(edu.yearOfStudy)} (${escapeHtml(edu.dates)})</span>` : '',
        edu ? `<span class="meta-pill">${escapeHtml(edu.institution)}</span>` : ''
      ]
        .filter(Boolean)
        .join('');
    }

    if (resumeEl && data.links?.resume) {
      resumeEl.href = resolveRelativePath(data.links.resume);
    }
  }

  function renderProjects(data) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const ordered = sortProjects(data.projects || []);
    grid.innerHTML = ordered
      .map((p, idx) => {
        const isWip = p.status === 'IN PROGRESS';
        const btns = [];
        if (p.github) {
          btns.push(`<a class="btn btn-primary btn-small" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`);
        }
        if (p.live) {
          btns.push(`<a class="btn btn-green btn-small" href="${escapeHtml(p.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`);
        }
        return `
          <article class="case-card ${isWip ? 'case-card--wip' : ''}">
            <div>
              <span class="stamp ${isWip ? 'stamp--wip' : ''}">${isWip ? 'IN PROGRESS' : `CASE FILE 0${idx + 1}`}</span>
              <h3 class="card-title">${escapeHtml(p.name)}</h3>
              <p class="card-desc">${escapeHtml(p.description)}</p>
            </div>
            <div>
              <div class="chip-row" style="margin-bottom:12px;">
                ${(p.tech || []).map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
              </div>
              ${btns.length ? `<div class="hero-actions">${btns.join('')}</div>` : ''}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderSkills(data) {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;
    const order = ['Most days', 'In projects', 'Coursework', 'Training'];
    const skills = data.skills || {};
    grid.innerHTML = order
      .filter((t) => Array.isArray(skills[t]))
      .map(
        (tier) => `
        <div class="clearance-card">
          <span class="stamp">CLEARANCE // ${escapeHtml(tier)}</span>
          <div class="chip-row" style="margin-top:12px;">
            ${skills[tier].map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderCerts(data) {
    const grid = document.getElementById('certs-grid');
    if (!grid) return;
    const certs = (data.certificates || []).map(
      (c, i) => `
      <div class="keycard">
        <span class="stamp">KEYCARD 0${i + 1}</span>
        <h3 class="card-title">${escapeHtml(c.title)}</h3>
        <p class="card-desc">${escapeHtml(c.issuer)} · ${escapeHtml(c.date)}</p>
      </div>
    `
    );
    const inProg = data.inProgressCoursework || [];
    if (inProg.length) {
      certs.push(`
        <div class="keycard">
          <span class="stamp stamp--wip">IN PROGRESS</span>
          <h3 class="card-title">Active AI/ML Coursework</h3>
          <p class="card-desc">${escapeHtml(inProg.join(', '))}</p>
        </div>
      `);
    }
    grid.innerHTML = certs.join('');
  }

  function renderDossier(data) {
    const box = document.getElementById('timeline-box');
    const notesEl = document.getElementById('notes-list');
    if (box) {
      const eduHtml = (data.education || [])
        .map(
          (e) => `
          <div class="timeline-item">
            <div class="timeline-date">${escapeHtml(e.dates)} · ${escapeHtml(e.yearOfStudy)}</div>
            <h3 class="card-title">${escapeHtml(e.degree)}</h3>
            <p class="card-desc">${escapeHtml(e.institution)}, ${escapeHtml(e.location)}</p>
            <p class="card-desc">Coursework: ${escapeHtml((e.relevantCoursework || []).join(', '))}</p>
          </div>
        `
        )
        .join('');
      const expHtml = (data.experience || [])
        .map(
          (x) => `
          <div class="timeline-item">
            <div class="timeline-date">${escapeHtml(x.dates)} · EXPERIENCE</div>
            <h3 class="card-title">${escapeHtml(x.role)}</h3>
            <p class="card-desc">${escapeHtml((x.highlights || []).join(' '))}</p>
          </div>
        `
        )
        .join('');
      box.innerHTML = `<h3 class="box-title" style="margin-bottom:14px;">TIMELINE</h3>${eduHtml}${expHtml}`;
    }

    if (notesEl) {
      notesEl.innerHTML = (data.additionalNotes || []).map((n) => `<li>${escapeHtml(n)}</li>`).join('');
    }
  }

  function renderContact(data) {
    const noteEl = document.getElementById('contact-note');
    const actionsEl = document.getElementById('contact-actions');
    const statusEl = document.getElementById('copy-status');
    const links = data.links || {};

    if (noteEl) noteEl.textContent = `${data.name} — ${data.role}. ${data.location}.`;
    if (actionsEl) {
      const btns = [
        links.github ? `<a class="btn btn-primary" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '',
        links.linkedin ? `<a class="btn btn-green" href="${escapeHtml(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>` : '',
        links.email ? `<a class="btn btn-ghost" href="mailto:${escapeHtml(links.email)}">Email: ${escapeHtml(links.email)}</a>` : '',
        links.email ? `<button id="copy-email-btn" class="btn btn-ghost" type="button">Copy Email</button>` : '',
        links.resume ? `<a class="btn btn-green" href="${escapeHtml(resolveRelativePath(links.resume))}" download="Dev_Patel_Resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé ↓</a>` : ''
      ]
        .filter(Boolean)
        .join('');
      actionsEl.innerHTML = btns;

      document.getElementById('copy-email-btn')?.addEventListener('click', async () => {
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(links.email);
        } catch {}
        if (statusEl) statusEl.textContent = `Copied: ${links.email}`;
      });
    }
  }

  async function init() {
    try {
      const resp = await fetch('../../shared/content.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      renderHero(data);
      renderProjects(data);
      renderSkills(data);
      renderCerts(data);
      renderDossier(data);
      renderContact(data);
    } catch (err) {
      console.error('Failed to load ../../shared/content.json:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
