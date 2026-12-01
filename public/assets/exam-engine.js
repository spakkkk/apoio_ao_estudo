/* Universal Exam Engine for Apoio ao Estudo — normalized Firebase schema {quizId, title, at, score, max, elapsed} */
export function mountExamEngine(config) {
  const ROOT = document.body.dataset.root || '../../../';
  const PKEY = config.progressKey;
  let state = { read: [], history: [], drafts: {} };
  let activeQuiz = null, quizStart = 0, qIdx = 0, answers = {};

  const fmtSec = sec => {
    const n = Number(sec);
    if (!Number.isFinite(n)) return '—';
    const m = Math.floor(n / 60), s = Math.floor(n % 60);
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  };

  function loadFromCloud() {
    const api = window.IanCloud;
    if (!api || typeof api.getState !== 'function') return;
    const full = api.getState() || {};
    const bucket = full[PKEY] && typeof full[PKEY] === 'object' ? full[PKEY] : {};
    state = {
      read: Array.isArray(bucket.read) ? bucket.read : [],
      history: Array.isArray(bucket.history) ? bucket.history : [],
      drafts: bucket.drafts && typeof bucket.drafts === 'object' ? bucket.drafts : {}
    };
    renderAll();
  }

  function saveToCloud() {
    const api = window.IanCloud;
    if (!api || typeof api.getState !== 'function' || typeof api.queue !== 'function') return;
    const full = api.getState() || { read: [], plan: [], history: [], drafts: {} };
    full[PKEY] = { read: state.read, history: state.history, drafts: state.drafts };
    api.queue(full);
    if (typeof api.flush === 'function') api.flush().catch(() => {});
  }

  function mountShell() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
      <div class="shell">
        <aside class="sidebar" id="sidebar"></aside>
        <div class="main">
          <header class="topbar">
            <div class="crumb"><strong>${config.subjectName}</strong> · ${config.title}</div>
          </header>
          <main class="view" id="view"></main>
        </div>
      </div>`;
  }

  function renderAll() {
    const view = document.getElementById('view');
    if (!view) return;
    const totalLessons = (config.lessons || []).length;
    const allQuizzes = (config.groups || []).flatMap(g => g.quizzes || []);
    const doneQuizzes = new Set(state.history.map(h => h.quizId)).size;

    if (activeQuiz) {
      const q = activeQuiz.questions[qIdx];
      const chosen = answers[qIdx];
      view.innerHTML = `
        <section class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
            <h2 style="margin:0;">${activeQuiz.title}</h2>
            <button class="btn" id="ee-back">← Voltar</button>
          </div>
          <p class="muted">Pergunta ${qIdx + 1} de ${activeQuiz.questions.length}</p>
          <p style="font-size:1.05rem;font-weight:600;">${q.q}</p>
          <div id="ee-opts" style="display:grid;gap:.5rem;margin:1rem 0;">
            ${q.options.map((o, i) => `<button class="btn ${chosen === i ? 'primary' : ''}" data-opt="${i}" style="text-align:left;">${o}</button>`).join('')}
          </div>
          <div style="display:flex;gap:.5rem;">
            ${qIdx > 0 ? '<button class="btn" id="ee-prev">Anterior</button>' : ''}
            ${qIdx < activeQuiz.questions.length - 1
              ? '<button class="btn primary" id="ee-next">Seguinte</button>'
              : '<button class="btn primary" id="ee-finish">Terminar e guardar</button>'}
          </div>
        </section>`;
      document.getElementById('ee-back').onclick = () => { activeQuiz = null; renderAll(); };
      document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { answers[qIdx] = Number(b.dataset.opt); renderAll(); });
      if (document.getElementById('ee-prev')) document.getElementById('ee-prev').onclick = () => { qIdx--; renderAll(); };
      if (document.getElementById('ee-next')) document.getElementById('ee-next').onclick = () => { qIdx++; renderAll(); };
      if (document.getElementById('ee-finish')) document.getElementById('ee-finish').onclick = () => {
        const elapsed = Math.max(1, Math.round((Date.now() - quizStart) / 1000));
        let score = 0;
        activeQuiz.questions.forEach((item, idx) => { if (answers[idx] === item.answer) score++; });
        state.history.push({
          quizId: activeQuiz.id,
          title: activeQuiz.title,
          at: new Date().toISOString(),
          score,
          max: activeQuiz.questions.length,
          elapsed
        });
        saveToCloud();
        alert(`Resultado: ${score}/${activeQuiz.questions.length} · Tempo: ${fmtSec(elapsed)}`);
        activeQuiz = null;
        renderAll();
      };
      return;
    }

    view.innerHTML = `
      <section class="page-intro">
        <span class="eyebrow">${config.subjectName} · ${config.subtitle || ''}</span>
        <h1>${config.title}</h1>
        <div class="actions">
          ${config.pdfPath ? `<a class="btn primary" href="${config.pdfPath}" download>Descarregar Guia (PDF)</a>` : ''}
          <a class="btn" href="../index.html">← Voltar a ${config.subjectName}</a>
        </div>
      </section>
      <section class="panel" style="margin:1rem 0;">
        <strong>Secções revistas: ${state.read.length}/${totalLessons} · Quizzes concluídos: ${doneQuizzes}/${allQuizzes.length}</strong>
      </section>
      <section class="panel">
        <h2>Matéria de Estudo</h2>
        ${(config.lessons || []).map(l => `
          <details style="margin:.6rem 0;border:1px solid #d9e1ee;border-radius:10px;padding:.75rem;">
            <summary style="font-weight:600;cursor:pointer;">${l.title}</summary>
            <div style="margin-top:.75rem;">${l.html}</div>
            <label style="display:flex;gap:.5rem;align-items:center;margin-top:.75rem;font-weight:600;">
              <input type="checkbox" data-ee-read="${l.id}" ${state.read.includes(l.id) ? 'checked' : ''}>
              Li, compreendi e consigo explicar sem consultar.
            </label>
          </details>`).join('')}
      </section>
      ${(config.groups || []).map(g => `
        <section class="panel" style="margin-top:1rem;">
          <h2>${g.label}</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.75rem;">
            ${(g.quizzes || []).map(q => {
              const tries = state.history.filter(h => h.quizId === q.id);
              const best = tries.length ? Math.max(...tries.map(t => t.score)) + '/' + q.questions.length : 'Por iniciar';
              return `<div style="border:1px solid #d9e1ee;border-radius:10px;padding:.75rem;">
                <strong>${q.title}</strong>
                <p class="muted" style="margin:.35rem 0;">Tentativas: ${tries.length} · Melhor: ${best}</p>
                <button class="btn primary" data-ee-quiz="${q.id}">Iniciar quiz</button>
              </div>`;
            }).join('')}
          </div>
        </section>`).join('')}
    `;

    view.querySelectorAll('[data-ee-read]').forEach(cb => cb.onchange = () => {
      const id = cb.dataset.eeRead;
      state.read = cb.checked ? [...new Set([...state.read, id])] : state.read.filter(x => x !== id);
      saveToCloud();
      renderAll();
    });
    view.querySelectorAll('[data-ee-quiz]').forEach(btn => btn.onclick = () => {
      activeQuiz = allQuizzes.find(q => q.id === btn.dataset.eeQuiz);
      if (!activeQuiz) return;
      qIdx = 0; answers = {}; quizStart = Date.now();
      renderAll();
    });
  }

  mountShell();
  renderAll();
  window.addEventListener('ian-study-ready', loadFromCloud);
  if (window.IanCloud) loadFromCloud();
}
