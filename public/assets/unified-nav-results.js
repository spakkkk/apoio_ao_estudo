/* Single source of truth for Sidebar (Pai vs Ian) + Global Results Integration */
export function initUnifiedNavAndResults() {
  const ROOT = document.body.dataset.root || '';
  const fmtSec = sec => {
    const n = Number(sec);
    if (!Number.isFinite(n)) return '—';
    const m = Math.floor(n / 60), s = Math.floor(n % 60);
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  };

  function isSupervisorAccount() {
    const api = window.IanCloud;
    if (api && typeof api.supervisor === 'boolean') return api.supervisor;
    return location.pathname.includes('acompanhamento');
  }

  function renderUnifiedSidebar() {
    const sidebar = document.querySelector('.sidebar') || document.getElementById('sidebar');
    const data = window.PORTAL_DATA;
    if (!sidebar || !data || !Array.isArray(data.subjects)) return;

    const sup = isSupervisorAccount();
    const currentSubj = document.body.dataset.subject || '';
    const sig = `${sup ? 'sup' : 'ian'}:${currentSubj}:${ROOT}`;
    if (sidebar.dataset.unifiedSig === sig) return;
    sidebar.dataset.unifiedSig = sig;

    const subjectsHtml = data.subjects.map(s =>
      `<a class="${s.id === currentSubj ? 'active' : ''}" href="${ROOT}disciplinas/${s.id}/index.html"><span style="width:8px;height:8px;border-radius:50%;background:${s.color}"></span>${s.name}</a>`
    ).join('');

    const areaHtml = sup
      ? `<a href="${ROOT}index.html"><span class="symbol" aria-hidden="true">◫</span>Visão geral</a>
         <a href="${ROOT}index.html#disciplinas"><span class="symbol" aria-hidden="true">▤</span>Disciplinas</a>`
      : `<a href="${ROOT}index.html"><span class="symbol" aria-hidden="true">◫</span>Visão geral</a>
         <a href="${ROOT}index.html#disciplinas"><span class="symbol" aria-hidden="true">▤</span>Disciplinas</a>
         <a href="${ROOT}resultados.html"><span class="symbol" aria-hidden="true">▥</span>Os meus resultados</a>`;

    const supBlock = sup
      ? `<div class="navlabel">ACOMPANHAR O IAN</div>
         <nav class="nav" aria-label="Acompanhar o Ian">
           <a href="${ROOT}acompanhamento.html#report"><span class="symbol" aria-hidden="true">◉</span>Resumo do Ian</a>
           <a href="${ROOT}acompanhamento.html#audit"><span class="symbol" aria-hidden="true">◷</span>Atividade do Ian</a>
           <a href="${ROOT}acompanhamento.html#resultados"><span class="symbol" aria-hidden="true">▥</span>Resultados do Ian</a>
         </nav>`
      : '';

    sidebar.innerHTML = `
      <a class="brand" href="${ROOT}index.html"><img src="${ROOT}assets/favicon.svg" alt=""><span>Apoio ao Estudo<small>O TEU ESPAÇO PARA CRESCER</small></span></a>
      <div class="navlabel">ÁREA DE ESTUDO</div>
      <nav class="nav" aria-label="Navegação principal">${areaHtml}</nav>
      ${supBlock}
      <div class="navlabel">AS TUAS DISCIPLINAS</div>
      <nav class="nav" aria-label="Disciplinas">${subjectsHtml}</nav>
      <div class="sidefoot"><span class="eyebrow">Um passo de cada vez</span><p>Compreender. Praticar.<br><strong class="pa-motto">PONTAPÉ NA PORTA!!</strong></p></div>
    `;
  }

  function renderGlobalResultsPage() {
    if (!location.pathname.includes('resultados.html')) return;
    const api = window.IanCloud, data = window.PORTAL_DATA;
    if (!api || !data || typeof api.getState !== 'function') return;
    const state = api.getState() || {};
    const view = document.getElementById('view') || document.querySelector('main') || document.body;
    let host = document.getElementById('pa-all-results-v6');
    if (!host) {
      host = document.createElement('section');
      host.id = 'pa-all-results-v6';
      host.className = 'panel';
      host.style.marginTop = '1.25rem';
      view.appendChild(host);
    }
    const groups = [];
    for (const s of data.subjects || []) {
      for (const e of s.events || []) {
        const bucket = e.progressKey ? (state[e.progressKey] || {}) : state;
        const history = Array.isArray(bucket.history) ? bucket.history : [];
        const read = Array.isArray(bucket.read) ? bucket.read : [];
        groups.push({ subject: s.name, title: e.title, date: e.date || '', readCount: read.length, attempts: history.slice().reverse() });
      }
    }
    host.innerHTML = '<h2>Todos os quizzes e resultados por disciplina</h2>' + groups.map(g => {
      const list = g.attempts.length
        ? '<ul>' + g.attempts.map(a => {
            const max = a.max ?? a.total ?? 0;
            const pct = max ? Math.round((a.score / max) * 100) + '%' : '';
            const dt = (a.at || a.date) ? new Date(a.at || a.date).toLocaleString('pt-PT') : '';
            return `<li><strong>${a.title || a.quizId}</strong> · ${dt} · <strong>${a.score}/${max}</strong> ${pct ? '(' + pct + ')' : ''} · Tempo: ${fmtSec(a.elapsed ?? a.durationSec)}</li>`;
          }).join('') + '</ul>'
        : '<p class="muted">Sem tentativas registadas nesta avaliação.</p>';
      return `<div style="border:1px solid #d9e1ee;border-radius:10px;padding:12px;margin:10px 0;">
        <h3 style="margin:0 0 6px;">${g.subject} — ${g.title} (${g.date})</h3>
        <p style="margin:0 0 6px;font-size:.9rem;"><strong>Secções marcadas como revistas:</strong> ${g.readCount}</p>
        ${list}
      </div>`;
    }).join('');
  }

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      renderUnifiedSidebar();
      renderGlobalResultsPage();
    });
  }

  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('ian-study-ready', schedule);
  schedule();
}
