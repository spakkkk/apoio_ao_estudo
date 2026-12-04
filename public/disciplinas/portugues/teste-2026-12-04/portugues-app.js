(function () {
  const PROGRESS_KEY = 'portugues20261204';
  const PASS_RATIO = 0.8;
  const DATA = window.PORTUGUES_DATA || { lessons: [], quizzes: [] };
  const PORTAL = window.PORTAL_DATA || { subjects: [] };
  const lessons = DATA.lessons || [];
  const quizzes = DATA.quizzes || [];
  const R = document.body.dataset.root || '../../../';

  const navSubjects = (PORTAL.subjects || []).map(s =>
    `<a class="${s.id === 'portugues' ? 'active' : ''}" href="${R}disciplinas/${s.id}/index.html"><span style="width:8px;height:8px;border-radius:50%;background:${s.color}"></span>${s.name}</a>`
  ).join('');

  const contentNode = document.getElementById('pt-content-source');
  const shell = document.getElementById('app');
  shell.innerHTML = `
    <a class="skip" href="#content">Saltar para o conteúdo</a>
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="${R}index.html"><img src="${R}assets/favicon.svg" alt=""><span>Apoio ao Estudo<small>O TEU ESPAÇO PARA CRESCER</small></span></a>
      <div class="navlabel">ÁREA DE ESTUDO</div>
      <nav class="nav" aria-label="Navegação principal">
        <a href="${R}index.html"><span class="symbol" aria-hidden="true">◫</span>Visão geral</a>
        <a href="${R}index.html#disciplinas"><span class="symbol" aria-hidden="true">▤</span>Disciplinas</a>
        <a href="${R}resultados.html"><span class="symbol" aria-hidden="true">▥</span>Os meus resultados</a>
      </nav>
      <div class="navlabel">AS TUAS DISCIPLINAS</div>
      <nav class="nav" aria-label="Disciplinas">${navSubjects}</nav>
      <div class="sidefoot"><span class="eyebrow">Um passo de cada vez</span><p>Compreender. Praticar.<br><strong class="pa-motto">PONTAPÉ NA PORTA!!</strong></p></div>
    </aside>
    <main class="main" id="content" tabindex="-1">
      <header class="topbar">
        <button class="mobile-menu" id="pt-mobile-menu" aria-controls="sidebar" aria-expanded="false" aria-label="Abrir menu">☰</button>
        <span class="crumb">O meu espaço / Português / Teste 4 de dezembro</span>
        <div class="profile"><span class="avatar">I</span><span class="profile-label">Ian<br><span class="muted">10.º ano</span></span></div>
      </header>
      <div id="view"></div>
      <footer class="footer"><span>Portal de Apoio ao Estudo · Feito para aprender ao teu ritmo.</span><a href="${R}privacidade.html">Privacidade e dados</a></footer>
    </main>
  `;
  const view = document.getElementById('view');
  while (contentNode.firstChild) view.appendChild(contentNode.firstChild);
  contentNode.remove();

  const menuBtn = document.getElementById('pt-mobile-menu');
  const sidebar = document.getElementById('sidebar');
  if (menuBtn && sidebar) {
    menuBtn.onclick = () => {
      const open = sidebar.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    };
  }

  let cloudState = { read: [], history: [], passed: {}, activityLog: [], shownFinal: false };
  let activeTab = 'materia';
  let currentQuiz = null;
  let quizStartTime = 0;
  let qIndex = 0;
  let score = 0;
  let answered = false;

  const mainEl = document.getElementById('main-dashboard');
  const quizEl = document.getElementById('quiz-play-view');
  const studyEl = document.getElementById('tab-materia');
  const tabLit = document.getElementById('tab-literatura');
  const tabGram = document.getElementById('tab-gramatica');
  const gridLit = document.getElementById('grid-literatura');
  const gridGram = document.getElementById('grid-gramatica');
  const progText = document.getElementById('progress-text');
  const progBar = document.getElementById('progress-bar');
  const syncStatus = document.getElementById('firebase-sync-status');

  function getCloudApi() { return window.IanCloud || null; }
  function fmtDuration(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  }

  function pushActivity(actionText) {
    cloudState.activityLog = cloudState.activityLog || [];
    cloudState.activityLog.unshift({
      at: new Date().toISOString(),
      subject: 'Português',
      action: actionText
    });
    if (cloudState.activityLog.length > 100) cloudState.activityLog.length = 100;
  }

  function loadFromFirebase() {
    const api = getCloudApi();
    if (!api) {
      if (syncStatus) syncStatus.textContent = 'A ligar ao Firebase…';
      return;
    }
    const rootState = (typeof api.getState === 'function' ? api.getState() : null) || {};
    const saved = rootState[PROGRESS_KEY] || {};
    cloudState = {
      read: Array.isArray(saved.read) ? saved.read : [],
      history: Array.isArray(saved.history) ? saved.history : [],
      passed: saved.passed && typeof saved.passed === 'object' ? saved.passed : {},
      activityLog: Array.isArray(saved.activityLog) ? saved.activityLog : [],
      shownFinal: !!saved.shownFinal
    };
    if (syncStatus) syncStatus.textContent = 'Progresso sincronizado com o Firebase.';
    renderDashboard();
  }

  function saveToFirebase() {
    const api = getCloudApi();
    if (!api) {
      if (syncStatus) syncStatus.textContent = 'Sessão Firebase necessária para gravar. Inicia sessão no portal.';
      return false;
    }
    const rootState = (typeof api.getState === 'function' ? api.getState() : {}) || { read: [], plan: [], history: [], drafts: {} };
    if (!Array.isArray(rootState.read)) rootState.read = [];
    if (!Array.isArray(rootState.plan)) rootState.plan = [];
    if (!Array.isArray(rootState.history)) rootState.history = [];
    if (!rootState.drafts || typeof rootState.drafts !== 'object') rootState.drafts = {};
    rootState[PROGRESS_KEY] = cloudState;
    if (cloudState.activityLog?.length) {
      rootState.lastStudyActivity = cloudState.activityLog[0];
    }
    if (typeof api.queue === 'function') api.queue(rootState);
    if (typeof api.flush === 'function') api.flush().catch(() => {});
    if (syncStatus) syncStatus.textContent = 'Progresso guardado no Firebase.';
    return true;
  }

  function countPassed() {
    return quizzes.filter(q => cloudState.passed[q.id] && cloudState.passed[q.id].passed).length;
  }

  document.querySelectorAll('.pt-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderDashboard();
    });
  });

  document.querySelectorAll('[data-lesson-read]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.lessonRead;
      const lessonObj = lessons.find(l => l.id === id);
      const set = new Set(cloudState.read);
      if (cb.checked) {
        set.add(id);
        pushActivity(`Marcou secção como concluída: ${lessonObj ? lessonObj.title : id}`);
      } else {
        set.delete(id);
        pushActivity(`Desmarcou secção: ${lessonObj ? lessonObj.title : id}`);
      }
      cloudState.read = [...set];
      saveToFirebase();
      renderDashboard();
    });
  });

  function renderCards(container, list) {
    container.innerHTML = '';
    list.forEach(q => {
      const rec = cloudState.passed[q.id];
      const isPassed = rec && rec.passed;
      const card = document.createElement('div');
      card.className = 'pt-quiz-card' + (isPassed ? ' passed' : '');
      const statusHtml = isPassed
        ? `<span class="pt-badge ok">Concluído (${rec.best}/${q.questions.length})</span>`
        : (rec ? `<span class="pt-badge">Melhor: ${rec.best}/${q.questions.length}</span>` : `<span class="pt-badge">Por fazer</span>`);
      card.innerHTML = `
        <div>${statusHtml}<h3 style="margin:.4rem 0 .2rem;font-size:1rem;">${q.title}</h3><p style="margin:0;color:#64748b;font-size:.86rem;">${q.topic} · ${q.questions.length} perguntas</p></div>
        <button class="btn primary">${rec ? 'Repetir quiz' : 'Iniciar quiz'}</button>
      `;
      card.querySelector('button').addEventListener('click', () => startQuiz(q.id));
      container.appendChild(card);
    });
  }

  function renderDashboard() {
    mainEl.classList.remove('hidden');
    quizEl.classList.add('hidden');
    const passedCount = countPassed();
    const readCount = cloudState.read.length;
    const pct = quizzes.length ? Math.round((passedCount / quizzes.length) * 100) : 0;
    progText.textContent = `Secções revistas: ${readCount}/${lessons.length} · Quizzes concluídos com sucesso: ${passedCount}/${quizzes.length} (mínimo 80% em cada quiz)`;
    progBar.style.width = pct + '%';

    document.querySelectorAll('[data-lesson-read]').forEach(cb => {
      cb.checked = cloudState.read.includes(cb.dataset.lessonRead);
    });

    document.querySelectorAll('.pt-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));
    studyEl.classList.toggle('hidden', activeTab !== 'materia');
    tabLit.classList.toggle('hidden', activeTab !== 'literatura');
    tabGram.classList.toggle('hidden', activeTab !== 'gramatica');

    renderCards(gridLit, quizzes.filter(q => q.category === 'literatura'));
    renderCards(gridGram, quizzes.filter(q => q.category === 'gramatica'));
  }

  function startQuiz(qid) {
    currentQuiz = quizzes.find(q => q.id === qid);
    if (!currentQuiz) return;
    qIndex = 0; score = 0; answered = false;
    quizStartTime = Date.now();
    pushActivity(`Iniciou ${currentQuiz.title}`);
    saveToFirebase();
    mainEl.classList.add('hidden');
    quizEl.classList.remove('hidden');
    renderQuestion();
  }

  function renderQuestion() {
    const item = currentQuiz.questions[qIndex];
    answered = false;
    quizEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:.5rem;">
        <button class="btn" id="back-btn">← Voltar</button>
        <span class="pt-badge">Pergunta ${qIndex + 1} de ${currentQuiz.questions.length}</span>
      </div>
      <h2 style="margin-top:0;font-size:1.15rem;">${currentQuiz.title}</h2>
      <p style="font-size:1.05rem;font-weight:600;margin-bottom:1rem;">${item.q}</p>
      <div id="options-wrap"></div>
      <div id="feedback-box" class="pt-fb hidden"></div>
      <div style="margin-top:1rem;">
        <button class="btn primary hidden" id="next-btn">${qIndex + 1 < currentQuiz.questions.length ? 'Próxima pergunta →' : 'Ver resultado'}</button>
      </div>
    `;
    document.getElementById('back-btn').addEventListener('click', renderDashboard);
    const wrap = document.getElementById('options-wrap');
    item.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'pt-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleAnswer(idx, btn));
      wrap.appendChild(btn);
    });
    document.getElementById('next-btn').addEventListener('click', () => {
      if (qIndex + 1 < currentQuiz.questions.length) { qIndex++; renderQuestion(); }
      else { finishQuiz(); }
    });
  }

  function handleAnswer(idx, clickedBtn) {
    if (answered) return;
    answered = true;
    const item = currentQuiz.questions[qIndex];
    quizEl.querySelectorAll('.pt-opt').forEach((b, i) => {
      b.disabled = true;
      if (i === item.answer) b.classList.add('correct');
    });
    const fb = document.getElementById('feedback-box');
    fb.classList.remove('hidden');
    if (idx === item.answer) {
      score++;
      fb.className = 'pt-fb ok';
      fb.textContent = 'Correto! ' + item.explanation;
    } else {
      clickedBtn.classList.add('wrong');
      fb.className = 'pt-fb err';
      fb.textContent = 'Ainda não. ' + item.explanation;
    }
    document.getElementById('next-btn').classList.remove('hidden');
  }

  function finishQuiz() {
    const total = currentQuiz.questions.length;
    const ratio = score / total;
    const passed = ratio >= PASS_RATIO;
    const durationSec = Math.max(1, Math.round((Date.now() - quizStartTime) / 1000));
    const nowIso = new Date().toISOString();
    const prev = cloudState.passed[currentQuiz.id] || { best: 0, passed: false };
    cloudState.passed[currentQuiz.id] = { best: Math.max(prev.best, score), passed: prev.passed || passed };
    cloudState.history.push({
      quizId: currentQuiz.id,
      title: currentQuiz.title,
      at: nowIso,
      date: nowIso,
      score,
      max: total,
      total,
      elapsed: durationSec,
      durationSec
    });
    pushActivity(`Concluiu ${currentQuiz.title}: ${score}/${total} (${Math.round(ratio * 100)}%) em ${fmtDuration(durationSec)}`);
    saveToFirebase();

    const allDone = countPassed() === quizzes.length;
    quizEl.innerHTML = `
      <h2 style="margin-top:0;">${currentQuiz.title}</h2>
      <p style="font-size:1.15rem;font-weight:700;">Resultado: ${score} / ${total} (${Math.round(ratio * 100)}%) · Tempo: ${fmtDuration(durationSec)}</p>
      <p>${passed ? 'Excelente trabalho! Quiz concluído com sucesso.' : 'Precisas de pelo menos 80% (4 em 5) para concluir este quiz com sucesso. Tenta novamente!'}</p>
      <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem;">
        <button class="btn primary" id="retry-btn">Repetir este quiz</button>
        <button class="btn" id="home-btn">Voltar à lista</button>
      </div>
    `;
    document.getElementById('retry-btn').addEventListener('click', () => startQuiz(currentQuiz.id));
    document.getElementById('home-btn').addEventListener('click', renderDashboard);

    if (allDone && !cloudState.shownFinal) {
      cloudState.shownFinal = true;
      saveToFirebase();
      showCompletionSurprise();
    }
  }

  function showCompletionSurprise() {
    const backdrop = document.createElement('div');
    backdrop.className = 'pt-modal-bg';
    backdrop.innerHTML = `
      <div class="pt-modal">
        <h2>Missão cumprida!</h2>
        <p>Completaste todos os 20 quizzes de Português com sucesso.</p>
        <div class="pt-reward">Parabéns Ian, ganhaste 10€ em Robux :)</div>
        <button class="btn primary" id="close-surprise">Fechar</button>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.getElementById('close-surprise').addEventListener('click', () => backdrop.remove());
  }

  window.addEventListener('ian-study-ready', loadFromFirebase);
  loadFromFirebase();
  renderDashboard();
})();
