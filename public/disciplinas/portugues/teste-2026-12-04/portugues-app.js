(function () {
  const PROGRESS_KEY = 'portugues20261204';
  const PASS_RATIO = 0.8;
  const DATA = window.PORTUGUES_DATA || { lessons: [], quizzes: [] };
  const lessons = DATA.lessons || [];
  const quizzes = DATA.quizzes || [];

  let cloudState = { read: [], history: [], passed: {}, shownFinal: false };
  let activeTab = 'materia';
  let currentQuiz = null;
  let qIndex = 0;
  let score = 0;
  let answered = false;

  const mainEl = document.getElementById('main-dashboard');
  const quizEl = document.getElementById('quiz-play-view');
  const studyEl = document.getElementById('tab-materia');
  const gridGram = document.getElementById('grid-gramatica');
  const gridLit = document.getElementById('grid-literatura');
  const tabGram = document.getElementById('tab-gramatica');
  const tabLit = document.getElementById('tab-literatura');
  const progText = document.getElementById('progress-text');
  const progBar = document.getElementById('progress-bar');
  const syncStatus = document.getElementById('firebase-sync-status');

  function getCloudApi() {
    return window.IanCloud || null;
  }

  function loadFromFirebase() {
    const api = getCloudApi();
    if (!api) {
      if (syncStatus) syncStatus.textContent = 'A ligar ao Firebase… Inicia sessão na tua conta do portal para gravar o progresso.';
      return;
    }
    const rootState = (typeof api.getState === 'function' ? api.getState() : null) || {};
    const saved = rootState[PROGRESS_KEY] || {};
    cloudState = {
      read: Array.isArray(saved.read) ? saved.read : [],
      history: Array.isArray(saved.history) ? saved.history : [],
      passed: saved.passed && typeof saved.passed === 'object' ? saved.passed : {},
      shownFinal: !!saved.shownFinal
    };
    if (syncStatus) syncStatus.textContent = 'Progresso sincronizado com o Firebase (sem gravação local).';
    renderDashboard();
  }

  function saveToFirebase() {
    const api = getCloudApi();
    if (!api) {
      if (syncStatus) syncStatus.textContent = 'Sessão Firebase necessária para guardar o progresso. Inicia sessão no portal.';
      return false;
    }
    const rootState = (typeof api.getState === 'function' ? api.getState() : {}) || {};
    rootState[PROGRESS_KEY] = cloudState;
    if (typeof api.queue === 'function') {
      api.queue(rootState);
    } else if (typeof api.save === 'function') {
      api.save(rootState);
    }
    if (syncStatus) syncStatus.textContent = 'Progresso guardado no Firebase.';
    return true;
  }

  function countPassed() {
    return quizzes.filter(q => cloudState.passed[q.id] && cloudState.passed[q.id].passed).length;
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderDashboard();
    });
  });

  document.querySelectorAll('[data-lesson-read]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.lessonRead;
      const set = new Set(cloudState.read);
      if (cb.checked) set.add(id); else set.delete(id);
      cloudState.read = [...set];
      saveToFirebase();
    });
  });

  function renderCards(container, list) {
    container.innerHTML = '';
    list.forEach(q => {
      const rec = cloudState.passed[q.id];
      const isPassed = rec && rec.passed;
      const card = document.createElement('div');
      card.className = 'quiz-card' + (isPassed ? ' passed' : '');
      const statusHtml = isPassed
        ? `<span class="badge ok">Concluído (${rec.best}/${q.questions.length})</span>`
        : (rec ? `<span class="badge">Melhor: ${rec.best}/${q.questions.length}</span>` : `<span class="badge">Por fazer</span>`);
      card.innerHTML = `
        <div>${statusHtml}<h3>${q.title}</h3><p>${q.topic} · ${q.questions.length} perguntas</p></div>
        <button class="btn btn-primary">${rec ? 'Repetir quiz' : 'Iniciar quiz'}</button>
      `;
      card.querySelector('button').addEventListener('click', () => startQuiz(q.id));
      container.appendChild(card);
    });
  }

  function renderDashboard() {
    mainEl.classList.remove('hidden');
    quizEl.classList.add('hidden');
    const passedCount = countPassed();
    const pct = quizzes.length ? Math.round((passedCount / quizzes.length) * 100) : 0;
    progText.textContent = `Progresso global: ${passedCount} de ${quizzes.length} quizzes concluídos com sucesso (mínimo 80% em cada quiz)`;
    progBar.style.width = pct + '%';

    document.querySelectorAll('[data-lesson-read]').forEach(cb => {
      cb.checked = cloudState.read.includes(cb.dataset.lessonRead);
    });

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));
    studyEl.classList.toggle('hidden', activeTab !== 'materia');
    tabGram.classList.toggle('hidden', activeTab !== 'gramatica');
    tabLit.classList.toggle('hidden', activeTab !== 'literatura');

    renderCards(gridGram, quizzes.filter(q => q.category === 'gramatica'));
    renderCards(gridLit, quizzes.filter(q => q.category === 'literatura'));
  }

  function startQuiz(qid) {
    currentQuiz = quizzes.find(q => q.id === qid);
    if (!currentQuiz) return;
    qIndex = 0; score = 0; answered = false;
    mainEl.classList.add('hidden');
    quizEl.classList.remove('hidden');
    renderQuestion();
  }

  function renderQuestion() {
    const item = currentQuiz.questions[qIndex];
    answered = false;
    quizEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:.5rem;">
        <button class="btn btn-light" id="back-btn">← Voltar</button>
        <span class="badge">Pergunta ${qIndex + 1} de ${currentQuiz.questions.length}</span>
      </div>
      <h2 style="margin-top:0;font-size:1.15rem;">${currentQuiz.title}</h2>
      <p style="font-size:1.05rem;font-weight:600;margin-bottom:1rem;">${item.q}</p>
      <div id="options-wrap"></div>
      <div id="feedback-box" class="feedback hidden"></div>
      <div style="margin-top:1rem;">
        <button class="btn btn-primary hidden" id="next-btn">${qIndex + 1 < currentQuiz.questions.length ? 'Próxima pergunta →' : 'Ver resultado'}</button>
      </div>
    `;
    document.getElementById('back-btn').addEventListener('click', renderDashboard);
    const wrap = document.getElementById('options-wrap');
    item.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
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
    quizEl.querySelectorAll('.option-btn').forEach((b, i) => {
      b.disabled = true;
      if (i === item.answer) b.classList.add('correct');
    });
    const fb = document.getElementById('feedback-box');
    fb.classList.remove('hidden');
    if (idx === item.answer) {
      score++;
      fb.className = 'feedback ok';
      fb.textContent = 'Correto! ' + item.explanation;
    } else {
      clickedBtn.classList.add('wrong');
      fb.className = 'feedback err';
      fb.textContent = 'Ainda não. ' + item.explanation;
    }
    document.getElementById('next-btn').classList.remove('hidden');
  }

  function finishQuiz() {
    const total = currentQuiz.questions.length;
    const ratio = score / total;
    const passed = ratio >= PASS_RATIO;
    const prev = cloudState.passed[currentQuiz.id] || { best: 0, passed: false };
    cloudState.passed[currentQuiz.id] = { best: Math.max(prev.best, score), passed: prev.passed || passed };
    cloudState.history.push({ quizId: currentQuiz.id, score, total, date: new Date().toISOString() });
    saveToFirebase();

    const allDone = countPassed() === quizzes.length;
    quizEl.innerHTML = `
      <h2 style="margin-top:0;">${currentQuiz.title}</h2>
      <p style="font-size:1.15rem;font-weight:700;">Resultado: ${score} / ${total} (${Math.round(ratio * 100)}%)</p>
      <p>${passed ? 'Excelente trabalho! Quiz concluído com sucesso.' : 'Precisas de pelo menos 80% (4 em 5) para concluir este quiz com sucesso. Tenta novamente!'}</p>
      <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem;">
        <button class="btn btn-primary" id="retry-btn">Repetir este quiz</button>
        <button class="btn btn-light" id="home-btn">Voltar à lista</button>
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
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-card">
        <h2>Missão cumprida!</h2>
        <p>Completaste todos os 20 quizzes de Português com sucesso.</p>
        <div class="reward-msg">Parabéns Ian, ganhaste 10€ em Robux :)</div>
        <button class="btn btn-primary" id="close-surprise">Fechar</button>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.getElementById('close-surprise').addEventListener('click', () => backdrop.remove());
  }

  window.addEventListener('ian-study-ready', loadFromFirebase);
  loadFromFirebase();
  renderDashboard();
})();
