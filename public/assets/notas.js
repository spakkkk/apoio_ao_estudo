import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const $=id=>document.getElementById(id);
const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
const PERIODS=['1.º Período','2.º Período','3.º Período'];

let entries=[],goals={};
let filterSubject='all',filterPeriod='all';
let sort={col:'date',dir:'desc'};

function el(tag,text,parent,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;parent?.append(n);return n;}
const subjectName=s=>s==='geografia'?'Geografia A':window.PORTAL_DATA?.subjects?.find(x=>x.id===s)?.name||'Portal';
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

function sortEntries(list){
 const {col,dir}=sort;
 const mul=dir==='asc'?1:-1;
 return [...list].sort((a,b)=>{
  if(col==='score')return ((Number(a.score)||0)-(Number(b.score)||0))*mul;
  if(col==='weight')return ((Number(a.weight)||1)-(Number(b.weight)||1))*mul;
  if(col==='subject')return subjectName(a.subject).localeCompare(subjectName(b.subject),'pt')*mul;
  if(col==='period')return String(a.period||'').localeCompare(String(b.period||''),'pt')*mul;
  if(col==='type')return String(a.type||'').localeCompare(String(b.type||''),'pt')*mul;
  if(col==='note')return String(a.note||'').localeCompare(String(b.note||''),'pt')*mul;
  return String(a.date||'').localeCompare(String(b.date||''))*mul;
 });
}

function render(){
 const host=$('ian-grades-app');
 if(!host)return;
 host.replaceChildren();
 const subjects=window.PORTAL_DATA?.subjects||[];

 el('h2','Médias e objetivos por disciplina',host);
 const summary=el('div',undefined,host,'ac-grades-summary');
 subjects.forEach(s=>{
  const subEntries=entries.filter(e=>e.subject===s.id);
  const allAvg=weightedAvg(subEntries);
  const card=el('div',undefined,summary,'ac-grade-card');
  const h=el('h3',undefined,card);
  el('span',s.name,h);
  el('span',allAvg!==null?`Global ${allAvg.toFixed(1)}`:'Sem notas',h,gradeBadgeClass(allAvg));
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
   if(goalVal!==null){
    const gRow=el('div',undefined,box,'ac-goal-row');
    el('span',`🎯 Obj. ${goalVal.toFixed(1)}`,gRow,'ac-goal-pill');
    if(pAvg!==null){
     const diff=pAvg-goalVal;
     const ok=diff>=0;
     el('span',ok?`✓ +${diff.toFixed(1)}`:`${diff.toFixed(1)}`,gRow,'ac-goal-diff '+(ok?'ac-goal-diff-ok':'ac-goal-diff-low'));
     const bar=el('div',undefined,gRow,'ac-goal-bar');
     const fill=el('div',undefined,bar,'ac-goal-bar-fill '+(ok?'is-ok':'is-low'));
     fill.style.width=Math.min(100,Math.max(8,Math.round((pAvg/Math.max(0.1,goalVal))*100)))+'%';
    }
   }
  });
 });

 const fBar=el('div',undefined,host,'ac-grades-filters');
 el('strong','As minhas classificações:',fBar);
 const fSubj=document.createElement('select');
 fSubj.innerHTML='<option value="all">Todas as disciplinas</option>'+subjects.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
 fSubj.value=filterSubject;
 fSubj.onchange=()=>{filterSubject=fSubj.value;render();};
 fBar.append(fSubj);

 const fPer=document.createElement('select');
 fPer.innerHTML='<option value="all">Todos os períodos</option>'+PERIODS.map(p=>`<option value="${p}">${p}</option>`).join('');
 fPer.value=filterPeriod;
 fPer.onchange=()=>{filterPeriod=fPer.value;render();};
 fBar.append(fPer);

 const filtered=sortEntries(entries.filter(e=>(filterSubject==='all'||e.subject===filterSubject)&&(filterPeriod==='all'||e.period===filterPeriod)));
 if(!filtered.length){el('p','Ainda sem notas registadas neste filtro.',host,'muted');return;}

 const wrap=el('div',undefined,host,'ac-table-wrap');
 const table=el('table',undefined,wrap,'ac-table');
 const thead=el('thead',undefined,table);
 const headRow=el('tr',undefined,thead);
 [['date','Data'],['subject','Disciplina'],['period','Período'],['type','Tipo'],['score','Nota'],['weight','Peso'],['note','Obs.']].forEach(([col,lbl])=>{
  const th=el('th',undefined,headRow);
  const arrow=sort.col===col?(sort.dir==='asc'?' ▲':' ▼'):' ⇅';
  const btn=el('button',lbl+arrow,th,'ac-sort-btn');btn.type='button';
  btn.onclick=()=>{sort={col,dir:sort.col===col&&sort.dir==='asc'?'desc':'asc'};render();};
 });

 const tbody=el('tbody',undefined,table);
 filtered.forEach(item=>{
  const tr=el('tr',undefined,tbody);
  el('td',item.date?item.date.split('-').reverse().join('/'):'—',tr);
  el('td',subjectName(item.subject),tr);
  el('td',item.period,tr);
  el('td',item.type,tr);
  const tdScore=el('td',undefined,tr);
  el('span',Number(item.score).toFixed(1),tdScore,gradeBadgeClass(Number(item.score)));
  el('td',String(Number.isFinite(Number(item.weight))&&Number(item.weight)>0?Number(item.weight):1),tr);
  el('td',item.note||'—',tr);
 });
}

const side=document.getElementById('sidebar'),menu=document.getElementById('grades-menu');
if(side&&menu){
 const close=()=>{side.classList.remove('open');menu.setAttribute('aria-expanded','false');};
 menu.onclick=()=>menu.setAttribute('aria-expanded',String(side.classList.toggle('open')));
 document.addEventListener('click',e=>{if(innerWidth<=700&&!e.target.closest('.sidebar,.mobile-menu'))close();});
}

onAuthStateChanged(auth,user=>{
 if(!user)return;
 onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),{includeMetadataChanges:true},snap=>{
  if(snap.exists()){
   const raw=snap.data();
   let state={};
   try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
   const pg=state.parentGrades||{};
   entries=Array.isArray(pg.entries)?pg.entries:[];
   goals=pg.goals&&typeof pg.goals==='object'?pg.goals:{};
   $('ian-grades-status').textContent='Notas e objetivos sincronizados (apenas leitura).';
  }else{
   entries=[];goals={};
   $('ian-grades-status').textContent='Ainda sem notas registadas.';
  }
  render();
 },error=>{
  $('ian-grades-status').textContent='Sem permissão no Firestore para ler as notas da conta do Pai ('+error.message+').';
 });
});
