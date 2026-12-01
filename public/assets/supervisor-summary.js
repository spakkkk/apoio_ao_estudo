import {getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';
import {dashboardModel,todayISO} from './dashboard.js';
const SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1',IAN='e8qdr6yFCXYkZco5QZafsswdRkZ2';
export function enhanceSupervisorSummary(){
 if(document.body.dataset.page!=='home'||document.body.dataset.ianSummary)return;
 const auth=getAuth(getApp());if(auth.currentUser?.uid!==SUPERVISOR)return;document.body.dataset.ianSummary='1';
 let state=null,status='A carregar o progresso do Ian…',queued=false,stop;
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const text=(n,value)=>{if(n.textContent!==String(value))n.textContent=String(value);};
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render();});}
 function render(){
  const stats=document.querySelector('.stats');if(!stats)return;
  const original=[...stats.querySelectorAll('.stat:not(.pa-ian-stat)')];if(original.length<3)return;
  original[1].hidden=true;original[2].hidden=true;
  for(const kind of ['sections','quizzes'])if(!stats.querySelector('[data-ian-stat="'+kind+'"]')){const card=make('div','stat pa-ian-stat'),icon=make('span','stat-icon',kind==='sections'?'▤':'◇'),copy=make('div');icon.setAttribute('aria-hidden','true');card.dataset.ianStat=kind;copy.append(make('strong','','—'),make('small'),make('small','pa-ian-source'));card.append(icon,copy);stats.append(card);}
  const model=state&&window.PORTAL_DATA?dashboardModel(window.PORTAL_DATA,state,todayISO()):null;
  for(const [kind,total,left,label] of [['sections',model?.sectionTotal,model?.sections,'Secções do Ian concluídas'],['quizzes',model?.quizTotal,model?.quizzes,'Quizzes do Ian concluídos']]){const card=stats.querySelector('[data-ian-stat="'+kind+'"]');card.setAttribute('aria-busy',String(!model));text(card.querySelector('strong'),model?Math.max(0,total-left)+'/'+total:'—');text(card.querySelector('small'),label+(model?' · Faltam concluir '+left:''));text(card.querySelector('.pa-ian-source'),status);}
 }
 const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('ian-study-ready',schedule);schedule();
 stop=onSnapshot(doc(getFirestore(getApp()),'users',IAN,'progresso','portal'),{includeMetadataChanges:true},snap=>{
  if(auth.currentUser?.uid!==SUPERVISOR)return;
  try{if(!snap.exists())throw Error('Sem progresso do Ian disponível.');const raw=snap.data().state,parsed=typeof raw==='string'?JSON.parse(raw):raw;if(!parsed||!Array.isArray(parsed.history)||!Array.isArray(parsed.read))throw Error('Formato de progresso do Ian inválido.');state=parsed;status=snap.metadata.fromCache?'Ian · dados em cache; a confirmar no servidor.':'Ian · progresso confirmado pelo servidor.';}catch(e){state=null;status=e.message;}schedule();
 },()=>{state=null;status='Não foi possível ler o progresso do Ian. Consulta o acompanhamento.';schedule();});
 const off=onAuthStateChanged(auth,user=>{if(user?.uid===SUPERVISOR)return;stop?.();off();state=null;status='Sessão de acompanhamento terminada.';schedule();});
}


/* pa-supervisor-detail-v4 */
(function () {
  function fmtSec(sec) {
    if (!Number.isFinite(sec)) return '—';
    const m = Math.floor(sec / 60), s = sec % 60;
    return m > 0 ? m + 'm ' + String(s).padStart(2, '0') + 's' : s + 's';
  }
  function renderSupervisorExtras() {
    if (!location.pathname.includes('acompanhamento')) return;
    const api = window.IanCloud, data = window.PORTAL_DATA;
    if (!api || !data) return;
    const state = (typeof api.getState === 'function' ? api.getState() : null) || {};
    let host = document.getElementById('pa-supervisor-detail-v4');
    if (!host) {
      host = document.createElement('section');
      host.id = 'pa-supervisor-detail-v4';
      host.className = 'panel';
      host.style.marginTop = '1.25rem';
      (document.getElementById('view') || document.body).appendChild(host);
    }
    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const checks = state.topicChecks || {};
    const pending = [], done = [];
    for (const s of data.subjects || []) {
      for (const e of s.events || []) {
        const key = s.id + '/' + e.id;
        const evUtc = /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? Date.parse(e.date + 'T00:00:00Z') : NaN;
        const autoDone = Number.isFinite(evUtc) && (todayUtc - evUtc) >= 2 * 86400000;
        const isDone = checks['assessment:' + key] === true || autoDone;
        const bucket = e.progressKey ? (state[e.progressKey] || {}) : state;
        const item = { subject: s.name, event: e, isDone, read: bucket.read || [], history: bucket.history || [], activityLog: bucket.activityLog || [] };
        (isDone ? done : pending).push(item);
      }
    }
    const renderGroup = (title, list) => {
      if (!list.length) return '<h3>' + title + '</h3><p class="muted">Sem matérias neste grupo.</p>';
      return '<h3>' + title + '</h3>' + list.map(it => {
        const readList = it.read.length ? it.read.join(', ') : 'Nenhuma secção marcada ainda';
        const attempts = it.history.length
          ? '<ul>' + it.history.slice().reverse().map(h => '<li><strong>' + (h.title || h.quizId) + '</strong> · ' + (h.date ? new Date(h.date).toLocaleString('pt-PT') : '') + ' · <strong>' + h.score + '/' + h.total + '</strong> · Tempo: ' + fmtSec(h.durationSec) + '</li>').join('') + '</ul>'
          : '<p class="muted">Sem tentativas registadas.</p>';
        const acts = it.activityLog.length
          ? '<ul>' + it.activityLog.slice(0, 10).map(a => '<li>' + new Date(a.at).toLocaleString('pt-PT') + ' · ' + a.action + '</li>').join('') + '</ul>'
          : '';
        return '<div style="border:1px solid #d9e1ee;border-radius:10px;padding:12px;margin:10px 0;"><h4>' + it.subject + ' — ' + it.event.title + ' (' + it.event.date + ')</h4><p><strong>Secções marcadas como concluídas (' + it.read.length + '):</strong> ' + readList + '</p><p><strong>Todas as tentativas de quizzes:</strong></p>' + attempts + (acts ? '<p><strong>Atividade real de estudo:</strong></p>' + acts : '') + '</div>';
      }).join('');
    };
    host.innerHTML = '<h2>Detalhe completo do estudo (Conta do Pai)</h2>' + renderGroup('Matérias pendentes', pending) + renderGroup('Matérias concluídas', done);
  }
  window.addEventListener('ian-study-ready', renderSupervisorExtras);
  setTimeout(renderSupervisorExtras, 1200);
})();
