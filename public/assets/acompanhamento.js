import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot,collection,query,orderBy,limit,startAfter,getDocs} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';
import {initUnifiedNavAndResults} from './unified-nav-results.js?v=20261204b';

const $=id=>document.getElementById(id);
try {
const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),IAN='e8qdr6yFCXYkZco5QZafsswdRkZ2',SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
let unsub=null,unsubActivity=null,generation=0,activityGeneration=0,busy=false,cursor=null,hasMore=false,firstBatch=true,activityFilter='all';
const batches=new Map();

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./acompanhamento-folds.css?v=20261204d',import.meta.url).href;document.head.append(css);
initUnifiedNavAndResults();

function el(tag,text,parent,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;parent?.append(n);return n;}
function plain(x){return new DOMParser().parseFromString(String(x??''),'text/html').body.textContent||'';}
function date(x){if(x===undefined||x===null||x==='')return '—';const d=x?.toDate?x.toDate():new Date(x);return Number.isFinite(d.getTime())?d.toLocaleString('pt-PT'):'—';}
const fmtSec=sec=>{const n=Number(sec);if(!Number.isFinite(n))return '—';const m=Math.floor(n/60),s=Math.floor(n%60);return m>0?`${m}m ${String(s).padStart(2,'0')}s`:`${s}s`;};
const isAutoDone=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)&&(t-ev)>=2*86400000;};
const daysUntil=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return null;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)?Math.round((ev-t)/86400000):null;};
const badgeClass=pct=>pct===null?'ac-badge ac-badge-neutral':pct>=75?'ac-badge ac-badge-ok':pct>=50?'ac-badge ac-badge-mid':'ac-badge ac-badge-low';

const data=subject=>subject==='economia-a'?window.ECONOMIA_DATA:subject==='filosofia'?window.FILOSOFIA_DATA:subject==='portugues'?window.PORTUGUES_DATA:subject==='matematica-a'?window.MAT_AFIM_CONFIG:subject==='geografia'||subject==='geografia-a'?window.PORTAL_DATA:null;
const subjectName=s=>s==='geografia'?'Geografia A':window.PORTAL_DATA?.subjects?.find(x=>x.id===s)?.name||'Portal';
const quiz=(subject,id)=>data(subject)?.quizzes?.find(q=>q.id===id)||(subject==='economia-a'?data(subject)?.archivedQuizzes?.find(q=>q.id===id):undefined);
function label(subject,id){
 if(String(id).startsWith('assessment:')){const [sid,eid]=id.slice(11).split('/');const s=window.PORTAL_DATA?.subjects?.find(s=>s.id===sid),e=s?.events?.find(e=>e.id===eid);return (s?.name||sid)+' — '+(e?.title||eid);}
 const d=data(subject),l=d?.lessons?.find(l=>l.id===id);if(l)return plain(l.title);
 return ({ler:'Rever o guia',treinar:'Fazer um quiz',corrigir:'Voltar aos erros'})[id]||quiz(subject,id)?.title||String(id);
}
function sourceFor(s,subject,event){if(event.progressKey)return s[event.progressKey]||{};if(subject.id==='geografia-a'&&event.id==='prova-comum-2026-11-13')return s;if(subject.id==='filosofia'&&event.id==='prova-comum-2026-11-19')return s.philosophy20261119||{};return {};}
function fold(parent,key,title,statusHtml,cls){
 const d=el('details',undefined,parent,cls);d.dataset.fold=key;
 const summary=el('summary',undefined,d),copy=el('span',undefined,summary,'ac-fold-copy');
 el('span',title,copy,'ac-fold-title');
 if(statusHtml){const st=el('span',undefined,copy,'ac-fold-status');st.innerHTML=statusHtml;}
 const content=el('div',undefined,d,'ac-fold-body');
 return {d,content};
}

