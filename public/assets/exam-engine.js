/* Universal Exam Engine for Apoio ao Estudo — normalized Firebase schema {quizId, title, at, score, max, elapsed} */
export function mountExamEngine(config) {
  const ROOT = document.body.dataset.root || '../../../';
  const PKEY = config.progressKey;
  let state = { read: [], history: [], drafts: {} };
  let cloudReady = false;
  let submitting = false;
  let activeQuiz = null, quizStart = 0, qIdx = 0, answers = {};

  const fmtSec = sec => {
    const n = Number(sec);
    if (!Number.isFinite(n)) return '—';
    const m = Math.floor(n / 60), s = Math.floor(n % 60);
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  };

  function showToast(message, opts = {}) {
    let stack = document.querySelector('.pa-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'pa-toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const toast = document.createElement('div');
    toast.className = 'pa-toast';
    const text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(text);
    let timer = null;
    const remove = () => { if (timer) clearTimeout(timer); toast.remove(); };
    if (typeof opts.onUndo === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pa-toast-undo';
      btn.textContent = opts.undoLabel || 'Desfazer';
      btn.onclick = () => { remove(); opts.onUndo(); };
      toast.appendChild(btn);
    }
    stack.appendChild(toast);
    timer = setTimeout(remove, opts.duration || 5000);
  }
  window.paToast = showToast;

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
    cloudReady = true;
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
    document.body.classList.toggle('ee-focus-mode', Boolean(activeQuiz));
    const totalLessons = (config.lessons || []).length;
    const allQuizzes = (config.groups || []).flatMap(g => g.quizzes || []);
    const doneQuizzes = new Set(state.history.map(h => h.quizId)).size;

    if (activeQuiz) {
      const q = activeQuiz.questions[qIdx];
      const chosen = answers[qIdx];
      const answered = chosen !== undefined;
      const pct = Math.round(((qIdx + 1) / activeQuiz.questions.length) * 100);
      view.innerHTML = `
        <section class="panel ee-focus-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:.75rem;">
            <div>
              <span class="eyebrow">Modo Foco · ${config.subjectName}</span>
              <h2 style="margin:.2rem 0 0;">${activeQuiz.title}</h2>
            </div>
            <button class="btn" id="ee-back">← Sair</button>
          </div>
          <div class="ee-progress-track" aria-hidden="true"><span style="width:${pct}%"></span></div>
          <p class="muted ee-stats" style="margin:.5rem 0 1rem;">Pergunta ${qIdx + 1} de ${activeQuiz.questions.length}</p>
          <p style="font-size:1.1rem;font-weight:600;line-height:1.45;">${q.q}</p>
          <div id="ee-opts" style="display:grid;gap:.6rem;margin:1.1rem 0;">
            ${q.options.map((o, i) => {
              let cls = 'btn ee-opt';
              if (answered) {
                if (i === q.answer) cls += ' ee-opt-correct';
                else if (i === chosen) cls += ' ee-opt-wrong';
              }
              return `<button class="${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}>${o}</button>`;
            }).join('')}
          </div>
          ${answered && q.explanation ? `<div class="ee-feedback ${chosen === q.answer ? 'is-ok' : 'is-err'}"><strong>${chosen === q.answer ? 'Correto!' : 'Quase lá:'}</strong> ${q.explanation}</div>` : ''}
          <div style="display:flex;justify-content:space-between;gap:.5rem;margin-top:1.25rem;">
            <div>${qIdx > 0 ? '<button class="btn" id="ee-prev">← Anterior</button>' : ''}</div>
            <div>${qIdx < activeQuiz.questions.length - 1
              ? '<button class="btn primary" id="ee-next">Seguinte →</button>'
              : '<button class="btn primary" id="ee-finish">Terminar e guardar</button>'}</div>
          </div>
        </section>`;
      document.getElementById('ee-back').onclick = () => { activeQuiz = null; renderAll(); };
      document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { answers[qIdx] = Number(b.dataset.opt); renderAll(); });
      if (document.getElementById('ee-prev')) document.getElementById('ee-prev').onclick = () => { qIdx--; renderAll(); };
      if (document.getElementById('ee-next')) document.getElementById('ee-next').onclick = () => { qIdx++; renderAll(); };
      if (document.getElementById('ee-finish')) document.getElementById('ee-finish').onclick = () => {
        if (submitting) return;
        submitting = true;
        const elapsed = Math.max(1, Math.round((Date.now() - quizStart) / 1000));
        let score = 0;
        activeQuiz.questions.forEach((item, idx) => { if (answers[idx] === item.answer) score++; });
        const finishedTitle = activeQuiz.title;
        const maxQ = activeQuiz.questions.length;
        state.history.push({
          quizId: activeQuiz.id,
          title: finishedTitle,
          at: new Date().toISOString(),
          score,
          max: maxQ,
          elapsed
        });
        saveToCloud();
        activeQuiz = null;
        submitting = false;
        renderAll();
        showToast(`${finishedTitle}: ${score}/${maxQ} · Tempo: ${fmtSec(elapsed)}`, { duration: 6000 });
      };
      return;
    }

    const nextQuiz = allQuizzes.find(q => !state.history.some(h => h.quizId === q.id)) || allQuizzes[0];
    const statsHtml = cloudReady
      ? `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <strong class="ee-stats">Secções revistas: ${state.read.length}/${totalLessons} · Quizzes concluídos: ${doneQuizzes}/${allQuizzes.length}</strong>
          ${nextQuiz ? `<button class="btn primary" id="ee-next-step">Próximo passo: ${nextQuiz.title} →</button>` : ''}
        </div>`
      : `<span class="pa-skeleton" style="width:280px;height:18px;">A carregar progresso...</span>`;

    view.innerHTML = `
      <section class="page-intro">
        <span class="eyebrow">${config.subjectName} · ${config.subtitle || ''}</span>
        <h1>${config.title}</h1>
        <div class="actions">
          ${config.pdfPath ? `<a class="btn primary" href="${config.pdfPath}" download>Descarregar Guia (PDF)</a>` : ''}
          <a class="btn" href="../index.html">← Voltar a ${config.subjectName}</a>
        </div>
      </section>
      <section class="panel" style="margin:1rem 0;" aria-busy="${cloudReady ? 'false' : 'true'}">
        ${statsHtml}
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
                <p class="muted ee-stats" style="margin:.35rem 0;">Tentativas: ${tries.length} · Melhor: ${best}</p>
                <button class="btn primary" data-ee-quiz="${q.id}">Iniciar quiz</button>
              </div>`;
            }).join('')}
          </div>
        </section>`).join('')}
    `;

    const nextStepBtn = document.getElementById('ee-next-step');
    if (nextStepBtn && nextQuiz) {
      nextStepBtn.onclick = () => { activeQuiz = nextQuiz; qIdx = 0; answers = {}; quizStart = Date.now(); renderAll(); };
    }
    view.querySelectorAll('[data-ee-read]').forEach(cb => cb.onchange = () => {
      const id = cb.dataset.eeRead;
      const prevRead = [...state.read];
      const checked = cb.checked;
      state.read = checked ? [...new Set([...state.read, id])] : state.read.filter(x => x !== id);
      saveToCloud();
      renderAll();
      showToast(checked ? 'Secção marcada como revista.' : 'Secção desmarcada.', {
        undoLabel: 'Desfazer',
        onUndo: () => {
          state.read = prevRead;
          saveToCloud();
          renderAll();
        }
      });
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
  setTimeout(() => { if (!cloudReady) { cloudReady = true; renderAll(); } }, 2500);
}
