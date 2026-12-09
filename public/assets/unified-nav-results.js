/* Single source of truth for Sidebar (Pai vs Ian) + Global Results Integration */
export function initUnifiedNavAndResults() {
  const ROOT = document.body.dataset.root || '';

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
    const sig = `${sup ? 'sup' : 'ian'}:${currentSubj}:${ROOT}:v5`;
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
         <a href="${ROOT}resultados.html"><span class="symbol" aria-hidden="true">▥</span>Os meus resultados</a>
         <a href="${ROOT}notas.html"><span class="symbol" aria-hidden="true">▤</span>As minhas notas</a>`;

    const supBlock = sup
      ? `<div class="navlabel">ACOMPANHAR O IAN</div>
         <nav class="nav" aria-label="Acompanhar o Ian">
           <a href="${ROOT}acompanhamento.html#report" data-monitor-nav="report"><span class="symbol" aria-hidden="true">◉</span>Resumo do Ian</a>
           <a href="${ROOT}acompanhamento.html#grades" data-monitor-nav="grades"><span class="symbol" aria-hidden="true">▤</span>Notas do Ian</a>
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

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      renderUnifiedSidebar();
    });
  }

  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('ian-study-ready', schedule);
  schedule();
}
