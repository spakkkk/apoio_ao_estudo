/* Universal Exam Engine for Apoio ao Estudo — normalized Firebase schema {quizId, title, at, score, max, elapsed} */
export function mountExamEngine(config) {
  const ROOT = document.body.dataset.root || '../../../';
  const PKEY = config.progressKey;
  let state = { read: [], history: [], drafts: {} };
  let cloudReady = false;
  let submitting = false;
  let activeQuiz = null, quizStart = 0, qIdx = 0, answers = {}, lastResult = null;

  const fmtSec = sec => {
    const n = Number(sec);
    if (!Number.isFinite(n)) return '—';
    const m = Math.floor(n / 60), s = Math.floor(n % 60);
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  };

  function prepareQuiz(rawQuiz, customQuestions = null, isPractice = false) {
    const baseQs = customQuestions || rawQuiz.questions || [];
    const questions = baseQs.map(item => {
      const tagged = (item.options || []).map((text, idx) => ({ text, isCorrect: idx === item.answer }));
      for (let i = tagged.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
      }
      return {
        ...item,
        options: tagged.map(t => t.text),
        answer: tagged.findIndex(t => t.isCorrect)
      };
    });
    activeQuiz = { ...rawQuiz, questions, isPractice };
    lastResult = null;
    qIdx = 0;
    answers = {};
    quizStart = Date.now();
    renderAll();
  }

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

  function finishActiveQuiz() {
    if (submitting || !activeQuiz) return;
    submitting = true;
    const elapsed = Math.max(1, Math.round((Date.now() - quizStart) / 1000));
    let score = 0;
    const wrong = [];
    activeQuiz.questions.forEach((item, idx) => {
      if (answers[idx] === item.answer) score++;
      else wrong.push({ item, chosen: answers[idx] });
    });
    const finishedQuiz = activeQuiz;
    const maxQ = finishedQuiz.questions.length;
    if (!finishedQuiz.isPractice) {
      state.history.push({
        quizId: finishedQuiz.id,
        title: finishedQuiz.title,
        at: new Date().toISOString(),
        score,
        max: maxQ,
        elapsed
      });
      saveToCloud();
    }
    lastResult = { quiz: finishedQuiz, score, max: maxQ, elapsed, wrong };
    activeQuiz = null;
    submitting = false;
    renderAll();
    showToast(`${finishedQuiz.title}: ${score}/${maxQ} · Tempo: ${fmtSec(elapsed)}`, { duration: 5000 });
  }

  document.addEventListener('keydown', e => {
    if (!activeQuiz || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    const q = activeQuiz.questions[qIdx];
    const answered = answers[qIdx] !== undefined;
    if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < q.options.length) { e.preventDefault(); answers[qIdx] = idx; renderAll(); }
    } else if (e.key === 'Enter' && answered) {
      e.preventDefault();
      if (qIdx < activeQuiz.questions.length - 1) { qIdx++; renderAll(); }
      else finishActiveQuiz();
    }
  });

  function renderAll() {
    const view = document.getElementById('view');
    if (!view) return;
    document.body.classList.toggle('ee-focus-mode', Boolean(activeQuiz || lastResult));
    const totalLessons = (config.lessons || []).length;
    const allQuizzes = (config.groups || []).flatMap(g => g.quizzes || []);
    const doneQuizzes = new Set(state.history.map(h => h.quizId)).size;

    if (lastResult) {
      const pct = Math.round((lastResult.score / Math.max(1, lastResult.max)) * 100);
      view.innerHTML = `
        <section class="panel ee-focus-card">
          <span class="eyebrow">${lastResult.quiz.isPractice ? 'Treino de revisão de erros' : 'Quiz concluído'}</span>
          <h2 style="margin:.25rem 0 .75rem;">${lastResult.quiz.title}</h2>
          <div class="ee-result-banner ${pct >= 80 ? 'is-great' : 'is-review'}">
            <strong class="ee-stats" style="font-size:2rem;">${lastResult.score}/${lastResult.max} (${pct}%)</strong>
            <span class="ee-stats">Tempo: ${fmtSec(lastResult.elapsed)}</span>
          </div>
          ${lastResult.wrong.length === 0
            ? `<p style="margin:1rem 0;font-weight:600;color:#1b4332;">Excelente! Acertaste todas as perguntas sem erros.</p>`
            : `<h3 style="margin:1.25rem 0 .6rem;">Rever apenas os teus erros (${lastResult.wrong.length})</h3>
               <div style="display:grid;gap:.75rem;">
                 ${lastResult.wrong.map(w => `
                   <div class="ee-feedback is-err" style="margin:0;">
                     <div style="font-weight:700;margin-bottom:4px;">${w.item.q}</div>
                     <div style="font-size:13px;">A tua resposta: <strong>${w.chosen !== undefined ? w.item.options[w.chosen] : 'Em branco'}</strong></div>
                     <div style="font-size:13px;color:#1b4332;">Resposta certa: <strong>${w.item.options[w.item.answer]}</strong></div>
                     ${w.item.explanation ? `<div style="font-size:13px;margin-top:4px;color:#334e68;">${w.item.explanation}</div>` : ''}
                   </div>`).join('')}
               </div>`}
          <div style="display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.4rem;">
            ${lastResult.wrong.length > 0 ? `<button class="btn primary" id="ee-retry-wrong">Repetir só as que errei (${lastResult.wrong.length}) →</button>` : ''}
            <button class="btn" id="ee-done-back">Voltar aos quizzes</button>
          </div>
        </section>`;
      const retryBtn = document.getElementById('ee-retry-wrong');
      if (retryBtn) {
        retryBtn.onclick = () => prepareQuiz(lastResult.quiz, lastResult.wrong.map(w => w.item), true);
      }
      document.getElementById('ee-done-back').onclick = () => { lastResult = null; renderAll(); };
      return;
    }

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
              return `<button class="${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}><span class="ee-key-hint">${i + 1}</span><span>${o}</span></button>`;
            }).join('')}
          </div>
          ${answered && q.explanation ? `<div class="ee-feedback ${chosen === q.answer ? 'is-ok' : 'is-err'}"><strong>${chosen === q.answer ? 'Correto!' : 'Quase lá:'}</strong> ${q.explanation}</div>` : ''}
          <p class="muted" style="font-size:12px;margin:.75rem 0 0;">Atalhos: teclas 1–4 para responder · Enter para avançar</p>
          <div style="display:flex;justify-content:space-between;gap:.5rem;margin-top:1.1rem;">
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
      if (document.getElementById('ee-finish')) document.getElementById('ee-finish').onclick = finishActiveQuiz;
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
              const bestNum = tries.length ? Math.max(...tries.map(t => t.score)) : null;
              const bestPct = bestNum !== null ? Math.round((bestNum / q.questions.length) * 100) : null;
              const best = bestNum !== null ? bestNum + '/' + q.questions.length : 'Por iniciar';
              const badge = bestPct === null
                ? '<span class="ee-badge is-idle">Por iniciar</span>'
                : bestPct >= 80
                  ? '<span class="ee-badge is-done">Concluído</span>'
                  : '<span class="ee-badge is-warn">A reforçar</span>';
              return `<div style="border:1px solid #d9e1ee;border-radius:10px;padding:.85rem;display:flex;flex-direction:column;gap:.4rem;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <strong>${q.title}</strong>
                  ${badge}
                </div>
                <p class="muted ee-stats" style="margin:.15rem 0 .4rem;">Tentativas: ${tries.length} · Melhor: ${best}</p>
                <button class="btn primary" style="margin-top:auto;" data-ee-quiz="${q.id}">${tries.length ? 'Repetir quiz' : 'Iniciar quiz'}</button>
              </div>`;
            }).join('')}
          </div>
        </section>`).join('')}
    `;

    const nextStepBtn = document.getElementById('ee-next-step');
    if (nextStepBtn && nextQuiz) nextStepBtn.onclick = () => prepareQuiz(nextQuiz);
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
      const q = allQuizzes.find(item => item.id === btn.dataset.eeQuiz);
      if (q) prepareQuiz(q);
    });
  }

  mountShell();
  renderAll();
  window.addEventListener('ian-study-ready', loadFromCloud);
  if (window.IanCloud) loadFromCloud();
  setTimeout(() => { if (!cloudReady) { cloudReady = true; renderAll(); } }, 2500);
}