function renderKpis(s,subjects,raw){
 const allEvents=[];
 for(const sub of subjects)for(const e of sub.events||[]){
  const done=s.topicChecks?.['assessment:'+sub.id+'/'+e.id]===true||isAutoDone(e.date);
  allEvents.push({sub,e,done,bucket:sourceFor(s,sub,e)});
 }
 const pending=allEvents.filter(x=>!x.done).sort((a,b)=>(a.e.date||'9999').localeCompare(b.e.date||'9999'));
 const next=pending[0];
 let pRead=0,pSec=0,pQDone=0,pQTotal=0;
 for(const x of pending){
  const readSet=new Set(x.bucket.read||[]),hist=Array.isArray(x.bucket.history)?x.bucket.history:[];
  const lIds=x.e.lessonIds||[],qIds=x.e.quizIds||[];
  pSec+=lIds.length||x.e.sectionCount||0;
  pRead+=lIds.length?lIds.filter(id=>readSet.has(id)).length:readSet.size;
  pQTotal+=qIds.length||x.e.quizCount||0;
  const doneQ=new Set(hist.filter(r=>!r.practice).map(r=>r.quizId));
  pQDone+=qIds.length?qIds.filter(id=>doneQ.has(id)).length:doneQ.size;
 }
 const allHist=allEvents.flatMap(x=>Array.isArray(x.bucket.history)?x.bucket.history:[]).filter(a=>(a.max??a.total)>0);
 const recent=allHist.sort((a,b)=>(Date.parse(b.at??b.date)||0)-(Date.parse(a.at??a.date)||0)).slice(0,10);
 const avgPct=recent.length?Math.round(recent.reduce((acc,a)=>acc+(a.score/(a.max??a.total))*100,0)/recent.length):null;

 const grid=el('div',undefined,$('report'),'ac-kpi-grid');
 const card=(lbl,val,sub)=>{const c=el('div',undefined,grid,'ac-kpi');el('div',lbl,c,'ac-kpi-label');el('div',val,c,'ac-kpi-value');el('div',sub,c,'ac-kpi-sub');};
 const dLeft=next?daysUntil(next.e.date):null;
 card('Próxima avaliação',next?next.sub.name:'Tudo concluído',next?`${next.e.date.split('-').reverse().join('/')}${dLeft!==null?(dLeft===0?' · Hoje':dLeft>0?` · em ${dLeft}d`:''):''}`:'Sem provas pendentes');
 card('Progresso pendente',`${pQDone}/${pQTotal} quizzes`,`${pRead}/${pSec} secções revistas`);
 card('Média (últimos quizzes)',avgPct!==null?`${avgPct}%`:'—',recent.length?`Baseado em ${recent.length} tentativas`:'Sem quizzes concluídos');
 card('Última gravação',raw.updatedAt?date(raw.updatedAt):'—','Sincronizado com a nuvem');
 return {allEvents,pending,completed:allEvents.filter(x=>x.done)};
}

function renderSummaryList(container,items,opened){
 for(const {sub,e,done,bucket} of items){
  const key='assessment:'+sub.id+'/'+e.id;
  const readSet=new Set(bucket.read||[]),hist=Array.isArray(bucket.history)?bucket.history:[];
  const lTotal=(e.lessonIds||[]).length||e.sectionCount||0;
  const lRead=(e.lessonIds||[]).length?e.lessonIds.filter(id=>readSet.has(id)).length:readSet.size;
  const qTotal=(e.quizIds||[]).length||e.quizCount||0;
  const doneQ=new Set(hist.filter(r=>!r.practice).map(r=>r.quizId));
  const qDone=(e.quizIds||[]).length?e.quizIds.filter(id=>doneQ.has(id)).length:doneQ.size;
  const pct=qTotal?Math.round((qDone/qTotal)*100):0;
  const statusBadge=done?'<span class="ac-badge ac-badge-ok">Concluída</span>':qDone>0||lRead>0?'<span class="ac-badge ac-badge-mid">Em curso</span>':'<span class="ac-badge ac-badge-neutral">Por iniciar</span>';
  const f=fold(container,key,`${sub.name} · ${e.title}`,`${e.date?e.date.split('-').reverse().join('/')+' · ':''}${statusBadge}`,'ac-assessment');
  f.d.open=opened.has(key);f.d.classList.toggle('ac-is-complete',done);
  const pw=el('div',undefined,f.content,'ac-prog-wrap');
  el('div',`Secções revistas: ${lRead}/${lTotal} · Quizzes realizados: ${qDone}/${qTotal} (${pct}%)`,pw,'ac-kpi-sub');
  const bar=el('div',undefined,pw,'ac-prog-bar');
  const fill=el('div',undefined,bar,'ac-prog-fill');fill.style.width=pct+'%';
 }
}

