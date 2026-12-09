const $=id=>document.getElementById(id);

let filterSubject='all',filterState='all';

function el(tag,text,parent,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;parent?.append(n);return n;}
function plain(x){return new DOMParser().parseFromString(String(x??''),'text/html').body.textContent||'';}
function fmtDate(x){if(!x)return '—';const d=new Date(x);return Number.isFinite(d.getTime())?d.toLocaleString('pt-PT'):'—';}
const fmtSec=sec=>{const n=Number(sec);if(!Number.isFinite(n))return '—';const m=Math.floor(n/60),s=Math.floor(n%60);return m>0?`${m}m ${String(s).padStart(2,'0')}s`:`${s}s`;};
const fmtTotalSec=sec=>{const s=Math.max(0,Math.round(Number(sec)||0));if(!s)return '0m';const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);return h>0?`${h}h ${String(m).padStart(2,'0')}m`:`${Math.max(1,m)}m`;};
const isAutoDone=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)&&(t-ev)>=2*86400000;};
const daysUntil=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return null;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)?Math.round((ev-t)/86400000):null;};
const badgeClass=pct=>pct===null?'ac-badge ac-badge-neutral':pct>=75?'ac-badge ac-badge-ok':pct>=50?'ac-badge ac-badge-mid':'ac-badge ac-badge-low';

const subjectData=sid=>sid==='economia-a'?window.ECONOMIA_DATA:sid==='filosofia'?window.FILOSOFIA_DATA:sid==='portugues'?window.PORTUGUES_DATA:sid==='matematica-a'?window.MAT_AFIM_CONFIG:sid==='geografia'||sid==='geografia-a'?window.PORTAL_DATA:null;
const quizTitle=(sid,qid)=>{const d=subjectData(sid);return d?.quizzes?.find(q=>q.id===qid)?.title||d?.archivedQuizzes?.find(q=>q.id===qid)?.title||String(qid);};
function sourceFor(s,subject,event){if(event.progressKey)return s[event.progressKey]||{};if(subject.id==='geografia-a'&&event.id==='prova-comum-2026-11-13')return s;if(subject.id==='filosofia'&&event.id==='prova-comum-2026-11-19')return s.philosophy20261119||{};return {};}

function fold(parent,key,title,statusHtml,cls){
 const d=el('details',undefined,parent,cls);d.dataset.fold=key;
 const summary=el('summary',undefined,d),copy=el('span',undefined,summary,'ac-fold-copy');
 el('span',title,copy,'ac-fold-title');
 if(statusHtml){const st=el('span',undefined,copy,'ac-fold-status');st.innerHTML=statusHtml;}
 const content=el('div',undefined,d,'ac-fold-body');
 return {d,content};
}

