import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyC7qmpQmNAA1Y5WDmtKvamS1k4k7qcELNI',authDomain:'apoio-ao-estudo.firebaseapp.com',projectId:'apoio-ao-estudo',storageBucket:'apoio-ao-estudo.firebasestorage.app',messagingSenderId:'740789054680',appId:'1:740789054680:web:c068304d0b8bbcf96a3bad'};
const SUPERVISOR='6X1jNaIZgMNO6CgkMXndkAHiB1m1';
const PERIODS=['1.º Período','2.º Período','3.º Período'];
const SHORT_P={'1.º Período':'1.º P.','2.º Período':'2.º P.','3.º Período':'3.º P.'};

const app=getApps().length?getApp():initializeApp(cfg);
const auth=getAuth(app);
const db=getFirestore(app);

let finalsMap={};
let goalsMap={};
let unsub=null;
let scheduled=false;

function gradeTone(n){
  if(n>=14)return {bg:'#ecfdf5',fg:'#166534',bd:'#bbf7d0'};
  if(n>=10)return {bg:'#fffbeb',fg:'#92400e',bd:'#fde68a'};
  return {bg:'#fef2f2',fg:'#991b1b',bd:'#fecaca'};
}

function fmtNum(n){
  return Number.isInteger(n)?String(n):n.toFixed(1);
}

function subjectList(){
  return window.PORTAL_DATA?.subjects||[
    {id:'geografia-a',name:'Geografia A'},
    {id:'matematica-a',name:'Matemática A'},
    {id:'economia-a',name:'Economia A'},
    {id:'portugues',name:'Português'},
    {id:'ingles',name:'Inglês'},
    {id:'filosofia',name:'Filosofia'}
  ];
}

function renderNotasFinals(){
  const host=document.getElementById('ian-grades-app');
  if(!host)return;
  const subs=subjectList();
  host.querySelectorAll('.ac-grade-card').forEach(card=>{
    const title=(card.querySelector('h3')?.textContent||'').trim();
    const sub=subs.find(s=>s.name===title);
    if(!sub)return;
    const boxes=card.querySelectorAll('.ac-grade-period');
    boxes.forEach((box,idx)=>{
      const period=PERIODS[idx];
      if(!period)return;
      const gKey=sub.id+'|'+period;
      const rawF=finalsMap[gKey];
      const fVal=rawF!==undefined&&rawF!==null&&Number.isFinite(Number(rawF))?Number(rawF):null;
      let el=box.querySelector('.ac-ian-final-box');
      if(fVal===null){
        if(el)el.remove();
        return;
      }
      const strongText=(box.querySelector('strong')?.textContent||'').trim().replace(',','.');
      const prevVal=/^\d+(\.\d+)?$/.test(strongText)?Number(strongText):null;
      const tone=gradeTone(fVal);
      if(!el){
        el=document.createElement('div');
        el.className='ac-ian-final-box';
        el.style.cssText='margin-top:8px;padding:6px 8px;border-radius:8px;border:1px solid;text-align:center;font-variant-numeric:tabular-nums;';
        box.append(el);
      }
      el.style.background=tone.bg;
      el.style.borderColor=tone.bd;
      el.style.color=tone.fg;
      let diffHtml='';
      if(prevVal!==null){
        const diff=Math.round((fVal-prevVal)*10)/10;
        const sign=diff>0?'+':'';
        const label=diff>=0?`✓ ${sign}${diff.toFixed(1)} vs prev.`:`${diff.toFixed(1)} vs prev.`;
        diffHtml=`<div style="font-size:.72rem;font-weight:600;margin-top:2px;opacity:.92;">${label}</div>`;
      }
      el.innerHTML=`<div style="font-size:.66rem;letter-spacing:.06em;text-transform:uppercase;opacity:.8;">FINAL</div><div style="font-size:1.05rem;font-weight:800;line-height:1.15;">${fmtNum(fVal)}</div>${diffHtml}`;
    });
  });
}

function renderHomeFinals(){
  if(document.body.dataset.page!=='home')return;
  const subs=subjectList();
  document.querySelectorAll('a.subject[href]').forEach(card=>{
    const href=card.getAttribute('href')||'';
    const sub=subs.find(s=>href.includes('/'+s.id+'/')||href.endsWith('/'+s.id));
    if(!sub)return;
    let latestPeriod=null;
    let latestVal=null;
    for(let i=PERIODS.length-1;i>=0;i--){
      const p=PERIODS[i];
      const v=finalsMap[sub.id+'|'+p];
      if(v!==undefined&&v!==null&&Number.isFinite(Number(v))){
        latestPeriod=p;
        latestVal=Number(v);
        break;
      }
    }
    let pill=card.querySelector('.home-final-pill');
    if(latestVal===null){
      if(pill)pill.remove();
      return;
    }
    const pIdx=PERIODS.indexOf(latestPeriod);
    const nextPeriod=pIdx>=0&&pIdx<PERIODS.length-1?PERIODS[pIdx+1]:null;
    const nextGoalRaw=nextPeriod?goalsMap[sub.id+'|'+nextPeriod]:null;
    const nextGoal=nextGoalRaw!==undefined&&nextGoalRaw!==null&&Number.isFinite(Number(nextGoalRaw))?Number(nextGoalRaw):null;
    const tone=gradeTone(latestVal);
    if(!pill){
      pill=document.createElement('div');
      pill.className='home-final-pill';
      pill.style.cssText='display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:4px 10px;border-radius:999px;border:1px solid;font-size:.78rem;font-weight:700;font-variant-numeric:tabular-nums;width:fit-content;';
      const foot=card.querySelector('.subject-foot');
      if(foot)card.insertBefore(pill,foot);
      else card.append(pill);
    }
    pill.style.background=tone.bg;
    pill.style.borderColor=tone.bd;
    pill.style.color=tone.fg;
    const goalPart=nextGoal!==null?` · Obj. ${SHORT_P[nextPeriod]}: ${fmtNum(nextGoal)}`:'';
    pill.textContent=`${SHORT_P[latestPeriod]}: ${fmtNum(latestVal)}${goalPart}`;
  });
}

function renderAll(){
  renderNotasFinals();
  renderHomeFinals();
}

function schedule(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;renderAll();});
}

const obs=new MutationObserver(schedule);
const target=document.getElementById('ian-grades-app')||document.getElementById('app');
if(target)obs.observe(target,{childList:true,subtree:true});

onAuthStateChanged(auth,user=>{
  unsub?.();unsub=null;
  if(!user)return;
  unsub=onSnapshot(doc(db,'users',SUPERVISOR,'progresso','portal'),snap=>{
    if(snap.exists()){
      const raw=snap.data();
      let state={};
      try{state=typeof raw.state==='string'?JSON.parse(raw.state):(raw.state||{});}catch{}
      const pg=state.parentGrades||{};
      finalsMap=pg.finals&&typeof pg.finals==='object'?pg.finals:{};
      goalsMap=pg.goals&&typeof pg.goals==='object'?pg.goals:{};
    }else{
      finalsMap={};
      goalsMap={};
    }
    schedule();
  });
});
