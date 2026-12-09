import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot,collection,query,orderBy,limit,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';
import {initUnifiedNavAndResults} from './unified-nav-results.js?v=20261209e';

const $=id=>document.getElementById(id);
try {
const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),IAN='e8qdr6yFCXYkZco5QZafsswdRkZ2',SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
let unsub=null,unsubVisits=null,unsubGrades=null,generation=0;
let lastRawReport=null;
let visitStats={lastLogin:null,weeklyVisits:0,sessions:[],loaded:false};

const DEFAULT_TYPES=['Prova Comum','Micro-avaliação','Teste','Teste (LEI)','Teste (CO)'];
const PERIODS=['1.º Período','2.º Período','3.º Período'];
let gradesData={types:[...DEFAULT_TYPES],entries:[],goals:{}};
let gradeFilterSubject='all',gradeFilterPeriod='all';
let gradeSort={col:'date',dir:'desc'};

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./acompanhamento-folds.css?v=20261204d',import.meta.url).href;document.head.append(css);
initUnifiedNavAndResults();

function el(tag,text,parent,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;parent?.append(n);return n;}
function plain(x){return new DOMParser().parseFromString(String(x??''),'text/html').body.textContent||'';}
function date(x){if(x===undefined||x===null||x==='')return '—';const d=x?.toDate?x.toDate():new Date(x);return Number.isFinite(d.getTime())?d.toLocaleString('pt-PT'):'—';}
const fmtSec=sec=>{const n=Number(sec);if(!Number.isFinite(n))return '—';const m=Math.floor(n/60),s=Math.floor(n%60);return m>0?`${m}m ${String(s).padStart(2,'0')}s`:`${s}s`;};
const fmtDuration=ms=>{const s=Math.max(0,Math.round(ms/1000));if(s<60)return s<5?'< 1m':`${s}s`;const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return h>0?`${h}h ${String(m).padStart(2,'0')}m`:`${m}m ${String(r).padStart(2,'0')}s`;};
const isAutoDone=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)&&(t-ev)>=2*86400000;};
const daysUntil=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return null;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),ev=Date.parse(d+'T00:00:00Z');return Number.isFinite(ev)?Math.round((ev-t)/86400000):null;};
const badgeClass=pct=>pct===null?'ac-badge ac-badge-neutral':pct>=75?'ac-badge ac-badge-ok':pct>=50?'ac-badge ac-badge-mid':'ac-badge ac-badge-low';
const gradeBadgeClass=val=>val===null?'ac-badge ac-badge-neutral':val>=14?'ac-badge ac-badge-ok':val>=10?'ac-badge ac-badge-mid':'ac-badge ac-badge-low';

function weightedAvg(list){
 let sum=0,wSum=0;
 for(const item of list){
  const score=Number(item.score);
  const w=Number(item.weight);
  const weight=Number.isFinite(w)&&w>0?w:1;
  if(Number.isFinite(score)){sum+=score*weight;wSum+=weight;}
 }
 return wSum>0?sum/wSum:null;
}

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

async function saveGrades(nextData){
 gradesData={types:nextData.types||[...DEFAULT_TYPES],entries:nextData.entries||[],goals:nextData.goals||{}};
 const st=$('grades-status');
 if(st)st.textContent='A guardar na nuvem…';
 const ref=doc(db,'users',SUPERVISOR,'progresso','portal');
 try{
  await runTransaction(db,async tx=>{
   const snap=await tx.get(ref);
   const raw=snap.exists()?snap.data():{};
   let state={read:[],plan:[],history:[],drafts:{}};
   try{
    const parsed=typeof raw.state==='string'?JSON.parse(raw.state):raw.state;
    if(parsed&&typeof parsed==='object')state=parsed;
   }catch{}
   state.parentGrades={types:gradesData.types,entries:gradesData.entries,goals:gradesData.goals};
   const nextRev=(Number(raw.revision)||0)+1;
   tx.set(ref,{schema:1,revision:nextRev,state:JSON.stringify(state),updatedAt:serverTimestamp()});
  });
  if(st)st.textContent='Notas e objetivos sincronizados com a nuvem.';
 }catch(e){
  if(st)st.textContent='Erro ao guardar: '+e.message;
 }
}