function renderEventQuizzes(container,sub,e,bucket,done){
 const history=Array.isArray(bucket.history)?bucket.history:[];
 const readSet=new Set(bucket.read||[]);
 const qIds=Array.isArray(e.quizIds)?e.quizIds:[];
 const byQuiz=new Map();
 for(const a of history){
  const qid=a.quizId||a.title||'quiz';
  if(!byQuiz.has(qid))byQuiz.set(qid,[]);
  byQuiz.get(qid).push(a);
 }
 const allQIds=[...new Set([...qIds,...byQuiz.keys()])];
 const lTotal=(e.lessonIds||[]).length||e.sectionCount||0;
 const lRead=(e.lessonIds||[]).length?e.lessonIds.filter(id=>readSet.has(id)).length:readSet.size;
 const doneQ=new Set(history.filter(r=>!r.practice).map(r=>r.quizId));
 const qTotal=qIds.length||e.quizCount||allQIds.length;
 const qDone=done?qTotal:(qIds.length?qIds.filter(id=>doneQ.has(id)).length:doneQ.size);
 const pct=qTotal?Math.round((qDone/qTotal)*100):done?100:0;

 const top=el('div',undefined,container,'ac-prog-wrap');
 top.style.display='flex';top.style.flexWrap='wrap';top.style.alignItems='center';top.style.justifyContent='space-between';top.style.gap='10px';
 const info=el('div',undefined,top);
 info.style.flex='1 1 240px';
 el('div',`Secções revistas: ${lRead}/${lTotal} · Quizzes: ${qDone}/${qTotal} (${pct}%)${done?' · Concluído (48h+)':''}`,info,'ac-kpi-sub');
 const bar=el('div',undefined,info,'ac-prog-bar');
 const fill=el('div',undefined,bar,'ac-prog-fill');fill.style.width=pct+'%';
 if(e.url){
  const link=el('a',done?'Rever matéria →':'Ir treinar →',top,done?'btn':'btn primary');
  link.href='./'+String(e.url).replace(/^\.\//,'');
 }

 if(!allQIds.length){
  el('p',done?'Avaliação concluída sem tentativas registadas.':'Ainda sem quizzes realizados nesta matéria.',container,'muted');
  return;
 }

 const wrap=el('div',undefined,container,'ac-table-wrap');
 const table=el('table',undefined,wrap,'ac-table');
 table.innerHTML='<thead><tr><th>Quiz</th><th>Estado</th><th>Melhor</th><th>Última</th><th>Tentativas</th><th>Tempo</th></tr></thead><tbody></tbody>';
 const tbody=table.querySelector('tbody');
 for(const qid of allQIds){
  const list=byQuiz.get(qid)||[];
  const tr=el('tr',undefined,tbody);
  if(!list.length){
   el('td',plain(quizTitle(sub.id,qid)),tr);
   const tdSt=el('td',undefined,tr);
   tdSt.innerHTML=done?'<span class="ac-badge ac-badge-ok">Concluído (48h+)</span>':'<span class="ac-badge ac-badge-neutral">Por fazer</span>';
   el('td','—',tr);el('td','—',tr);el('td','0',tr);el('td','—',tr);
   continue;
  }
  const sorted=[...list].sort((a,b)=>(Date.parse(b.at??b.date)||0)-(Date.parse(a.at??a.date)||0));
  const last=sorted[0];
  const best=[...sorted].sort((a,b)=>(b.score/((b.max??b.total)||1))-(a.score/((a.max??a.total)||1)))[0];
  const bMax=best.max??best.total??0,bPct=bMax?Math.round((best.score/bMax)*100):null;
  const lMax=last.max??last.total??0,lPct=lMax?Math.round((last.score/lMax)*100):null;
  el('td',plain(last.title||quizTitle(sub.id,qid)),tr);
  const tdSt=el('td',undefined,tr);
  tdSt.innerHTML=done?'<span class="ac-badge ac-badge-ok">Concluído</span>':'<span class="ac-badge ac-badge-ok">Feito</span>';
  const tdB=el('td',undefined,tr);
  tdB.innerHTML=`<span class="${badgeClass(bPct)}">${best.score}/${bMax}${bPct!==null?' ('+bPct+'%)':''}</span>`;
  el('td',`${last.score}/${lMax}${lPct!==null?' ('+lPct+'%)':''} · ${fmtDate(last.at??last.date)}`,tr);
  el('td',String(list.length),tr);
  el('td',fmtSec(last.elapsed??last.durationSec),tr);
 }
}

function render(){
 const host=$('ian-res-app'),st=$('ian-res-status');
 const api=window.IanCloud,data=window.PORTAL_DATA;
 if(!host||!data||!api||typeof api.getState!=='function')return;
 const s=api.getState()||{};
 const subjects=data.subjects||[];
 const opened=new Set([...host.querySelectorAll('[data-fold][open]')].map(n=>n.dataset.fold));
 host.replaceChildren();

 const allEvents=[];
 for(const sub of subjects)for(const e of sub.events||[]){
  const auto=isAutoDone(e.date);
  const done=s.topicChecks?.['assessment:'+sub.id+'/'+e.id]===true||auto;
  allEvents.push({sub,e,done,auto,bucket:sourceFor(s,sub,e)});
 }

 const pending=allEvents.filter(x=>!x.done).sort((a,b)=>(a.e.date||'9999').localeCompare(b.e.date||'9999'));
 const completed=allEvents.filter(x=>x.done);
 const next=pending[0];

 let pQDone=0,pQTotal=0,pRead=0,pSec=0;
 for(const x of pending){
  const readSet=new Set(x.bucket.read||[]),hist=Array.isArray(x.bucket.history)?x.bucket.history:[];
  const lIds=x.e.lessonIds||[],qIds=x.e.quizIds||[];
  pSec+=lIds.length||x.e.sectionCount||0;
  pRead+=lIds.length?lIds.filter(id=>readSet.has(id)).length:readSet.size;
  pQTotal+=qIds.length||x.e.quizCount||0;
  const doneQ=new Set(hist.filter(r=>!r.practice).map(r=>r.quizId));
  pQDone+=qIds.length?qIds.filter(id=>doneQ.has(id)).length:doneQ.size;
 }

 const allHist=allEvents.flatMap(x=>Array.isArray(x.bucket.history)?x.bucket.history:[]);
 const scored=allHist.filter(a=>(a.max??a.total)>0);
 const recent=scored.sort((a,b)=>(Date.parse(b.at??b.date)||0)-(Date.parse(a.at??a.date)||0)).slice(0,10);
 const avgPct=recent.length?Math.round(recent.reduce((acc,a)=>acc+(a.score/(a.max??a.total))*100,0)/recent.length):null;
 const totalSec=allHist.reduce((acc,a)=>acc+(Number(a.elapsed??a.durationSec)||0),0);

 const grid=el('div',undefined,host,'ac-kpi-grid');
 const card=(lbl,val,sub)=>{const c=el('div',undefined,grid,'ac-kpi');el('div',lbl,c,'ac-kpi-label');el('div',val,c,'ac-kpi-value');el('div',sub,c,'ac-kpi-sub');};
 const dLeft=next?daysUntil(next.e.date):null;
 card('Próximo desafio',next?next.sub.name:'Tudo concluído!',next?`${next.e.date.split('-').reverse().join('/')}${dLeft!==null?(dLeft===0?' · Hoje':dLeft>0?` · em ${dLeft}d`:''):''}`:'Sem avaliações pendentes');
 card('Quizzes pendentes',`${pQDone}/${pQTotal}`,`${pRead}/${pSec} secções revistas`);
 const mood=avgPct===null?'Faz o teu primeiro quiz':avgPct>=80?'Excelente ritmo!':avgPct>=60?'Bom trabalho — continua!':'Foca nos erros para subir!';
 card('Média recente',avgPct!==null?`${avgPct}%`:'—',recent.length?`${mood} (${recent.length} últimas)`:mood);
 card('Total de treino',`${allHist.length} ${allHist.length===1?'tentativa':'tentativas'}`,`Tempo em quizzes: ${fmtTotalSec(totalSec)}`);

 const fBar=el('div',undefined,host,'ac-grades-filters');
 el('strong','Filtrar:',fBar);
 const fSubj=document.createElement('select');
 fSubj.innerHTML='<option value="all">Todas as disciplinas</option>'+subjects.map(x=>`<option value="${x.id}">${x.name}</option>`).join('');
 fSubj.value=filterSubject;
 fSubj.onchange=()=>{filterSubject=fSubj.value;render();};
 fBar.append(fSubj);

 const fSt=document.createElement('select');
 fSt.innerHTML='<option value="all">Todos os estados</option><option value="pending">Em curso / Pendentes</option><option value="done">Concluídos (48h+)</option>';
 fSt.value=filterState;
 fSt.onchange=()=>{filterState=fSt.value;render();};
 fBar.append(fSt);

 const match=x=>(filterSubject==='all'||x.sub.id===filterSubject)&&(filterState==='all'||(filterState==='pending'?!x.done:x.done));
 const fPending=pending.filter(match);
 const fCompleted=completed.filter(match);

 if(filterState!=='done'){
  const pendSec=el('section',undefined,host,'panel');
  el('h2',`Em curso · Próximas avaliações (${fPending.length})`,pendSec);
  if(!fPending.length){
   el('p','Todas as avaliações e quizzes deste filtro estão concluídos. Bom trabalho!',pendSec,'muted');
  }else{
   for(const {sub,e,done,bucket} of fPending){
    const key='active:'+sub.id+'/'+e.id;
    const f=fold(pendSec,key,`${sub.name} · ${e.title}`,`${e.date?e.date.split('-').reverse().join('/')+' · ':''}<span class="ac-badge ac-badge-mid">Em curso</span>`,'ac-assessment');
    f.d.open=opened.has(key)||fPending.length<=2;
    renderEventQuizzes(f.content,sub,e,bucket,done);
   }
  }
 }

 if(filterState!=='pending'){
  const compSec=el('section',undefined,host,'panel');compSec.style.marginTop='1.25rem';
  el('h2',`Histórico de quizzes concluídos (${fCompleted.length})`,compSec);
  if(!fCompleted.length){
   el('p','Ainda sem avaliações concluídas neste filtro.',compSec,'muted');
  }else{
   const bySub=new Map();
   for(const item of fCompleted){
    if(!bySub.has(item.sub.id))bySub.set(item.sub.id,{sub:item.sub,items:[]});
    bySub.get(item.sub.id).items.push(item);
   }
   for(const {sub,items} of bySub.values()){
    let attempts=0,pctSum=0,pctCount=0;
    for(const {bucket} of items){
     const h=Array.isArray(bucket.history)?bucket.history:[];
     attempts+=h.length;
     h.forEach(a=>{const m=a.max??a.total??0;if(m>0){pctSum+=(a.score/m)*100;pctCount++;}});
    }
    const subAvg=pctCount?Math.round(pctSum/pctCount):null;
    const subKey='done-sub:'+sub.id;
    const subFold=fold(compSec,subKey,sub.name,`${items.length} ${items.length===1?'matéria':'matérias'} · ${attempts} ${attempts===1?'tentativa':'tentativas'} <span class="${badgeClass(subAvg)}">${subAvg!==null?'Média '+subAvg+'%':'Concluído'}</span>`,'ac-subject');
    subFold.d.open=opened.has(subKey);
    for(const {e,done,bucket} of items){
     const evKey='done-ev:'+sub.id+'/'+e.id;
     const evFold=fold(subFold.content,evKey,`${e.title} (${e.date?e.date.split('-').reverse().join('/'):''})`,'<span class="ac-badge ac-badge-ok">Concluído (48h+)</span>','ac-assessment');
     evFold.d.open=opened.has(evKey);
     renderEventQuizzes(evFold.content,sub,e,bucket,done);
    }
   }
  }
 }

 if(st)st.textContent='Progresso sincronizado com a nuvem.';
}

const side=document.getElementById('sidebar'),menu=document.getElementById('results-menu');
if(side&&menu){
 const close=()=>{side.classList.remove('open');menu.setAttribute('aria-expanded','false');};
 menu.onclick=()=>menu.setAttribute('aria-expanded',String(side.classList.toggle('open')));
 document.addEventListener('click',e=>{if(innerWidth<=700&&!e.target.closest('.sidebar,.mobile-menu'))close();});
}

window.addEventListener('ian-study-ready',render);
window.addEventListener('ian-study-updated',render);
if(window.IanCloud)render();