function renderAllIanResults(s,subjects,opened){
 const sec=el('section',undefined,$('report'),'panel');sec.id='resultados';sec.style.marginTop='1.25rem';
 el('h2','Resultados do Ian — Todos os quizzes por disciplina',sec);
 for(const subject of subjects){
  const events=subject.events||[];if(!events.length)continue;
  let subAttempts=0,subPctSum=0,subPctCount=0;
  for(const e of events){
   const hist=Array.isArray(sourceFor(s,subject,e).history)?sourceFor(s,subject,e).history:[];
   subAttempts+=hist.length;
   hist.forEach(a=>{const m=a.max??a.total??0;if(m>0){subPctSum+=(a.score/m)*100;subPctCount++;}});
  }
  const subAvg=subPctCount?Math.round(subPctSum/subPctCount):null;
  const subKey='res-subject:'+subject.id;
  const subFold=fold(sec,subKey,subject.name,`${events.length} ${events.length===1?'matéria':'matérias'} · ${subAttempts} ${subAttempts===1?'tentativa':'tentativas'} <span class="${badgeClass(subAvg)}">${subAvg!==null?'Média '+subAvg+'%':'Sem notas'}</span>`,'ac-subject');
  subFold.d.open=opened.has(subKey);

  for(const e of events){
   const bucket=sourceFor(s,subject,e)||{};
   const history=Array.isArray(bucket.history)?bucket.history:[];
   const read=Array.isArray(bucket.read)?bucket.read:[];
   const byQuiz=new Map();
   for(const a of history){
    const qid=a.quizId||a.title||'quiz';
    if(!byQuiz.has(qid))byQuiz.set(qid,[]);
    byQuiz.get(qid).push(a);
   }
   let evPctSum=0,evPctCount=0;
   history.forEach(a=>{const m=a.max??a.total??0;if(m>0){evPctSum+=(a.score/m)*100;evPctCount++;}});
   const evAvg=evPctCount?Math.round(evPctSum/evPctCount):null;
   const evKey='res-event:'+subject.id+'/'+e.id;
   const qTotal=(e.quizIds||[]).length||e.quizCount||byQuiz.size;
   const evFold=fold(subFold.content,evKey,`${e.title} (${e.date?e.date.split('-').reverse().join('/'):''})`,`${byQuiz.size}/${qTotal} quizzes · ${read.length} secções <span class="${badgeClass(evAvg)}">${evAvg!==null?evAvg+'%':'Por iniciar'}</span>`,'ac-assessment');
   evFold.d.open=opened.has(evKey);

   if(!history.length){el('p','Sem tentativas registadas nesta matéria.',evFold.content,'muted');continue;}
   const wrap=el('div',undefined,evFold.content,'ac-table-wrap');
   const table=el('table',undefined,wrap,'ac-table');
   table.innerHTML='<thead><tr><th>Quiz</th><th>Melhor</th><th>Última</th><th>Tentativas</th><th>Tempo</th></tr></thead><tbody></tbody>';
   const tbody=table.querySelector('tbody');
   for(const [qid,list] of byQuiz.entries()){
    const sorted=[...list].sort((a,b)=>(Date.parse(b.at??b.date)||0)-(Date.parse(a.at??a.date)||0));
    const last=sorted[0];
    const best=[...sorted].sort((a,b)=>(b.score/((b.max??b.total)||1))-(a.score/((a.max??a.total)||1)))[0];
    const bMax=best.max??best.total??0,bPct=bMax?Math.round((best.score/bMax)*100):null;
    const lMax=last.max??last.total??0,lPct=lMax?Math.round((last.score/lMax)*100):null;
    const tr=el('tr',undefined,tbody);
    el('td',plain(last.title||label(subject.id,qid)),tr);
    const tdB=el('td',undefined,tr);tdB.innerHTML=`<span class="${badgeClass(bPct)}">${best.score}/${bMax}${bPct!==null?' ('+bPct+'%)':''}</span>`;
    el('td',`${last.score}/${lMax}${lPct!==null?' ('+lPct+'%)':''} · ${date(last.at??last.date)}`,tr);
    el('td',String(list.length),tr);
    el('td',fmtSec(last.elapsed??last.durationSec),tr);
   }
  }
 }
}