function sortEntries(list){
 const {col,dir}=gradeSort;
 const mul=dir==='asc'?1:-1;
 return [...list].sort((a,b)=>{
  let va,vb;
  if(col==='score'){va=Number(a.score)||0;vb=Number(b.score)||0;return (va-vb)*mul;}
  if(col==='weight'){va=Number(a.weight)||1;vb=Number(b.weight)||1;return (va-vb)*mul;}
  if(col==='subject'){va=subjectName(a.subject);vb=subjectName(b.subject);return va.localeCompare(vb,'pt')*mul;}
  if(col==='period'){va=String(a.period||'');vb=String(b.period||'');return va.localeCompare(vb,'pt')*mul;}
  if(col==='type'){va=String(a.type||'');vb=String(b.type||'');return va.localeCompare(vb,'pt')*mul;}
  if(col==='note'){va=String(a.note||'');vb=String(b.note||'');return va.localeCompare(vb,'pt')*mul;}
  va=String(a.date||'');vb=String(b.date||'');return va.localeCompare(vb)*mul;
 });
}

function renderGrades(){
 const host=$('grades-app');
 if(!host)return;
 // Preserve focus & in-progress typing across Firestore snapshot re-renders (fixes Tab jumping)
 let focusSel=null,focusVal=null;
 const ae=document.activeElement;
 if(ae&&host.contains(ae)){
  if(ae.dataset?.goalKey){focusSel=`[data-goal-key="${CSS.escape(ae.dataset.goalKey)}"]`;focusVal=ae.value;}
  else if(ae.dataset?.weightId){focusSel=`[data-weight-id="${CSS.escape(ae.dataset.weightId)}"]`;focusVal=ae.value;}
 }
 host.replaceChildren();
 const subjects=window.PORTAL_DATA?.subjects||[];
 const types=[...new Set([...DEFAULT_TYPES,...(gradesData.types||[])])];
 const entries=Array.isArray(gradesData.entries)?gradesData.entries:[];
 const goals=gradesData.goals&&typeof gradesData.goals==='object'?gradesData.goals:{};

 const form=el('form',undefined,host,'ac-grades-form');
 const mkField=(lbl,ctrl)=>{const w=el('label',undefined,form,'ac-grades-field');el('span',lbl,w);w.append(ctrl);return ctrl;};

 const selSubj=document.createElement('select');
 subjects.forEach(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.name;selSubj.append(o);});
 mkField('Disciplina',selSubj);

 const selPeriod=document.createElement('select');
 PERIODS.forEach(p=>{const o=document.createElement('option');o.value=p;o.textContent=p;selPeriod.append(o);});
 mkField('Período',selPeriod);

 const selType=document.createElement('select');
 types.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;selType.append(o);});
 mkField('Tipo de avaliação',selType);

 const inpScore=document.createElement('input');
 inpScore.type='number';inpScore.min='0';inpScore.max='20';inpScore.step='0.1';inpScore.required=true;inpScore.placeholder='Ex.: 16,5';
 mkField('Nota (0 a 20)',inpScore);

 const inpWeight=document.createElement('input');
 inpWeight.type='number';inpWeight.min='0.1';inpWeight.max='100';inpWeight.step='0.1';inpWeight.required=true;inpWeight.value='1';inpWeight.placeholder='Ex.: 1 ou 35';
 mkField('Peso (ex.: 1 ou %)',inpWeight);

 const inpDate=document.createElement('input');
 inpDate.type='date';inpDate.value=new Date().toISOString().slice(0,10);
 mkField('Data',inpDate);

 const inpNote=document.createElement('input');
 inpNote.type='text';inpNote.maxLength=80;inpNote.placeholder='Opcional (ex.: Função afim)';
 mkField('Observação',inpNote);

 const act=el('div',undefined,form,'ac-grades-actions');
 const btnAdd=el('button','Adicionar nota',act,'btn primary');btnAdd.type='submit';

 form.onsubmit=async e=>{
  e.preventDefault();
  const val=Number(String(inpScore.value).replace(',','.'));
  const wVal=Number(String(inpWeight.value).replace(',','.'));
  if(!Number.isFinite(val)||val<0||val>20)return;
  const weight=Number.isFinite(wVal)&&wVal>0?Math.round(wVal*100)/100:1;
  const item={id:'g-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),subject:selSubj.value,period:selPeriod.value,type:selType.value,score:Math.round(val*10)/10,weight,date:inpDate.value||'',note:inpNote.value.trim()};
  await saveGrades({types,entries:[item,...entries],goals});
  renderGrades();
 };

 const typesBar=el('div',undefined,host,'ac-types-bar');
 el('strong','Tipos de teste:',typesBar);
 types.forEach(t=>{
  const chip=el('span',t,typesBar,'ac-type-chip');
  if(!DEFAULT_TYPES.includes(t)){
   const rm=el('button','×',chip);rm.type='button';rm.title='Remover tipo';
   rm.onclick=async()=>{await saveGrades({types:types.filter(x=>x!==t),entries,goals});renderGrades();};
  }
 });
 const inpNewType=document.createElement('input');inpNewType.type='text';inpNewType.placeholder='Novo tipo (ex.: Trabalho, Oral)…';inpNewType.maxLength=40;
 typesBar.append(inpNewType);
 const btnType=el('button','+ Adicionar tipo',typesBar,'btn');btnType.type='button';
 btnType.onclick=async()=>{
  const v=inpNewType.value.trim();
  if(!v||types.some(x=>x.toLowerCase()===v.toLowerCase()))return;
  await saveGrades({types:[...types,v],entries,goals});
  renderGrades();
 };

 el('h3','Médias ponderadas e objetivos por disciplina e período',host);
 const summary=el('div',undefined,host,'ac-grades-summary');
 subjects.forEach(s=>{
  const subEntries=entries.filter(e=>e.subject===s.id);
  const allAvg=weightedAvg(subEntries);
  const card=el('div',undefined,summary,'ac-grade-card');
  const h=el('h3',undefined,card);
  el('span',s.name,h);
  const badge=el('span',allAvg!==null?`Global ${allAvg.toFixed(1)}`:'Sem notas',h,gradeBadgeClass(allAvg));
  badge.title='Média ponderada global da disciplina';
  const pGrid=el('div',undefined,card,'ac-grade-periods');
  PERIODS.forEach(p=>{
   const pe=subEntries.filter(e=>e.period===p);
   const pAvg=weightedAvg(pe);
   const gKey=s.id+'|'+p;
   const goalVal=Number.isFinite(Number(goals[gKey]))?Number(goals[gKey]):null;
   const box=el('div',undefined,pGrid,'ac-grade-period');
   el('small',p.replace(' Período',' P.'),box);
   el('strong',pAvg!==null?pAvg.toFixed(1):'—',box);
   el('small',pe.length?`${pe.length} ${pe.length===1?'nota':'notas'}`:'0 notas',box);
   const gRow=el('div',undefined,box,'ac-goal-row');
   const gInp=document.createElement('input');
   gInp.type='number';gInp.min='0';gInp.max='20';gInp.step='0.5';
   gInp.className='ac-goal-input';
   gInp.dataset.goalKey=gKey;
   gInp.placeholder='Obj.';
   gInp.title=`Objetivo para ${s.name} (${p})`;
   if(goalVal!==null)gInp.value=String(goalVal);
   gInp.onchange=()=>{
    const rawV=gInp.value.trim();
    const nextGoals={...gradesData.goals};
    if(!rawV){delete nextGoals[gKey];}
    else{
     const n=Number(rawV.replace(',','.'));
     if(!Number.isFinite(n)||n<0||n>20){gInp.value=goalVal!==null?String(goalVal):'';return;}
     nextGoals[gKey]=Math.round(n*10)/10;
    }
    saveGrades({types:gradesData.types,entries:gradesData.entries,goals:nextGoals});
   };
   gRow.append(gInp);
   if(goalVal!==null&&pAvg!==null){
    const diff=pAvg-goalVal;
    el('small',diff>=0?`✓ +${diff.toFixed(1)}`:`${diff.toFixed(1)}`,gRow,diff>=0?'ac-goal-ok':'ac-goal-low');
   }
  });
 });

 const fBar=el('div',undefined,host,'ac-grades-filters');
 el('strong','Registos de notas:',fBar);
 const fSubj=document.createElement('select');
 fSubj.innerHTML='<option value="all">Todas as disciplinas</option>'+subjects.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
 fSubj.value=gradeFilterSubject;
 fSubj.onchange=()=>{gradeFilterSubject=fSubj.value;renderGrades();};
 fBar.append(fSubj);

 const fPer=document.createElement('select');
 fPer.innerHTML='<option value="all">Todos os períodos</option>'+PERIODS.map(p=>`<option value="${p}">${p}</option>`).join('');
 fPer.value=gradeFilterPeriod;
 fPer.onchange=()=>{gradeFilterPeriod=fPer.value;renderGrades();};
 fBar.append(fPer);

 const filtered=sortEntries(entries.filter(e=>(gradeFilterSubject==='all'||e.subject===gradeFilterSubject)&&(gradeFilterPeriod==='all'||e.period===gradeFilterPeriod)));
 if(!filtered.length){el('p','Ainda sem notas registadas neste filtro.',host,'muted');}
 else{
  const wrap=el('div',undefined,host,'ac-table-wrap');
  const table=el('table',undefined,wrap,'ac-table');
  const thead=el('thead',undefined,table);
  const headRow=el('tr',undefined,thead);
  [['date','Data'],['subject','Disciplina'],['period','Período'],['type','Tipo'],['score','Nota'],['weight','Peso'],['note','Obs.']].forEach(([col,lbl])=>{
   const th=el('th',undefined,headRow);
   const arrow=gradeSort.col===col?(gradeSort.dir==='asc'?' ▲':' ▼'):' ⇅';
   const btn=el('button',lbl+arrow,th,'ac-sort-btn');btn.type='button';
   btn.onclick=()=>{gradeSort={col,dir:gradeSort.col===col&&gradeSort.dir==='asc'?'desc':'asc'};renderGrades();};
  });
  el('th','',headRow);

  const tbody=el('tbody',undefined,table);
  filtered.forEach(item=>{
   const tr=el('tr',undefined,tbody);
   el('td',item.date?item.date.split('-').reverse().join('/'):'—',tr);
   el('td',subjectName(item.subject),tr);
   el('td',item.period,tr);
   el('td',item.type,tr);
   const tdScore=el('td',undefined,tr);
   el('span',Number(item.score).toFixed(1),tdScore,gradeBadgeClass(Number(item.score)));
   const tdWeight=el('td',undefined,tr);
   const wInput=document.createElement('input');
   wInput.type='number';wInput.min='0.1';wInput.max='100';wInput.step='0.1';
   wInput.className='ac-weight-input';
   wInput.dataset.weightId=item.id;
   wInput.value=String(Number.isFinite(Number(item.weight))&&Number(item.weight)>0?Number(item.weight):1);
   wInput.title='Altera o peso desta nota para a média';
   wInput.onchange=()=>{
    const nw=Number(String(wInput.value).replace(',','.'));
    if(!Number.isFinite(nw)||nw<=0){wInput.value=String(item.weight||1);return;}
    const updated=gradesData.entries.map(x=>x.id===item.id?{...x,weight:Math.round(nw*100)/100}:x);
    saveGrades({types:gradesData.types,entries:updated,goals:gradesData.goals});
   };
   tdWeight.append(wInput);
   el('td',item.note||'—',tr);
   const tdAct=el('td',undefined,tr);
   const del=el('button','Apagar',tdAct,'btn ac-btn-danger');del.type='button';
   del.onclick=async()=>{await saveGrades({types,entries:entries.filter(x=>x.id!==item.id),goals});renderGrades();};
  });
 }

 if(focusSel){
  const restored=host.querySelector(focusSel);
  if(restored){
   if(focusVal!==null&&restored.value!==focusVal)restored.value=focusVal;
   restored.focus({preventScroll:true});
  }
 }
}

function watchGrades(){
 unsubGrades?.();
 const g=generation;
 $('grades-status').textContent='A carregar notas…';
 unsubGrades=onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),{includeMetadataChanges:true},snap=>{
  if(g!==generation)return;
  if(snap.exists()){
   const raw=snap.data();
   let state={};
   try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
   const pg=state.parentGrades||{};
   gradesData={types:Array.isArray(pg.types)?pg.types:[...DEFAULT_TYPES],entries:Array.isArray(pg.entries)?pg.entries:[],goals:pg.goals&&typeof pg.goals==='object'?pg.goals:{}};
   $('grades-status').textContent=gradesData.entries.length?'Notas e objetivos sincronizados com a nuvem.':'Pronto para registar a primeira nota ou objetivo.';
  }else{
   gradesData={types:[...DEFAULT_TYPES],entries:[],goals:{}};
   $('grades-status').textContent='Pronto para registar a primeira nota ou objetivo.';
  }
  renderGrades();
 },error=>{
  if(g===generation)$('grades-status').textContent='Não foi possível ler as notas: '+error.message;
 });
}

function watchVisits(){
 unsubVisits?.();
 const g=generation;
 unsubVisits=onSnapshot(query(collection(db,'users',IAN,'activity'),orderBy('revision','desc'),limit(100)),{includeMetadataChanges:true},snap=>{
  if(g!==generation)return;
  const weekAgo=Date.now()-7*86400000;
  const timestamps=[];
  for(const d of snap.docs){
   const b=d.data()||{};
   const events=Array.isArray(b.events)?b.events:[];
   let any=false;
   for(const e of events){
    const ms=Date.parse(e?.at||'');
    if(Number.isFinite(ms)){timestamps.push(ms);any=true;}
   }
   if(!any&&b.savedAt?.toMillis)timestamps.push(b.savedAt.toMillis());
  }
  timestamps.sort((a,b)=>a-b);
  const sessions=[];
  const GAP=30*60*1000;
  for(const ts of timestamps){
   const cur=sessions[sessions.length-1];
   if(!cur||(ts-cur.end)>GAP)sessions.push({start:ts,end:ts,events:1});
   else{cur.end=ts;cur.events++;}
  }
  sessions.reverse();
  const weeklyVisits=sessions.filter(s=>s.end>=weekAgo).length;
  const lastLogin=sessions.length?sessions[0].end:null;
  visitStats={lastLogin,weeklyVisits,sessions,loaded:true};
  if(lastRawReport){try{render(lastRawReport);}catch{}}
 },()=>{
  if(g===generation){visitStats={lastLogin:null,weeklyVisits:0,sessions:[],loaded:true};}
 });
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
 const lastAccess=visitStats.lastLogin?date(visitStats.lastLogin):(raw.updatedAt?date(raw.updatedAt):'—');
 const visitsSub=visitStats.loaded?`${visitStats.weeklyVisits} ${visitStats.weeklyVisits===1?'visita':'visitas'} nos últimos 7 dias`:'A calcular visitas da semana…';
 card('Último acesso',lastAccess,visitsSub);
 card('Última gravação',raw.updatedAt?date(raw.updatedAt):'—','Sincronizado com a nuvem');
 return {allEvents,pending,completed:allEvents.filter(x=>x.done)};
}