function render(raw){
 const s=typeof raw.state==='string'?JSON.parse(raw.state):raw.state;
 if(!s||!Array.isArray(s.history))throw Error('Formato de progresso inválido.');
 const opened=new Set([...$('report').querySelectorAll('[data-fold][open]')].map(n=>n.dataset.fold));
 $('report').replaceChildren();$('report').hidden=false;$('print').hidden=false;
 const subjects=window.PORTAL_DATA?.subjects||[];
 const {pending,completed}=renderKpis(s,subjects,raw);

 const pendSec=el('section',undefined,$('report'),'panel');
 el('h2',`Avaliações pendentes (${pending.length})`,pendSec);
 if(!pending.length)el('p','Todas as avaliações publicadas estão concluídas.',pendSec,'muted');
 else renderSummaryList(pendSec,pending,opened);

 if(completed.length){
  const compFold=fold($('report'),'completed-history',`Histórico de avaliações concluídas (${completed.length})`,'Recolhido para manter o foco nas próximas','panel ac-subject');
  compFold.d.open=opened.has('completed-history');
  renderSummaryList(compFold.content,completed,opened);
 }
 renderAllIanResults(s,subjects,opened);
 if(location.hash==='#resultados')document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'});
}

function dayLabel(ms){
 const d=new Date(ms),now=new Date();
 const key=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
 const today=key(now),yest=key(new Date(now.getFullYear(),now.getMonth(),now.getDate()-1)),k=key(d);
 return k===today?'Hoje':k===yest?'Ontem':d.toLocaleDateString('pt-PT');
}

function renderActivity(){
 const ordered=[...batches.values()].sort((a,b)=>(Number(b.data().revision)||0)-(Number(a.data().revision)||0));
 const allEntries=ordered.flatMap(snap=>{const b=snap.data();return [...(b.events||[])].reverse().map(e=>({e,savedAt:b.savedAt}));});
 const study=allEntries.filter(x=>x.e.type!=='page'&&x.e.type!=='draftRemoved');
 const filtered=study.filter(x=>activityFilter==='all'?true:activityFilter==='quiz'?(x.e.type==='completed'||x.e.type==='started'):(x.e.type==='read'||x.e.type==='check'||x.e.type==='plan'));

 $('events').replaceChildren();cursor=ordered.at(-1)||null;$('more').hidden=!hasMore;
 const bar=el('div',undefined,$('events'),'ac-filters');
 [['all','Tudo'],['quiz','Quizzes'],['read','Leitura']].forEach(([id,txt])=>{
  const b=el('button',txt,bar,'ac-filter-btn'+(activityFilter===id?' active':''));b.type='button';
  b.onclick=()=>{activityFilter=id;renderActivity();};
 });
 if(!filtered.length){el('p','Sem registos de estudo neste filtro.',$('events'),'muted');return;}

 const groups=new Map();
 for(const item of filtered){
  const ts=Date.parse(item.e.at)||Date.now();
  const dl=dayLabel(ts);
  if(!groups.has(dl))groups.set(dl,[]);
  groups.get(dl).push(item);
 }
 let first=true;
 for(const [dl,items] of groups.entries()){
  const qCount=items.filter(x=>x.e.type==='completed').length;
  const rCount=items.filter(x=>x.e.type==='read'||x.e.type==='check').length;
  const det=el('details',undefined,$('events'),'ac-day-group');det.open=first;first=false;
  el('summary',`${dl} · ${items.length} ações (${qCount} quizzes · ${rCount} leituras)`,det);
  for(const {e} of items){
   const isQuiz=e.type==='completed',isRead=e.type==='read'||e.type==='check';
   const row=el('div',undefined,det,'ac-act-item '+(isQuiz?'ac-act-quiz':isRead?'ac-act-read':''));
   const name=e.label||label(e.subject,e.key||'');
   const t=new Date(e.at).toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
   if(isQuiz&&e.result){
    const m=e.result.max??e.result.total??0,pct=m?Math.round((e.result.score/m)*100):null;
    row.innerHTML=`<strong>${t} · ${subjectName(e.subject)}</strong> · Quiz concluído: ${plain(e.result.title||name)} <span class="${badgeClass(pct)}">${e.result.score}/${m}${pct!==null?' ('+pct+'%)':''}</span> · ${fmtSec(e.result.elapsed??e.result.durationSec)}`;
   }else{
    const verb=e.type==='read'?(e.value?'Reviu secção':'Desmarcou secção'):e.type==='check'?'Assinalou objetivo':e.type==='started'?'Iniciou quiz':e.type==='answer'?'Respondeu em quiz':e.type;
    el('span',`${t} · ${subjectName(e.subject)} · ${verb}: ${name}`,row);
   }
  }
 }
}

function watchActivity(){
 unsubActivity?.();const token=++activityGeneration,g=generation;batches.clear();cursor=null;firstBatch=true;hasMore=false;busy=false;$('events').replaceChildren();$('more').hidden=true;$('audit-status').textContent='A carregar atividade…';
 unsubActivity=onSnapshot(query(collection(db,'users',IAN,'activity'),orderBy('revision','desc'),limit(20)),{includeMetadataChanges:true},snap=>{
  if(g!==generation||token!==activityGeneration)return;
  snap.docs.forEach(d=>batches.set(d.id,d));if(firstBatch){hasMore=snap.size===20;firstBatch=false;}
  renderActivity();$('audit-status').textContent=batches.size?'Atualização automática ativa. Ações agrupadas por dia.':'Ainda sem atividade de estudo registada.';
 },error=>{if(g===generation&&token===activityGeneration)$('audit-status').textContent='Não foi possível atualizar a atividade: '+error.message;});
}
async function loadMore(){
 if(busy||!cursor||!hasMore)return;busy=true;const g=generation,token=activityGeneration,after=cursor;$('more').disabled=true;
 try{const snap=await getDocs(query(collection(db,'users',IAN,'activity'),orderBy('revision','desc'),startAfter(after),limit(20)));if(g!==generation||token!==activityGeneration)return;snap.docs.forEach(d=>batches.set(d.id,d));hasMore=snap.size===20;renderActivity();}catch(error){if(g===generation&&token===activityGeneration)$('audit-status').textContent='Não foi possível carregar registos anteriores: '+error.message;}finally{if(token===activityGeneration){busy=false;$('more').disabled=false;}}
}
$('refresh').onclick=()=>watchActivity();$('more').onclick=()=>loadMore();
let printState=[];$('print').onclick=()=>{printState=[...document.querySelectorAll('details')].map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true);window.print();};window.addEventListener('afterprint',()=>{printState.forEach(([d,open])=>{if(d.isConnected)d.open=open;});printState=[];});
$('logout').onclick=async()=>{try{await signOut(auth);location.replace('./login.html');}catch{$('status').textContent='Não foi possível terminar a sessão.';}};
onAuthStateChanged(auth,user=>{
 generation++;activityGeneration++;unsub?.();unsub=null;unsubActivity?.();unsubActivity=null;batches.clear();cursor=null;busy=false;$('more').disabled=false;$('report').replaceChildren();$('events').replaceChildren();$('report').hidden=true;$('audit').hidden=true;$('print').hidden=true;$('logout').hidden=!user;
 if(!user){location.replace('./login.html');return;}if(user.uid!==SUPERVISOR){$('status').textContent='Área reservada à conta de acompanhamento.';return;}
 $('audit').hidden=false;watchActivity();const g=generation;
 unsub=onSnapshot(doc(db,'users',IAN,'progresso','portal'),{includeMetadataChanges:true},snap=>{if(g!==generation)return;if(!snap.exists()){$('report').replaceChildren();$('report').hidden=true;$('print').hidden=true;$('status').textContent='Sem progresso disponível.';return;}try{render(snap.data());$('status').textContent='Progresso sincronizado com a nuvem (apenas leitura).';}catch(error){$('report').replaceChildren();$('print').hidden=true;$('status').textContent=error.message;}},error=>{if(g===generation){$('report').replaceChildren();$('print').hidden=true;$('status').textContent='Não foi possível ler o progresso: '+error.message;}});
});
} catch (err) {
 if ($('status')) $('status').textContent = 'Erro ao iniciar acompanhamento: ' + (err?.message || err);
 console.error(err);
}