function renderSessionsList(opened){
 const sessions=visitStats.sessions||[];
 const totalTime=sessions.reduce((acc,s)=>acc+(s.end-s.start),0);
 const f=fold($('report'),'access-sessions',`Histórico de acessos (${sessions.length})`,sessions.length?`Tempo total estimado: ${fmtDuration(totalTime)}`:'Sem acessos registados','panel ac-subject');
 f.d.open=opened.has('access-sessions');
 if(!sessions.length){el('p','Sem sessões registadas.',f.content,'muted');return;}
 const scroll=el('div',undefined,f.content,'ac-sessions-scroll');
 const table=el('table',undefined,scroll,'ac-table');
 table.innerHTML='<thead><tr><th>Início</th><th>Fim</th><th>Duração</th><th>Ações</th></tr></thead><tbody></tbody>';
 const tbody=table.querySelector('tbody');
 sessions.forEach(s=>{
  const tr=el('tr',undefined,tbody);
  el('td',date(s.start),tr);
  el('td',date(s.end),tr);
  el('td',fmtDuration(s.end-s.start),tr);
  el('td',String(s.events),tr);
 });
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
 lastRawReport=raw;
 const s=typeof raw.state==='string'?JSON.parse(raw.state):raw.state;
 if(!s||!Array.isArray(s.history))throw Error('Formato de progresso inválido.');
 const opened=new Set([...$('report').querySelectorAll('[data-fold][open]')].map(n=>n.dataset.fold));
 $('report').replaceChildren();$('report').hidden=false;$('print').hidden=false;
 const subjects=window.PORTAL_DATA?.subjects||[];
 const {pending,completed}=renderKpis(s,subjects,raw);
 renderSessionsList(opened);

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

let printState=[];$('print').onclick=()=>{printState=[...document.querySelectorAll('details')].map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true);window.print();};window.addEventListener('afterprint',()=>{printState.forEach(([d,open])=>{if(d.isConnected)d.open=open;});printState=[];});
$('logout').onclick=async()=>{try{await signOut(auth);location.replace('./login.html');}catch{$('status').textContent='Não foi possível terminar a sessão.';}};
onAuthStateChanged(auth,user=>{
 generation++;unsub?.();unsub=null;unsubVisits?.();unsubVisits=null;unsubGrades?.();unsubGrades=null;lastRawReport=null;visitStats={lastLogin:null,weeklyVisits:0,sessions:[],loaded:false};$('report').replaceChildren();$('report').hidden=true;$('grades-section').hidden=true;$('print').hidden=true;$('logout').hidden=!user;
 if(!user){location.replace('./login.html');return;}if(user.uid!==SUPERVISOR){$('status').textContent='Área reservada à conta de acompanhamento.';return;}
 $('grades-section').hidden=false;watchVisits();watchGrades();const g=generation;
 unsub=onSnapshot(doc(db,'users',IAN,'progresso','portal'),{includeMetadataChanges:true},snap=>{if(g!==generation)return;if(!snap.exists()){$('report').replaceChildren();$('report').hidden=true;$('print').hidden=true;$('status').textContent='Sem progresso disponível.';return;}try{render(snap.data());$('status').textContent='Progresso sincronizado com a nuvem (apenas leitura).';}catch(error){$('report').replaceChildren();$('print').hidden=true;$('status').textContent=error.message;}},error=>{if(g===generation){$('report').replaceChildren();$('print').hidden=true;$('status').textContent='Não foi possível ler o progresso: '+error.message;}});
});
} catch (err) {
 if ($('status')) $('status').textContent = 'Erro ao iniciar acompanhamento: ' + (err?.message || err);
 console.error(err);
}
